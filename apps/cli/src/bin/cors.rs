//! cors reports which providers a browser could read.
//!
//! It runs each provider's real check with an `Origin` header attached, then
//! inspects every hop the provider makes. A provider is browser-readable when
//! every response carries an `Access-Control-Allow-Origin` that accepts the
//! origin. Requests that a browser would preflight are reported separately:
//! the OPTIONS exchange is not simulated.
//!
//! DNS providers are reported as `doh`: a browser cannot resolve a host
//! directly, but a DoH resolver can.
//!
//! Run it with `npm run cors`; it makes live requests and promotes nothing.

use std::cell::RefCell;
use std::collections::BTreeMap;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

use namecada::{load_manifest, run_or_exit, Flags};
use namecada_core::provider::{Error, HttpRequest, HttpResponse, Transport};
use namecada_core::{
    build_web_provider, dns_hosts, live_providers_with, web_specs, HttpTransport, Provider,
};
use serde::Serialize;
use url::Url;

/// LABEL is valid on every source: letters only, inside every documented range.
const LABEL: &str = "acema";
const DEFAULT_ORIGIN: &str = "https://namecada.com";
const READABLE: &str = "readable";
const PREFLIGHT: &str = "preflight";
const BLOCKED: &str = "blocked";
const ERROR: &str = "error";
const DOH: &str = "doh";
const ORDER: [&str; 5] = [READABLE, PREFLIGHT, BLOCKED, ERROR, DOH];

thread_local! {
    static HOPS: RefCell<Vec<Hop>> = const { RefCell::new(Vec::new()) };
}

#[derive(Default, Clone)]
struct Hop {
    method: String,
    url: String,
    acao: Option<String>,
    error: Option<String>,
    preflight_headers: Vec<String>,
}

impl Hop {
    fn needs_preflight(&self) -> bool {
        !self.preflight_headers.is_empty()
    }
}

/// CorsTransport adds the header a browser would add and records each hop.
struct CorsTransport {
    inner: HttpTransport,
    origin: String,
}

impl Transport for CorsTransport {
    fn execute(&self, mut request: HttpRequest) -> Result<HttpResponse, Error> {
        request
            .headers
            .insert("Origin".to_string(), self.origin.clone());
        let preflight_headers = preflight_headers(&request);
        let result = self.inner.execute(request.clone());

        let mut hop = Hop {
            method: request.method,
            url: request.url,
            preflight_headers,
            ..Hop::default()
        };
        match &result {
            Ok(response) => {
                hop.acao = response.headers.get("access-control-allow-origin").cloned();
            }
            Err(err) => hop.error = Some(err.to_string()),
        }
        HOPS.with(|hops| hops.borrow_mut().push(hop));
        result
    }
}

#[derive(Serialize)]
struct Row {
    id: String,
    platform: String,
    verdict: &'static str,
    detail: String,
}

struct Args {
    json: bool,
    only: Option<Vec<String>>,
    jobs: usize,
    timeout: Duration,
    origin: String,
    manifest: Option<String>,
}

fn main() {
    run_or_exit(run());
}

