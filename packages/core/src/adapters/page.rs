//! Sources read from server-rendered HTML: titles, meta tags and redirects.

use crate::manifest::Source;
use crate::provider::{Error, HttpResponse, Outcome, Status, Transport};

const HTML_ANY_ACCEPT: &str = "text/html,*/*";

use super::shared::*;

pub(crate) fn check_threads(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://www.threads.net/@{label}");
    let response = get(transport, &url, HTML_ANY_ACCEPT)?;
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }
    let Some(title) = html_title(&response) else {
        return Ok(unknown());
    };
    // A profile title names the handle, either after a display name
    // ("Sofyan Boudouni (@sofyan) • Threads") or on its own
    // ("@acema • Threads"). The missing page is "Threads • Log in".
    let title = title.to_ascii_lowercase();
    let named = title.contains(&format!("(@{label})"))
        || title.contains(&format!("(&#064;{label})"))
        || title.starts_with(&format!("@{label} "))
        || title.starts_with(&format!("&#064;{label} "));
    if named {
        return Ok(taken());
    }
    if title.contains("log in") {
        return Ok(available());
    }
    Ok(unknown())
}

pub(crate) fn check_freelancer(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://www.freelancer.com/u/{label}");
    let response = get(transport, &url, HTML_ANY_ACCEPT)?;
    if response.status == 404 {
        return Ok(available());
    }
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }
    let Some(title) = html_title(&response) else {
        return Ok(unknown());
    };
    // A claimed profile is titled "{name} Profile | Freelancer". An unclaimed
    // name can still answer 200 with a *different* profile ("Mdk Profile"), so
    // the requested name has to appear in the title.
    let title = title.to_ascii_lowercase();
    let label = label.to_ascii_lowercase();
    if title.starts_with(&format!("{label} profile")) {
        return Ok(taken());
    }
    if title.ends_with("| freelancer") {
        return Ok(available());
    }
    Ok(unknown())
}

pub(crate) fn check_twitch(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://www.twitch.tv/{label}");
    let response = get(transport, &url, HTML_ANY_ACCEPT)?;
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }
    let Some(title) = html_title(&response) else {
        return Ok(unknown());
    };
    // A channel title is "{name} - Twitch"; a free name falls back to "Twitch".
    if title.to_ascii_lowercase().ends_with(" - twitch") {
        return Ok(taken());
    }
    if title.eq_ignore_ascii_case("twitch") {
        return Ok(available());
    }
    Ok(unknown())
}

pub(crate) fn check_duolingo(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://www.duolingo.com/profile/{label}");
    let response = get(transport, &url, HTML_ANY_ACCEPT)?;
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }
    // Only og:title carries the name; <title> is "Duolingo" for every profile.
    let Some(title) = og_title(&response) else {
        return Ok(unknown());
    };
    let title = title.to_ascii_lowercase();
    if title.ends_with("on duolingo") {
        return Ok(taken());
    }
    if title.contains("learn a language") {
        return Ok(available());
    }
    Ok(unknown())
}

/// Pinterest's oEmbed lookup answers 200 for an existing profile and 400 with
/// `Url was not found` for a free one. The endpoint refuses underscores in the
/// URL, so those names fall back to the profile page: a real profile carries a
/// `ProfilePage` JSON-LD type, a free one renders `User not found.`.
pub(crate) fn check_pinterest(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    // 3–30 characters of letters, numbers and underscores; at least one letter.
    let mut has_letter = false;
    for ch in label.chars() {
        if ch.is_ascii_alphabetic() {
            has_letter = true;
        } else if !ch.is_ascii_digit() && ch != '_' {
            return Ok(Outcome::new(Status::Invalid));
        }
    }
    if !(3..=30).contains(&label.len()) || !has_letter {
        return Ok(Outcome::new(Status::Invalid));
    }

    if label.contains('_') {
        return check_pinterest_page(transport, label);
    }

    let url =
        format!("https://www.pinterest.com/oembed.json?url=https://www.pinterest.com/{label}/");
    let response = get(transport, &url, DEFAULT_ACCEPT)?;
    if response.status == 200 {
        return Ok(taken());
    }
    if response.status == 400 {
        let body = text_body(&response);
        if body.contains("Url was not found") {
            return Ok(available());
        }
        if body.contains("Does not support this url") {
            return Ok(Outcome::new(Status::Invalid));
        }
    }
    Ok(unknown_response(&response))
}

fn check_pinterest_page(transport: &dyn Transport, label: &str) -> Result<Outcome, Error> {
    let url = format!("https://www.pinterest.com/{label}/");
    let response = get(transport, &url, HTML_ANY_ACCEPT)?;
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }
    let body = text_body(&response);
    if body.contains("\"@type\":\"ProfilePage\"")
        || body.contains(&format!("\"username\":\"{label}\",\"type\":\"user\""))
    {
        return Ok(taken());
    }
    if body.contains("User not found") {
        return Ok(available());
    }
    Ok(unknown())
}

