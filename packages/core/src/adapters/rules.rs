//! Declarative custom-provider rules, shared by Rust and the browser extension.
//!
//! `provider-specs.json` is the single source of truth: Rust and the generated
//! extension both interpret the same request steps and predicates.

use std::collections::BTreeMap;
use std::sync::OnceLock;

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::manifest::Source;
use crate::provider::{Error, HttpRequest, HttpResponse, Outcome, Status, Transport};

use super::shared::*;

#[derive(Debug, Deserialize, Serialize, Clone)]
struct ProviderFile {
    specs: Vec<ProviderSpec>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct ProviderSpec {
    id: String,
    requests: Vec<RequestSpec>,
    rules: Vec<RuleSpec>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct RequestSpec {
    method: String,
    url: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    accept: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    follow: Option<bool>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    body: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    headers: Option<BTreeMap<String, String>>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct RuleSpec {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    when: Option<Condition>,
    outcome: OutcomeSpec,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct OutcomeSpec {
    status: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    detail: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    url: Option<String>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
enum Condition {
    All(Vec<Condition>),
    Any(Vec<Condition>),
    Not(Box<Condition>),
    Status(StatusTest),
    Json(JsonTest),
    Body(TextTest),
    Title(TextTest),
    OgTitle(TextTest),
    Url(UrlTest),
    Redirect(RedirectTest),
    Label(LabelTest),
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct StatusTest {
    step: usize,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    eq: Option<u16>,
    #[serde(default, rename = "in", skip_serializing_if = "Option::is_none")]
    in_values: Option<Vec<u16>>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct JsonTest {
    step: usize,
    path: String,
    op: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    value: Option<Value>,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct TextTest {
    step: usize,
    op: String,
    value: String,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct UrlTest {
    step: usize,
    op: String,
    value: String,
}

#[derive(Debug, Deserialize, Serialize, Clone)]
struct RedirectTest {
    step: usize,
}

#[derive(Debug, Deserialize, Serialize, Clone, Default)]
#[serde(rename_all = "camelCase")]
struct LabelTest {
    #[serde(default, rename = "in", skip_serializing_if = "Option::is_none")]
    in_values: Option<Vec<String>>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    min_length: Option<usize>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    max_length: Option<usize>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    allowed: Option<String>,
    #[serde(default)]
    require_letter: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    contains: Option<String>,
}

static SPECS: OnceLock<Vec<ProviderSpec>> = OnceLock::new();

fn specs() -> &'static [ProviderSpec] {
    SPECS.get_or_init(|| {
        serde_json::from_str::<ProviderFile>(include_str!("provider-specs.json"))
            .expect("provider-specs.json parses")
            .specs
    })
}

fn spec_for(id: &str) -> Option<&'static ProviderSpec> {
    specs().iter().find(|spec| spec.id == id)
}

/// provider_specs returns the declarative rules as JSON. The generated table
/// carries them so the site can execute the browser-safe subset without
/// depending on the Rust source tree at build time.
pub fn provider_specs() -> serde_json::Value {
    serde_json::to_value(specs()).expect("provider specs serialize")
}

/// check_rule executes the shared declarative spec for `source.id`.
pub(crate) fn check_rule(
    source: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let spec =
        spec_for(&source.id).ok_or_else(|| Error::NotFound(format!("rule spec {}", source.id)))?;
    let mut eval = Eval {
        transport,
        label,
        spec,
        responses: (0..spec.requests.len()).map(|_| None).collect(),
    };

    for rule in &spec.rules {
        let matched = match &rule.when {
            Some(condition) => eval.condition(condition)?,
            None => true,
        };
        if !matched {
            continue;
        }
        let status = Status::parse(&rule.outcome.status).ok_or_else(|| {
            Error::Invalid(format!(
                "rule {} has invalid status {}",
                source.id, rule.outcome.status
            ))
        })?;
        let mut outcome = Outcome::new(status);
        if let Some(detail) = &rule.outcome.detail {
            outcome.detail = render(detail, label);
        }
        if let Some(url) = &rule.outcome.url {
            outcome.url = Some(render(url, label));
        }
        return Ok(outcome);
    }
    Ok(Outcome::new(Status::Unknown))
}

struct FetchedRule {
    response: HttpResponse,
    redirected: bool,
    final_url: String,
}

struct Eval<'a> {
    transport: &'a dyn Transport,
    label: &'a str,
    spec: &'a ProviderSpec,
    responses: Vec<Option<FetchedRule>>,
}

impl Eval<'_> {
    fn response(&mut self, step: usize) -> Result<&FetchedRule, Error> {
        let request = self.spec.requests.get(step).ok_or_else(|| {
            Error::Invalid(format!("rule step {step} missing in {}", self.spec.id))
        })?;
        if self.responses[step].is_none() {
            let response = execute_request(self.transport, request, self.label)?;
            self.responses[step] = Some(response);
        }
        Ok(self.responses[step].as_ref().expect("response just stored"))
    }

    fn condition(&mut self, condition: &Condition) -> Result<bool, Error> {
        match condition {
            Condition::All(items) => {
                for item in items {
                    if !self.condition(item)? {
                        return Ok(false);
                    }
                }
                Ok(true)
            }
            Condition::Any(items) => {
                for item in items {
                    if self.condition(item)? {
                        return Ok(true);
                    }
                }
                Ok(false)
            }
            Condition::Not(item) => Ok(!self.condition(item)?),
            Condition::Label(test) => Ok(label_match(test, self.label)),
            Condition::Status(test) => {
                let status = self.response(test.step)?.response.status;
                if let Some(expected) = test.eq {
                    if status != expected {
                        return Ok(false);
                    }
                }
                if let Some(expected) = &test.in_values {
                    if !expected.contains(&status) {
                        return Ok(false);
                    }
                }
                Ok(test.eq.is_some() || test.in_values.is_some())
            }
            Condition::Redirect(test) => Ok(self.response(test.step)?.redirected),
            Condition::Url(test) => {
                let expected = render(&test.value, self.label);
                let url = self.response(test.step)?.final_url.clone();
                Ok(url_match(&url, &test.op, &expected))
            }
            Condition::Body(test) => {
                let response = &self.response(test.step)?.response;
                let body = text_body(response);
                let expected = render(&test.value, self.label);
                Ok(text_match(&body, &test.op, &expected))
            }
            Condition::Title(test) => {
                let response = &self.response(test.step)?.response;
                let Some(title) = html_title(response) else {
                    return Ok(false);
                };
                let expected = render(&test.value, self.label);
                Ok(text_match(&title, &test.op, &expected))
            }
            Condition::OgTitle(test) => {
                let response = &self.response(test.step)?.response;
                let Some(title) = og_title(response) else {
                    return Ok(false);
                };
                let expected = render(&test.value, self.label);
                Ok(text_match(&title, &test.op, &expected))
            }
            Condition::Json(test) => {
                let response = &self.response(test.step)?.response;
                let Ok(value) = serde_json::from_slice::<Value>(&response.body) else {
                    return Ok(false);
                };
                Ok(json_match(&value, test, self.label))
            }
        }
    }
}

fn execute_request(
    transport: &dyn Transport,
    spec: &RequestSpec,
    label: &str,
) -> Result<FetchedRule, Error> {
    let method = spec.method.to_ascii_uppercase();
    let follow = spec.follow.unwrap_or(method == "GET");
    let accept = spec.accept.as_deref().unwrap_or(DEFAULT_ACCEPT);
    let mut current = render(&spec.url, label);
    let mut redirected = false;

    for _ in 0..=10 {
        let mut headers = BTreeMap::new();
        headers.insert("Accept".to_string(), accept.to_string());
        headers.insert("Accept-Language".to_string(), ACCEPT_LANGUAGE.to_string());
        headers.insert("User-Agent".to_string(), USER_AGENT.to_string());
        if spec.body.is_some() {
            headers.insert("Content-Type".to_string(), "application/json".to_string());
        }
        if let Some(extra) = &spec.headers {
            for (key, value) in extra {
                headers.insert(key.clone(), render(value, label));
            }
        }
        let response = transport.execute(HttpRequest {
            method: method.clone(),
            url: current.clone(),
            headers,
            body: spec
                .body
                .as_ref()
                .map(|body| render(body, label).into_bytes()),
        })?;
        let location = if matches!(response.status, 301 | 302 | 303 | 307 | 308) {
            response
                .headers
                .get("location")
                .map(|location| join_url(&current, location))
                .transpose()?
        } else {
            None
        };
        if follow {
            if let Some(next) = location {
                current = next;
                redirected = true;
                continue;
            }
            return Ok(FetchedRule {
                response,
                redirected,
                final_url: current,
            });
        }
        let redirected = location.is_some();
        return Ok(FetchedRule {
            final_url: location.unwrap_or_else(|| current.clone()),
            response,
            redirected,
        });
    }
    Err(Error::Transport("too many redirects".to_string()))
}

fn label_match(test: &LabelTest, label: &str) -> bool {
    if let Some(values) = &test.in_values {
        if !values.iter().any(|value| value == label) {
            return false;
        }
    }
    if test.min_length.is_some_and(|min| label.len() < min) {
        return false;
    }
    if test.max_length.is_some_and(|max| label.len() > max) {
        return false;
    }
    if let Some(allowed) = &test.allowed {
        match allowed.as_str() {
            "alnum_" => {
                if !label
                    .chars()
                    .all(|ch| ch.is_ascii_alphanumeric() || ch == '_')
                {
                    return false;
                }
            }
            _ => return false,
        }
    }
    if test.require_letter && !label.chars().any(|ch| ch.is_ascii_alphabetic()) {
        return false;
    }
    if let Some(part) = &test.contains {
        if !label.contains(part) {
            return false;
        }
    }
    true
}

fn url_match(url: &str, op: &str, expected: &str) -> bool {
    match op {
        "contains" => url.contains(expected),
        "containsIgnoreCase" => url
            .to_ascii_lowercase()
            .contains(&expected.to_ascii_lowercase()),
        "pathStartsWith" => url::Url::parse(url)
            .map(|parsed| parsed.path().starts_with(expected))
            .unwrap_or(false),
        "pathEquals" => url::Url::parse(url)
            .map(|parsed| parsed.path() == expected)
            .unwrap_or(false),
        _ => false,
    }
}

fn normalize_space(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn html_title(response: &HttpResponse) -> Option<String> {
    let html = text_body(response);
    let lower = html.to_ascii_lowercase();
    let start = lower.find("<title")?;
    let open_end = lower[start..].find('>')? + start;
    let close = lower[open_end..].find("</title>")? + open_end;
    Some(normalize_space(&html[open_end + 1..close]))
}

fn og_title(response: &HttpResponse) -> Option<String> {
    let html = text_body(response);
    let lower = html.to_ascii_lowercase();
    let mut from = 0;
    while let Some(rel) = lower[from..].find("og:title") {
        let index = from + rel;
        let tag_start = lower[..index].rfind("<meta").unwrap_or(index);
        let tag_end = lower[index..].find('>')? + index;
        if let Some(value) = attribute(&html[tag_start..tag_end], "content") {
            return Some(normalize_space(&value));
        }
        from = index + "og:title".len();
    }
    None
}

fn attribute(tag: &str, name: &str) -> Option<String> {
    let lower = tag.to_ascii_lowercase();
    let key = format!("{name}=");
    let start = lower.find(&key)? + key.len();
    let rest = &tag[start..];
    let quote = rest.chars().next()?;
    if quote != '"' && quote != '\'' {
        return None;
    }
    let value = &rest[1..];
    Some(value[..value.find(quote)?].to_string())
}

fn json_match(value: &Value, test: &JsonTest, label: &str) -> bool {
    let found = value.pointer(&test.path);
    let expected = test
        .value
        .as_ref()
        .and_then(Value::as_str)
        .map(|value| render(value, label));
    match test.op.as_str() {
        "missing" => found.is_none(),
        "exists" => found.is_some(),
        "missingOrNull" => matches!(found, None | Some(Value::Null)),
        "isNull" => matches!(found, Some(Value::Null)),
        "presentNonNull" => matches!(found, Some(value) if !value.is_null()),
        "isString" => matches!(found, Some(Value::String(_))),
        "stringEmpty" => matches!(found, Some(Value::String(value)) if value.is_empty()),
        "stringNonEmpty" => matches!(found, Some(Value::String(value)) if !value.is_empty()),
        "stringEquals" => {
            matches!((found, expected.as_deref()), (Some(Value::String(value)), Some(expected)) if value == expected)
        }
        "stringContains" => matches!(
            (found, expected.as_deref()),
            (Some(Value::String(value)), Some(expected)) if value.contains(expected)
        ),
        "stringEndsWith" => matches!(
            (found, expected.as_deref()),
            (Some(Value::String(value)), Some(expected)) if value.ends_with(expected)
        ),
        "stringStartsWith" => matches!(
            (found, expected.as_deref()),
            (Some(Value::String(value)), Some(expected)) if value.starts_with(expected)
        ),
        "boolTrue" => matches!(found, Some(Value::Bool(true))),
        "boolFalse" => matches!(found, Some(Value::Bool(false))),
        "isArray" => matches!(found, Some(Value::Array(_))),
        "arrayEmpty" => matches!(found, Some(Value::Array(values)) if values.is_empty()),
        "arrayNonEmpty" => matches!(found, Some(Value::Array(values)) if !values.is_empty()),
        "isObject" => matches!(found, Some(Value::Object(_))),
        _ => false,
    }
}

fn text_match(text: &str, op: &str, expected: &str) -> bool {
    let lower = || text.to_ascii_lowercase();
    let lower_expected = || expected.to_ascii_lowercase();
    match op {
        "contains" => text.contains(expected),
        "notContains" => !text.contains(expected),
        "containsIgnoreCase" => lower().contains(&lower_expected()),
        "equals" => text == expected,
        "equalsIgnoreCase" => lower() == lower_expected(),
        "startsWith" => text.starts_with(expected),
        "startsWithIgnoreCase" => lower().starts_with(&lower_expected()),
        "endsWith" => text.ends_with(expected),
        "endsWithIgnoreCase" => lower().ends_with(&lower_expected()),
        _ => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fixture::{Fixture, ReplayTransport};
    use crate::manifest::Manifest;

    fn outcome_for(id: &str, label: &str, value: serde_json::Value) -> Outcome {
        let fixture: Fixture = serde_json::from_value(value).expect("fixture");
        let transport = ReplayTransport::new(&fixture);
        let source = Manifest::embedded()
            .expect("manifest")
            .source(id)
            .expect("source")
            .clone();
        check_rule(&source, &transport, label).expect("check")
    }

    fn single_response(
        id: &str,
        label: &str,
        method: &str,
        url: &str,
        status: u16,
        body: &str,
    ) -> Outcome {
        outcome_for(
            id,
            label,
            serde_json::json!({
                "source": id,
                "platform": id,
                "label": label,
                "name": label,
                "url": format!("https://example.com/{label}"),
                "requests": [{
                    "method": method,
                    "url": url,
                    "response": { "status": status, "body": body }
                }]
            }),
        )
    }

    #[test]
    fn snap_maps_the_store_status() {
        let url = "https://api.snapcraft.io/v2/snaps/info/spotify";
        for (status, expected) in [
            (200, Status::Taken),
            (404, Status::Available),
            (500, Status::Unknown),
        ] {
            assert_eq!(
                single_response("snap", "spotify", "GET", url, status, "").status,
                expected
            );
        }
    }

    #[test]
    fn scratch_needs_a_json_profile_for_a_verdict() {
        let url = "https://api.scratch.mit.edu/users/acema";
        assert_eq!(
            single_response(
                "scratch",
                "acema",
                "GET",
                url,
                200,
                r#"{"username":"acema"}"#
            )
            .status,
            Status::Taken
        );
        assert_eq!(
            single_response(
                "scratch",
                "acema",
                "GET",
                url,
                404,
                r#"{"code":"NotFound"}"#
            )
            .status,
            Status::Available
        );
        assert_eq!(
            single_response(
                "scratch",
                "acema",
                "GET",
                url,
                200,
                "<html>Access Denied</html>"
            )
            .status,
            Status::Unknown
        );
        assert_eq!(
            single_response(
                "scratch",
                "acema",
                "GET",
                url,
                404,
                "<html>Not Found</html>"
            )
            .status,
            Status::Unknown
        );
    }

    #[test]
    fn gitlab_says_when_it_is_rate_limited() {
        let outcome = single_response(
            "gitlab",
            "google",
            "GET",
            "https://gitlab.com/api/v4/users?username=google",
            429,
            "Rate limit exceeded",
        );
        assert_eq!(outcome.status, Status::Unknown);
        assert_eq!(outcome.detail, "rate limited");
    }

    #[test]
    fn hns_reports_special_use_names_as_taken() {
        for label in ["example", "test", "invalid", "localhost", "local"] {
            let outcome = outcome_for(
                "hns",
                label,
                serde_json::json!({
                    "source": "hns",
                    "platform": "hns",
                    "label": label,
                    "name": label,
                    "url": format!("https://hnsscan.com/names/{label}"),
                    "requests": []
                }),
            );
            assert_eq!(outcome.status, Status::Taken, "{label}");
        }
    }

    #[test]
    fn discord_reads_the_signup_attempt() {
        let url = "https://discord.com/api/v9/unique-username/username-attempt-unauthed";
        assert_eq!(
            single_response("discord", "zqxj", "POST", url, 200, r#"{"taken":true}"#).status,
            Status::Taken
        );
        assert_eq!(
            single_response("discord", "zqxj", "POST", url, 200, r#"{"taken":false}"#).status,
            Status::Available
        );
        assert_eq!(
            single_response(
                "discord",
                "zqxj",
                "POST",
                url,
                400,
                r#"{"errors":{"username":{"_errors":[{"code":"USERNAME_INVALID_CHARS"}]}}}"#
            )
            .status,
            Status::Invalid
        );
        let limited = single_response(
            "discord",
            "zqxj",
            "POST",
            url,
            429,
            r#"{"message":"rate limited"}"#,
        );
        assert_eq!(limited.status, Status::Unknown);
        assert_eq!(limited.detail, "rate limited");
        assert_eq!(
            single_response(
                "discord",
                "zqxj",
                "POST",
                url,
                200,
                "<html>challenge</html>"
            )
            .status,
            Status::Unknown
        );
    }

    #[test]
    fn x_reads_the_signup_availability_check() {
        let url = "https://api.twitter.com/i/users/username_available.json?username=acema";
        let outcome = |body: &str| single_response("x", "acema", "GET", url, 200, body).status;
        assert_eq!(
            outcome(r#"{"valid":true,"reason":"available"}"#),
            Status::Available
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"taken"}"#),
            Status::Taken
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"is_banned_word"}"#),
            Status::Taken
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"contains_banned_word"}"#),
            Status::Taken
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"invalid_username"}"#),
            Status::Invalid
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"improper_format"}"#),
            Status::Invalid
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"custom_message"}"#),
            Status::Invalid
        );
        assert_eq!(
            outcome(r#"{"valid":false,"reason":"something_new"}"#),
            Status::Unknown
        );
        let limited = single_response("x", "acema", "GET", url, 429, r#"{"error":"rate"}"#);
        assert_eq!(limited.status, Status::Unknown);
        assert_eq!(limited.detail, "rate limited");
        assert_eq!(
            single_response("x", "acema", "GET", url, 200, "<html>challenge</html>").status,
            Status::Unknown
        );
    }

    fn page_body(title: &str) -> String {
        format!("<html><head><title>{title}</title></head></html>")
    }

    #[test]
    fn threads_reads_the_handle_out_of_the_title() {
        let url = "https://www.threads.net/@acema";
        let outcome = |title: &str| {
            single_response("threads", "acema", "GET", url, 200, &page_body(title)).status
        };
        assert_eq!(
            outcome("Acema (&#064;acema) &#x2022; Threads, Say more"),
            Status::Taken
        );
        assert_eq!(
            outcome("&#064;acema &#x2022; Threads, Say more"),
            Status::Taken
        );
        assert_eq!(outcome("Threads &#x2022; Log in"), Status::Available);
        assert_eq!(outcome("Threads"), Status::Unknown);
    }

    #[test]
    fn freelancer_only_counts_a_title_that_names_the_handle() {
        let url = "https://www.freelancer.com/u/acema";
        let outcome = |title: &str| {
            single_response("freelancer", "acema", "GET", url, 200, &page_body(title)).status
        };
        assert_eq!(outcome("Acema Profile | Freelancer"), Status::Taken);
        assert_eq!(outcome("Mdk Profile | Freelancer"), Status::Available);
    }

    #[test]
    fn wordpress_com_reads_the_redirect_target() {
        let outcome = |status: u16, location: Option<&str>| {
            let headers = location.map(|loc| serde_json::json!({ "location": loc }));
            outcome_for(
                "wordpress-com",
                "acema",
                serde_json::json!({
                    "source": "wordpress-com",
                    "platform": "wordpress-com",
                    "label": "acema",
                    "name": "acema",
                    "url": "https://acema.wordpress.com/",
                    "requests": [{
                        "method": "GET",
                        "url": "https://acema.wordpress.com/",
                        "response": { "status": status, "headers": headers, "body": "" }
                    }]
                }),
            )
            .status
        };
        assert_eq!(outcome(200, None), Status::Taken);
        assert_eq!(outcome(301, Some("http://matt.blog/")), Status::Taken);
        assert_eq!(
            outcome(302, Some("https://wordpress.com/typo/?subdomain=acema")),
            Status::Available
        );
        assert_eq!(outcome(403, None), Status::Unknown);
    }

    #[test]
    fn telegram_reads_the_card_not_the_title() {
        let url = "https://t.me/acema";
        let outcome = |status: u16, body: &str| {
            single_response("telegram", "acema", "GET", url, status, body).status
        };
        let user = r#"<title>Telegram: Contact @acema</title>
            <div class="tgme_page_photo"></div>
            <div class="tgme_page_title">acema</div>
            <div class="tgme_page_extra">@acema</div>"#;
        let channel = r#"<title>Telegram: View @acema</title>
            <div class="tgme_page_description">If you have Telegram, you can view posts by @acema right away.</div>
            <a class="tgme_page_context_link" href="">Preview channel</a>"#;
        let free = r#"<title>Telegram: Contact @acema</title>
            <div class="tgme_page_description">If you have Telegram, you can contact @acema right away.</div>"#;
        assert_eq!(outcome(200, user), Status::Taken);
        assert_eq!(outcome(200, channel), Status::Taken);
        assert_eq!(outcome(200, free), Status::Available);
        assert_eq!(outcome(500, ""), Status::Unknown);

        let redirected = outcome_for(
            "telegram",
            "exa",
            serde_json::json!({
                "source": "telegram",
                "platform": "telegram",
                "label": "exa",
                "name": "exa",
                "url": "https://t.me/exa",
                "requests": [
                    {
                        "method": "GET",
                        "url": "https://t.me/exa",
                        "response": {
                            "status": 302,
                            "headers": { "location": "https://telegram.org/" }
                        }
                    },
                    {
                        "method": "GET",
                        "url": "https://telegram.org/",
                        "response": { "status": 200, "body": "<title>Telegram Messenger</title>" }
                    }
                ]
            }),
        );
        assert_eq!(redirected.status, Status::Invalid);
    }

    #[test]
    fn pinterest_splits_oembed_and_underscore_pages() {
        let oembed = "https://www.pinterest.com/oembed.json?url=https://www.pinterest.com/acema/";
        assert_eq!(
            single_response("pinterest", "acema", "GET", oembed, 200, "{}").status,
            Status::Taken
        );
        assert_eq!(
            single_response(
                "pinterest",
                "acema",
                "GET",
                oembed,
                400,
                r#"{"error":"Url was not found: https://www.pinterest.com/acema/"}"#
            )
            .status,
            Status::Available
        );
        assert_eq!(
            single_response(
                "pinterest",
                "acema",
                "GET",
                oembed,
                400,
                r#"{"error":"Does not support this url"}"#
            )
            .status,
            Status::Invalid
        );
        assert_eq!(
            single_response("pinterest", "acema", "GET", oembed, 401, "").status,
            Status::Unknown
        );

        let page = "https://www.pinterest.com/ace_ma/";
        let outcome =
            |body: &str| single_response("pinterest", "ace_ma", "GET", page, 200, body).status;
        assert_eq!(
            outcome(r#"<script type="application/ld+json">{"@type":"ProfilePage"}</script>"#),
            Status::Taken
        );
        assert_eq!(
            outcome(r#"{"username":"ace_ma","type":"user"}"#),
            Status::Taken
        );
        assert_eq!(outcome("User not found."), Status::Available);
        assert_eq!(outcome("<html>something else</html>"), Status::Unknown);
        assert_eq!(
            single_response("pinterest", "ace-ma", "GET", page, 200, "").status,
            Status::Invalid
        );
    }

    #[test]
    fn every_non_domain_custom_provider_has_a_rule_spec() {
        let rules: std::collections::HashSet<&str> =
            specs().iter().map(|spec| spec.id.as_str()).collect();
        let custom: Vec<&str> = crate::adapters::custom_specs()
            .iter()
            .map(|spec| spec.id)
            .filter(|id| !id.starts_with("domain."))
            .collect();
        assert_eq!(custom.len(), 35);
        for id in &custom {
            assert!(rules.contains(*id), "{id} has no rule spec");
        }
        for id in rules {
            assert!(custom.contains(&id), "{id} rule has no custom provider row");
        }
    }
}