fn run() -> Result<(), Box<dyn std::error::Error>> {
    let args = parse_args()?;
    let manifest = load_manifest(args.manifest.as_deref())?;
    let known = manifest
        .sources
        .iter()
        .map(|source| source.id.as_str())
        .collect::<Vec<_>>();
    if let Some(only) = &args.only {
        for id in only {
            if !known.contains(&id.as_str()) {
                return Err(format!("unknown source {id:?}").into());
            }
        }
    }

    let dns: Vec<&str> = dns_hosts().iter().map(|(id, _)| *id).collect();
    let transport: Arc<dyn Transport> = Arc::new(CorsTransport {
        inner: HttpTransport::with_timeout(args.timeout),
        origin: args.origin.clone(),
    });

    let mut providers: Vec<Arc<dyn Provider>> =
        live_providers_with(&manifest, Arc::clone(&transport))?;
    // A source with a browser-only variant is audited through that variant:
    // it is the request the static web checker actually makes.
    for spec in web_specs() {
        providers.retain(|provider| provider.id() != spec.id);
        providers.push(Arc::new(build_web_provider(
            &manifest,
            spec.id,
            Arc::clone(&transport),
        )?));
    }
    if let Some(only) = &args.only {
        providers.retain(|provider| only.iter().any(|id| id == provider.id()));
    }
    providers.sort_by(|a, b| a.id().cmp(b.id()));

    let next = AtomicUsize::new(0);
    let rows = Mutex::new(Vec::with_capacity(providers.len()));
    thread::scope(|scope| {
        for _ in 0..args.jobs {
            scope.spawn(|| loop {
                let index = next.fetch_add(1, Ordering::Relaxed);
                let Some(provider) = providers.get(index) else {
                    break;
                };
                let row = measure(provider, &args.origin, dns.contains(&provider.id()));
                rows.lock().expect("rows").push(row);
            });
        }
    });

    let mut rows = rows.into_inner().expect("rows");
    rows.sort_by(|a, b| {
        rank(a.verdict)
            .cmp(&rank(b.verdict))
            .then_with(|| a.id.cmp(&b.id))
    });

    if args.json {
        println!("{}", serde_json::to_string_pretty(&rows)?);
        return Ok(());
    }

    for row in &rows {
        println!("{:<10} {:<22} {}", row.verdict, row.id, row.detail);
    }

    let mut counts: BTreeMap<&str, usize> = BTreeMap::new();
    for row in &rows {
        *counts.entry(row.verdict).or_default() += 1;
    }
    println!();
    for verdict in ORDER {
        if let Some(count) = counts.get(verdict) {
            println!("{verdict:<10} {count}");
        }
    }
    println!("{:<10} {}", "total", rows.len());
    println!();
    println!("readable = every hop sends a matching Access-Control-Allow-Origin;");
    println!("preflight = browser must send OPTIONS first (not simulated);");
    println!("blocked = at least one hop has no CORS header; doh = DNS via a DoH resolver.");
    Ok(())
}

fn measure(provider: &Arc<dyn Provider>, origin: &str, is_dns: bool) -> Row {
    if is_dns {
        return Row {
            id: provider.id().to_string(),
            platform: provider.platform_name(),
            verdict: DOH,
            detail: "needs a DoH resolver".to_string(),
        };
    }

    HOPS.with(|hops| hops.borrow_mut().clear());
    let result = provider.check(LABEL);
    let hops = HOPS.with(|hops| hops.borrow().clone());
    let (verdict, detail) = classify(origin, &hops, result.as_ref().err());

    Row {
        id: provider.id().to_string(),
        platform: provider.platform_name(),
        verdict,
        detail,
    }
}

fn classify(origin: &str, hops: &[Hop], error: Option<&Error>) -> (&'static str, String) {
    if hops.is_empty() {
        return (
            ERROR,
            error
                .map(ToString::to_string)
                .unwrap_or_else(|| "no request".to_string()),
        );
    }

    for hop in hops {
        if let Some(err) = &hop.error {
            return (ERROR, format!("{err} ({})", host(&hop.url)));
        }
        let accepted = hop.acao.as_deref().is_some_and(|value| {
            let value = value.trim();
            value == "*" || value.eq_ignore_ascii_case(origin)
        });
        if !accepted {
            return (
                BLOCKED,
                format!("no Access-Control-Allow-Origin from {}", host(&hop.url)),
            );
        }
    }

    if let Some(hop) = hops.iter().find(|hop| hop.needs_preflight()) {
        let detail = if hop.preflight_headers.is_empty() {
            hop.method.clone()
        } else {
            format!("{} {}", hop.method, hop.preflight_headers.join(", "))
        };
        return (PREFLIGHT, detail);
    }

    (READABLE, String::new())
}

/// preflight_headers lists the headers a browser would not send without an
/// OPTIONS exchange. Browser-controlled headers (User-Agent, Origin, Referer)
/// and the CORS-safelisted ones are ignored.
fn preflight_headers(request: &HttpRequest) -> Vec<String> {
    if !matches!(request.method.as_str(), "GET" | "HEAD" | "POST") {
        return vec![request.method.clone()];
    }

    request
        .headers
        .iter()
        .filter_map(|(name, value)| {
            let name = name.to_ascii_lowercase();
            let simple = match name.as_str() {
                "accept" | "accept-language" | "content-language" | "user-agent" | "origin"
                | "referer" => true,
                "content-type" => simple_content_type(value),
                _ => false,
            };
            (!simple).then_some(name)
        })
        .collect()
}