pub(crate) fn check_telegram(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://t.me/{label}");
    let Fetched {
        response,
        url: landed,
    } = get_follow(transport, &url, HTML_ANY_ACCEPT)?;

    // A handle Telegram cannot use — too short, or an underscore at either end
    // or doubled — is not answered with 404: t.me bounces it to the homepage.
    if landed.contains("telegram.org") {
        return Ok(Outcome::new(Status::Invalid));
    }
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }

    // The page title says "Contact" for a private account and "View" for a
    // channel, but it says "Contact" for a free handle too, so it cannot tell
    // them apart. What can: a profile card, which every account renders, and a
    // channel preview, which a claimed public channel renders. A free handle is
    // the bare stub with neither.
    let body = String::from_utf8_lossy(&response.body);
    if body.contains("tgme_page_title") || body.contains("tgme_page_context_link") {
        return Ok(taken());
    }
    if body.contains("tgme_page_description") {
        return Ok(available());
    }
    Ok(unknown())
}

pub(crate) fn check_instagram(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://www.instagram.com/{label}/");
    let response = get(transport, &url, DEFAULT_ACCEPT)?;
    if response.status != 200 {
        return Ok(unknown_response(&response));
    }
    let text = text_body(&response);
    if text.contains(&format!("\"username\":\"{label}\"")) {
        return Ok(taken());
    }
    if let Some(index) = text.find("<title>") {
        if text[index + "<title>".len()..].starts_with(label) {
            return Ok(taken());
        }
    }
    if text.contains("<title>Instagram</title>") {
        return Ok(available());
    }
    Ok(unknown())
}

pub(crate) fn check_dribbble(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://dribbble.com/{label}");
    let response = get(transport, &url, HTML_ANY_ACCEPT)?;
    match response.status {
        200 => Ok(taken()),
        404 => {
            if text_body(&response).contains("public yet") {
                Ok(taken())
            } else {
                Ok(available())
            }
        }
        _ => Ok(unknown()),
    }
}

pub(crate) fn check_giphy(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://giphy.com/{label}");
    let fetched = get_follow(transport, &url, HTML_ANY_ACCEPT)?;
    if fetched.response.status != 200 {
        return Ok(unknown());
    }
    let path = url::Url::parse(&fetched.url)
        .map(|url| url.path().to_string())
        .unwrap_or_default();
    if path.starts_with("/explore/") {
        return Ok(available());
    }
    if path == format!("/{label}") {
        return Ok(taken());
    }
    if text_body(&fetched.response)
        .to_ascii_lowercase()
        .contains("gifs on giphy")
    {
        return Ok(taken());
    }
    Ok(unknown())
}

/// Bandcamp sends a free artist subdomain to `/signup` and a claimed one into
/// its own content, so the redirect target is the verdict and must not be
/// followed.
pub(crate) fn check_bandcamp(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://{label}.bandcamp.com");
    let response = get_once(transport, &url, DEFAULT_ACCEPT)?;
    match (response.status, response.headers.get("location")) {
        (200, _) => Ok(taken()),
        (301 | 302 | 303 | 307 | 308, Some(location)) => {
            if location.to_ascii_lowercase().contains("/signup") {
                Ok(available())
            } else {
                Ok(taken())
            }
        }
        _ => Ok(unknown()),
    }
}

/// WordPress.com answers 200 for a blog that exists and redirects a free name
/// to its `/typo/?subdomain=` explainer, so the redirect target is the verdict.
/// A claimed blog that moved to a custom domain answers 301 to that domain,
/// which also means taken.
pub(crate) fn check_wordpress_com(
    _: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    let url = format!("https://{label}.wordpress.com/");
    let response = get_once(transport, &url, DEFAULT_ACCEPT)?;
    match (response.status, response.headers.get("location")) {
        (200, _) => Ok(taken()),
        (301 | 302 | 303 | 307 | 308, Some(location)) => {
            if location.to_ascii_lowercase().contains("/typo/") {
                Ok(available())
            } else {
                Ok(taken())
            }
        }
        _ => Ok(unknown()),
    }
}

pub(crate) fn normalize_space(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}

/// html_title reads the document title, which profile pages set for link
/// previews even when the body is a client-rendered shell.
pub(crate) fn html_title(response: &HttpResponse) -> Option<String> {
    let html = text_body(response);
    let lower = html.to_ascii_lowercase();
    let start = lower.find("<title")?;
    let open_end = lower[start..].find('>')? + start;
    let close = lower[open_end..].find("</title>")? + open_end;
    Some(normalize_space(&html[open_end + 1..close]))
}

