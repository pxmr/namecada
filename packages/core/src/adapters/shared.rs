//! Request helpers shared by every adapter family.

use std::collections::BTreeMap;

use crate::provider::{Error, HttpRequest, HttpResponse, Outcome, Status, Transport};

pub(crate) use super::status::{ACCEPT_LANGUAGE, DEFAULT_ACCEPT, USER_AGENT};

pub(crate) fn unknown() -> Outcome {
    // A 200 whose body did not match the expected shape.
    Outcome::new(Status::Unknown).with_detail("unexpected response")
}

pub(crate) fn available() -> Outcome {
    Outcome::new(Status::Available)
}

pub(crate) fn taken() -> Outcome {
    Outcome::new(Status::Taken)
}

pub(crate) fn get(
    transport: &dyn Transport,
    url: &str,
    accept: &str,
) -> Result<HttpResponse, Error> {
    get_follow(transport, url, accept)
}

fn get_once(transport: &dyn Transport, url: &str, accept: &str) -> Result<HttpResponse, Error> {
    let mut headers = BTreeMap::new();
    headers.insert("Accept".to_string(), accept.to_string());
    headers.insert("Accept-Language".to_string(), ACCEPT_LANGUAGE.to_string());
    headers.insert("User-Agent".to_string(), USER_AGENT.to_string());
    transport.execute(HttpRequest {
        method: "GET".to_string(),
        url: url.to_string(),
        headers,
        body: None,
    })
}

pub(crate) fn text_body(response: &HttpResponse) -> String {
    String::from_utf8_lossy(&response.body).into_owned()
}

fn get_follow(transport: &dyn Transport, url: &str, accept: &str) -> Result<HttpResponse, Error> {
    let mut current = url.to_string();
    for _ in 0..=10 {
        let response = get_once(transport, &current, accept)?;
        if matches!(response.status, 301 | 302 | 303 | 307 | 308) {
            if let Some(location) = response.headers.get("location") {
                current = join_url(&current, location)?;
                continue;
            }
        }
        return Ok(response);
    }
    Err(Error::Transport("too many redirects".to_string()))
}

pub(crate) fn join_url(base: &str, location: &str) -> Result<String, Error> {
    let base = url::Url::parse(base)?;
    Ok(base.join(location)?.to_string())
}

pub(crate) fn render(template: &str, label: &str) -> String {
    template.replace("%s", label)
}