fn simple_content_type(value: &str) -> bool {
    matches!(
        value
            .split(';')
            .next()
            .unwrap_or_default()
            .trim()
            .to_ascii_lowercase()
            .as_str(),
        "application/x-www-form-urlencoded" | "multipart/form-data" | "text/plain"
    )
}

fn host(url: &str) -> String {
    Url::parse(url)
        .ok()
        .and_then(|url| url.host_str().map(ToString::to_string))
        .unwrap_or_else(|| url.to_string())
}

fn rank(verdict: &str) -> usize {
    ORDER
        .iter()
        .position(|known| *known == verdict)
        .unwrap_or(ORDER.len())
}

fn parse_args() -> Result<Args, Box<dyn std::error::Error>> {
    let raw: Vec<String> = std::env::args().skip(1).collect();
    let flags = Flags::parse(
        &raw,
        &[
            ("json", false),
            ("source", true),
            ("jobs", true),
            ("timeout", true),
            ("origin", true),
            ("manifest", true),
        ],
    )?;

    let jobs = match flags.value("jobs") {
        Some(value) => value.parse::<usize>()?,
        None => 8,
    }
    .clamp(1, 32);
    let timeout = match flags.value("timeout") {
        Some(value) => Duration::from_secs(value.parse()?),
        None => Duration::from_secs(8),
    };

    Ok(Args {
        json: flags.has("json"),
        only: flags
            .value("source")
            .map(|value| value.split(',').map(str::to_string).collect()),
        jobs,
        timeout,
        origin: flags.value("origin").unwrap_or(DEFAULT_ORIGIN).to_string(),
        manifest: flags.value("manifest").map(str::to_string),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn request(method: &str, headers: &[(&str, &str)]) -> HttpRequest {
        HttpRequest {
            method: method.to_string(),
            url: "https://example.com/".to_string(),
            headers: headers
                .iter()
                .map(|(name, value)| (name.to_string(), value.to_string()))
                .collect(),
            body: None,
        }
    }

    #[test]
    fn simple_gets_do_not_preflight() {
        let got = preflight_headers(&request(
            "GET",
            &[
                ("Accept", "application/json"),
                ("Accept-Language", "en"),
                ("User-Agent", "namecada/1.0"),
            ],
        ));
        assert!(got.is_empty());
    }

    #[test]
    fn json_posts_and_custom_headers_do() {
        let got = preflight_headers(&request(
            "POST",
            &[
                ("Content-Type", "application/json"),
                ("Origin", "https://namecada.com"),
            ],
        ));
        assert_eq!(got, vec!["content-type"]);

        let got = preflight_headers(&request("GET", &[("X-Api-Key", "secret")]));
        assert_eq!(got, vec!["x-api-key"]);
    }

    #[test]
    fn every_hop_must_allow_the_origin() {
        let hop = |acao: Option<&str>| Hop {
            method: "GET".to_string(),
            url: "https://example.com/".to_string(),
            acao: acao.map(str::to_string),
            ..Hop::default()
        };

        assert_eq!(
            classify(DEFAULT_ORIGIN, &[hop(Some("*"))], None).0,
            READABLE
        );
        assert_eq!(
            classify(DEFAULT_ORIGIN, &[hop(Some(DEFAULT_ORIGIN))], None).0,
            READABLE
        );
        assert_eq!(
            classify(DEFAULT_ORIGIN, &[hop(Some("https://other.example"))], None).0,
            BLOCKED
        );
        assert_eq!(
            classify(
                DEFAULT_ORIGIN,
                &[hop(Some("*")), hop(Some("https://other.example"))],
                None
            )
            .0,
            BLOCKED
        );
    }

    #[test]
    fn preflight_is_reported_separately() {
        let hop = Hop {
            method: "POST".to_string(),
            url: "https://example.com/".to_string(),
            acao: Some("*".to_string()),
            preflight_headers: vec!["content-type".to_string()],
            ..Hop::default()
        };
        let (verdict, detail) = classify(DEFAULT_ORIGIN, &[hop], None);
        assert_eq!(verdict, PREFLIGHT);
        assert!(detail.contains("content-type"));
    }
}