/// og_title reads the og:title meta tag, which some shells only render there.
pub(crate) fn og_title(response: &HttpResponse) -> Option<String> {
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

pub(crate) fn attribute(tag: &str, name: &str) -> Option<String> {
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

#[cfg(test)]
mod tests {
    use super::*;
    use crate::fixture::{Fixture, ReplayTransport};
    use crate::manifest::Manifest;
    use crate::provider::Status;

    /// Freelancer serves 200 for some unclaimed names by showing a *different*
    /// profile, so only a title that names the requested handle counts.
    #[test]
    fn freelancer_only_counts_a_title_that_names_the_handle() {
        fn outcome(title: &str) -> Status {
            let fixture: Fixture = serde_json::from_value(serde_json::json!({
                "source": "freelancer",
                "platform": "freelancer",
                "label": "acema",
                "name": "acema",
                "url": "https://www.freelancer.com/u/acema",
                "requests": [{
                    "method": "GET",
                    "url": "https://www.freelancer.com/u/acema",
                    "response": {
                        "status": 200,
                        "body": format!("<html><head><title>{title}</title></head></html>")
                    }
                }]
            }))
            .expect("fixture");
            let transport = ReplayTransport::new(&fixture);
            let source = Manifest::embedded()
                .expect("manifest")
                .source("freelancer")
                .expect("freelancer source")
                .clone();
            check_freelancer(&source, &transport, "acema")
                .expect("check")
                .status
        }

        assert_eq!(outcome("Acema Profile | Freelancer"), Status::Taken);
        // The false 200: a missing name resolved to somebody else's profile.
        assert_eq!(outcome("Mdk Profile | Freelancer"), Status::Available);
    }

    /// A profile title names the handle whether or not the account has a
    /// display name; the missing page is the login shell.
    #[test]
    fn threads_reads_the_handle_out_of_the_title() {
        fn outcome(title: &str) -> Status {
            let fixture: Fixture = serde_json::from_value(serde_json::json!({
                "source": "threads",
                "platform": "threads",
                "label": "acema",
                "name": "acema",
                "url": "https://www.threads.net/@acema",
                "requests": [{
                    "method": "GET",
                    "url": "https://www.threads.net/@acema",
                    "response": {
                        "status": 200,
                        "body": format!("<html><head><title>{title}</title></head></html>")
                    }
                }]
            }))
            .expect("fixture");
            let transport = ReplayTransport::new(&fixture);
            let source = Manifest::embedded()
                .expect("manifest")
                .source("threads")
                .expect("threads source")
                .clone();
            check_threads(&source, &transport, "acema")
                .expect("check")
                .status
        }

        assert_eq!(
            outcome("Acema (&#064;acema) &#x2022; Threads, Say more"),
            Status::Taken
        );
        // An account with no display name puts the handle first.
        assert_eq!(
            outcome("&#064;acema &#x2022; Threads, Say more"),
            Status::Taken
        );
        assert_eq!(outcome("Threads &#x2022; Log in"), Status::Available);
        assert_eq!(outcome("Threads"), Status::Unknown);
    }

    /// WordPress.com answers 200 for a live blog, 301 for one that moved to a
    /// custom domain, 302 to its `/typo/` explainer for a free name, and
    /// anything else is no signal.
    #[test]
    fn wordpress_com_reads_the_redirect_target() {
        fn outcome(status: u16, location: Option<&str>) -> Status {
            let fixture: Fixture = serde_json::from_value(serde_json::json!({
                "source": "wordpress-com",
                "platform": "wordpress-com",
                "label": "acema",
                "name": "acema",
                "url": "https://acema.wordpress.com/",
                "requests": [{
                    "method": "GET",
                    "url": "https://acema.wordpress.com/",
                    "response": {
                        "status": status,
                        "headers": location.map(|l| serde_json::json!({ "location": l })),
                        "body": ""
                    }
                }]
            }))
            .expect("fixture");
            let transport = ReplayTransport::new(&fixture);
            let source = Manifest::embedded()
                .expect("manifest")
                .source("wordpress-com")
                .expect("wordpress-com source")
                .clone();
            check_wordpress_com(&source, &transport, "acema")
                .expect("check")
                .status
        }

        assert_eq!(outcome(200, None), Status::Taken);
        assert_eq!(outcome(301, Some("http://matt.blog/")), Status::Taken);
        assert_eq!(
            outcome(302, Some("https://wordpress.com/typo/?subdomain=acema")),
            Status::Available
        );
        assert_eq!(outcome(403, None), Status::Unknown);
    }

    /// The page title says "Contact" for a private account and for a free
    /// handle alike, so it cannot answer the question. The profile card can: an
    /// account renders one, a claimed public channel renders a preview, and a
    /// free handle is the bare "you can contact @name" stub. A handle Telegram
    /// refuses outright (too short, or a misplaced underscore) is redirected to
    /// the homepage instead of answered.
    #[test]
    fn telegram_reads_the_card_not_the_title() {
        fn outcome(status: u16, body: &str) -> Status {
            let fixture: Fixture = serde_json::from_value(serde_json::json!({
                "source": "telegram",
                "platform": "telegram",
                "label": "acema",
                "name": "acema",
                "url": "https://t.me/acema",
                "requests": [{
                    "method": "GET",
                    "url": "https://t.me/acema",
                    "response": { "status": status, "body": body }
                }]
            }))
            .expect("fixture");
            let transport = ReplayTransport::new(&fixture);
            let source = Manifest::embedded()
                .expect("manifest")
                .source("telegram")
                .expect("telegram source")
                .clone();
            check_telegram(&source, &transport, "acema")
                .expect("check")
                .status
        }

        let user = r#"<title>Telegram: Contact @acema</title>
            <div class="tgme_page_photo"></div>
            <div class="tgme_page_title">acema</div>
            <div class="tgme_page_extra">@acema</div>"#;
        let channel = r#"<title>Telegram: View @acema</title>
            <div class="tgme_page_description">If you have Telegram, you can view posts by @acema right away.</div>
            <a class="tgme_page_context_link" href="">Preview channel</a>"#;
        let free = r#"<title>Telegram: Contact @acema</title>
            <div class="tgme_page_description">If you have Telegram, you can contact @acema right away.</div>"#;

        // The bug this replaces: "Contact @name" was read as free.
        assert_eq!(outcome(200, user), Status::Taken);
        assert_eq!(outcome(200, channel), Status::Taken);
        assert_eq!(outcome(200, free), Status::Available);
        assert_eq!(outcome(500, ""), Status::Unknown);

        // A refused handle is a redirect, and the landing page is the signal.
        let fixture: Fixture = serde_json::from_value(serde_json::json!({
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
        }))
        .expect("fixture");
        let transport = ReplayTransport::new(&fixture);
        let source = Manifest::embedded()
            .expect("manifest")
            .source("telegram")
            .expect("telegram source")
            .clone();
        assert_eq!(
            check_telegram(&source, &transport, "exa")
                .expect("check")
                .status,
            Status::Invalid
        );
    }

    /// Pinterest's oEmbed lookup is the availability oracle: 200 is a live
    /// profile, 400 "Url was not found" is free, and 400 "Does not support"
    /// is a spelling Pinterest refuses. A 401 (the `/settings` route) is no
    /// signal.
    #[test]
    fn pinterest_oembed_splits_taken_and_free() {
        fn outcome(status: u16, body: &str) -> Status {
            let url = "https://www.pinterest.com/oembed.json?url=https://www.pinterest.com/acema/";
            let fixture: Fixture = serde_json::from_value(serde_json::json!({
                "source": "pinterest",
                "platform": "pinterest",
                "label": "acema",
                "name": "acema",
                "url": url,
                "requests": [{
                    "method": "GET",
                    "url": url,
                    "response": { "status": status, "body": body }
                }]
            }))
            .expect("fixture");
            let transport = ReplayTransport::new(&fixture);
            let source = Manifest::embedded()
                .expect("manifest")
                .source("pinterest")
                .expect("pinterest source")
                .clone();
            check_pinterest(&source, &transport, "acema")
                .expect("check")
                .status
        }

        assert_eq!(outcome(200, r#"{"version":"1.0"}"#), Status::Taken);
        assert_eq!(
            outcome(
                400,
                r#"{"error":"Url was not found: https://www.pinterest.com/acema/"}"#
            ),
            Status::Available
        );
        assert_eq!(
            outcome(
                400,
                r#"{"error":"Does not support this url: https://www.pinterest.com/ace-ma/"}"#
            ),
            Status::Invalid
        );
        assert_eq!(outcome(401, ""), Status::Unknown);
    }

    /// oEmbed refuses underscores, so those names read the page. A real
    /// profile carries the ProfilePage JSON-LD type (or its username in the
    /// embedded user object); a free one says "User not found.".
    #[test]
    fn pinterest_page_reads_underscore_names() {
        fn outcome(body: &str) -> Status {
            let url = "https://www.pinterest.com/ace_ma/";
            let fixture: Fixture = serde_json::from_value(serde_json::json!({
                "source": "pinterest",
                "platform": "pinterest",
                "label": "ace_ma",
                "name": "ace_ma",
                "url": url,
                "requests": [{
                    "method": "GET",
                    "url": url,
                    "response": { "status": 200, "body": body }
                }]
            }))
            .expect("fixture");
            let transport = ReplayTransport::new(&fixture);
            let source = Manifest::embedded()
                .expect("manifest")
                .source("pinterest")
                .expect("pinterest source")
                .clone();
            check_pinterest(&source, &transport, "ace_ma")
                .expect("check")
                .status
        }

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
    }
}
