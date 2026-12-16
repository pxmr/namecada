//! Namecada MCP server: a local-first stdio bridge to the Rust core.
//!
//! Run with `cargo run -p namecada --bin namecada-mcp` (or the built binary).
//! It speaks newline-delimited JSON-RPC 2.0 / MCP on stdin/stdout. Checks run
//! directly from this machine to each source; no Namecada server is involved.

use std::collections::HashSet;
use std::error::Error;
use std::io::{self, BufRead, Write};
use std::sync::Arc;

use namecada_core::{
    live_providers, status_specs, valid_label, Engine, Manifest, Presets, Provider, DEFAULT_PRESET,
};
use serde_json::{json, Value};

const SERVER_NAME: &str = "namecada";
const SERVER_VERSION: &str = env!("CARGO_PKG_VERSION");
const DEFAULT_PROTOCOL: &str = "2025-06-18";
const CAVEAT: &str = "Verdicts are snapshots from the moment of the check. Available is a lead, not a reservation; taken means the source says the name exists or cannot be claimed; unknown is never free; domains report registry state, not registrability. Namecada is not trademark or legal clearance.";

fn main() {
    if let Err(err) = run() {
        eprintln!("namecada-mcp: {err}");
        std::process::exit(1);
    }
}

fn run() -> Result<(), Box<dyn Error>> {
    let stdin = io::stdin();
    let stdout = io::stdout();
    let mut out = stdout.lock();
    for line in stdin.lock().lines() {
        let line = line?;
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let response = handle_line(trimmed);
        if let Some(response) = response {
            serde_json::to_writer(&mut out, &response)?;
            out.write_all(b"\n")?;
            out.flush()?;
        }
    }
    Ok(())
}

/// handle_line parses one JSON-RPC message and returns a response (None for
/// notifications).
fn handle_line(line: &str) -> Option<Value> {
    let value: Value = match serde_json::from_str(line) {
        Ok(value) => value,
        Err(err) => {
            return Some(error_response(
                Value::Null,
                -32700,
                format!("parse error: {err}"),
            ));
        }
    };
    handle_value(value)
}

fn handle_value(value: Value) -> Option<Value> {
    let method = value.get("method")?.as_str()?;
    let id = value.get("id").cloned();
    let params = value.get("params").cloned().unwrap_or(Value::Null);

    // Notifications have no id and expect no response.
    let id = id?;

    let result = match method {
        "initialize" => {
            let protocol = params
                .get("protocolVersion")
                .and_then(Value::as_str)
                .unwrap_or(DEFAULT_PROTOCOL);
            Ok(json!({
                "protocolVersion": protocol,
                "capabilities": { "tools": { "listChanged": false } },
                "serverInfo": { "name": SERVER_NAME, "version": SERVER_VERSION },
                "instructions": "Check whether a name is available across domains, usernames, package registries and Web3 naming systems. Tools run locally on this machine; no Namecada server is involved."
            }))
        }
        "ping" => Ok(json!({})),
        "tools/list" => Ok(json!({ "tools": tool_definitions() })),
        "tools/call" => {
            let name = params
                .get("name")
                .and_then(Value::as_str)
                .unwrap_or_default();
            let arguments = params
                .get("arguments")
                .cloned()
                .unwrap_or_else(|| json!({}));
            match call_tool(name, &arguments) {
                Ok(text) => Ok(json!({
                    "content": [{ "type": "text", "text": text }],
                    "isError": false
                })),
                Err(message) => Ok(json!({
                    "content": [{ "type": "text", "text": message }],
                    "isError": true
                })),
            }
        }
        other => Err((-32601, format!("method not found: {other}"))),
    };

    Some(match result {
        Ok(result) => json!({ "jsonrpc": "2.0", "id": id, "result": result }),
        Err((code, message)) => error_response(id, code, message),
    })
}

fn error_response(id: Value, code: i64, message: String) -> Value {
    json!({
        "jsonrpc": "2.0",
        "id": id,
        "error": { "code": code, "message": message }
    })
}

fn tool_definitions() -> Vec<Value> {
    vec![
        json!({
            "name": "check_name",
            "description": "Check a label against selected Namecada sources (domains, usernames, package registries, Web3). Omit sources to use the essentials preset; pass [\"all\"] for all checked providers. Runs from this machine directly to each source.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "name": { "type": "string", "description": "The label to check (letters, digits, dots, underscores, hyphens; 1–63 chars)." },
                    "sources": {
                        "type": "array",
                        "items": { "type": "string" },
                        "description": "Optional source ids (see list_sources) or [\"all\"]."
                    }
                },
                "required": ["name"],
                "additionalProperties": false
            }
        }),
        json!({
            "name": "list_sources",
            "description": "List Namecada's source registry with ids, platform names, categories, checked/paid flags and length limits. Use the ids with check_name or get_source.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "category": {
                        "type": "string",
                        "enum": ["domains", "handles", "packages", "web3"],
                        "description": "Optional category filter."
                    },
                    "checked_only": {
                        "type": "boolean",
                        "description": "Only return sources with a keyless provider."
                    }
                },
                "additionalProperties": false
            }
        }),
        json!({
            "name": "get_source",
            "description": "Return one source's registry metadata, checked status and (when available) the status request/verdict rule from Namecada's public source catalogue.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "id": { "type": "string", "description": "Source id from list_sources." }
                },
                "required": ["id"],
                "additionalProperties": false
            }
        }),
    ]
}

fn call_tool(name: &str, arguments: &Value) -> Result<String, String> {
    match name {
        "check_name" => check_name_tool(arguments),
        "list_sources" => list_sources_tool(arguments),
        "get_source" => get_source_tool(arguments),
        other => Err(format!("unknown tool: {other}")),
    }
}

fn manifest_and_providers() -> Result<(Manifest, Vec<Arc<dyn Provider>>), String> {
    let manifest = Manifest::embedded().map_err(|err| format!("embedded manifest: {err}"))?;
    manifest
        .validate()
        .map_err(|err| format!("invalid manifest: {err}"))?;
    let providers = live_providers(&manifest).map_err(|err| format!("registry: {err}"))?;
    Ok((manifest, providers))
}

fn checked_ids(providers: &[Arc<dyn Provider>]) -> HashSet<String> {
    providers
        .iter()
        .map(|provider| provider.id().to_string())
        .collect()
}

fn check_name_tool(arguments: &Value) -> Result<String, String> {
    let raw = arguments
        .get("name")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|name| !name.is_empty())
        .ok_or_else(|| "missing required argument: name".to_string())?;
    if !valid_label(raw) {
        return Err(
            "invalid label: use 1–63 ASCII letters, digits, dots, underscores or hyphens, starting and ending with a letter or digit".to_string(),
        );
    }

    let requested: Option<Vec<String>> = match arguments.get("sources") {
        None | Some(Value::Null) => None,
        Some(Value::Array(items)) => {
            let mut ids = Vec::new();
            for item in items {
                let id = item
                    .as_str()
                    .ok_or_else(|| "sources must be an array of source id strings".to_string())?;
                ids.push(id.to_string());
            }
            Some(ids)
        }
        Some(_) => return Err("sources must be an array of source id strings".to_string()),
    };

    let (manifest, providers) = manifest_and_providers()?;
    let checked = checked_ids(&providers);
    let known: HashSet<&str> = manifest.sources.iter().map(|s| s.id.as_str()).collect();

    let selected: HashSet<String> = match requested {
        Some(ids) if ids.len() == 1 && ids[0] == "all" => checked.clone(),
        Some(ids) => {
            for id in &ids {
                if !known.contains(id.as_str()) {
                    return Err(format!("unknown source id: {id} (use list_sources)"));
                }
            }
            ids.into_iter().filter(|id| checked.contains(id)).collect()
        }
        None => {
            let presets = Presets::embedded().map_err(|err| format!("presets: {err}"))?;
            presets.ids(DEFAULT_PRESET, &checked)
        }
    };

    if selected.is_empty() {
        return Ok(json!({
            "name": raw,
            "selected": [],
            "results": [],
            "note": "No checked providers selected. Use list_sources to see checked sources or pass [\"all\"]."
        })
        .to_string());
    }

    let engine = Engine::new(providers).select(&selected);
    let results = engine.scan_all(raw);
    let note = CAVEAT;

    Ok(json!({
        "name": raw,
        "selectedCount": selected.len(),
        "results": results,
        "note": note
    })
    .to_string())
}

fn category_for(source: &namecada_core::manifest::Source) -> &'static str {
    const PACKAGES: &[&str] = &[
        "npm",
        "pypi",
        "crates",
        "nuget",
        "rubygems",
        "hex",
        "hex-user",
        "pub",
        "homebrew",
        "cpan",
        "firefox",
        "jsr",
        "openvsx",
        "racket-packages",
        "visual-studio-marketplace",
        "pypi-orgs",
        "homebrew-cask",
        "jenkins-plugins",
        "modrinth",
        "quay-org",
        "scoop",
        "zenodo-communities",
        "alire",
        "macports",
    ];
    const WEB3: &[&str] = &[
        "ens",
        "sns",
        "hns",
        "namecoin",
        "lens",
        "farcaster",
        "algorand-nfd",
        "ton-dns",
    ];
    if WEB3.contains(&source.id.as_str()) {
        "web3"
    } else if source.platform == "domains" {
        "domains"
    } else if PACKAGES.contains(&source.id.as_str()) {
        "packages"
    } else {
        "handles"
    }
}

fn list_sources_tool(arguments: &Value) -> Result<String, String> {
    let category = arguments.get("category").and_then(Value::as_str);
    let checked_only = arguments
        .get("checked_only")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    if let Some(category) = category {
        if !matches!(category, "domains" | "handles" | "packages" | "web3") {
            return Err("category must be one of: domains, handles, packages, web3".to_string());
        }
    }

    let (manifest, providers) = manifest_and_providers()?;
    let checked = checked_ids(&providers);
    let mut rows = Vec::new();
    for source in &manifest.sources {
        let is_checked = checked.contains(&source.id);
        let cat = category_for(source);
        if category.is_some_and(|wanted| wanted != cat) {
            continue;
        }
        if checked_only && !is_checked {
            continue;
        }
        rows.push(json!({
            "id": source.id,
            "platform": source.platform,
            "platformName": source.platform_name,
            "category": cat,
            "checked": is_checked,
            "paid": source.paid,
            "keyed": source.keyed,
            "minLength": source.min_length,
            "maxLength": source.max_length,
            "note": source.note
        }));
    }
    Ok(json!({ "total": rows.len(), "sources": rows }).to_string())
}

fn get_source_tool(arguments: &Value) -> Result<String, String> {
    let id = arguments
        .get("id")
        .and_then(Value::as_str)
        .filter(|id| !id.is_empty())
        .ok_or_else(|| "missing required argument: id".to_string())?;
    let (manifest, providers) = manifest_and_providers()?;
    let source = manifest
        .source(id)
        .ok_or_else(|| format!("unknown source id: {id} (use list_sources)"))?;
    let checked = checked_ids(&providers);
    let is_checked = checked.contains(id);
    let spec = status_specs().iter().find(|spec| spec.id == id);
    let (available, taken, accept, request) = match spec {
        Some(spec) => (
            json!(spec.codes.available),
            json!(spec.codes.taken),
            json!(spec.accept),
            json!(spec.request),
        ),
        None => (json!(null), json!(null), json!(null), json!(null)),
    };
    let caveat = if source.platform == "domains" {
        "Domains report registry state (RDAP 200 registered / 404 no record), not registrability or price."
    } else {
        "Available is a lead, not a reservation; taken means the source says the name exists or cannot be claimed; unknown is never free."
    };
    Ok(json!({
        "id": source.id,
        "platform": source.platform,
        "platformName": source.platform_name,
        "category": category_for(source),
        "checked": is_checked,
        "paid": source.paid,
        "keyed": source.keyed,
        "minLength": source.min_length,
        "maxLength": source.max_length,
        "chars": format!("{:?}", source.chars).to_lowercase(),
        "caseSensitive": source.case_sensitive,
        "note": source.note,
        "request": request,
        "accept": accept,
        "availableStatuses": available,
        "takenStatuses": taken,
        "caveat": caveat
    })
    .to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn call(method: &str, params: Value) -> Value {
        handle_value(json!({"jsonrpc":"2.0","id":1,"method":method,"params":params})).unwrap()
    }

    #[test]
    fn initialize_reports_tools_capability() {
        let out = call(
            "initialize",
            json!({"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"test","version":"1"}}),
        );
        assert_eq!(out["result"]["serverInfo"]["name"], "namecada");
        assert_eq!(out["result"]["capabilities"]["tools"]["listChanged"], false);
    }

    #[test]
    fn tools_list_has_three_tools() {
        let out = call("tools/list", json!({}));
        let tools = out["result"]["tools"].as_array().unwrap();
        let names: Vec<&str> = tools
            .iter()
            .filter_map(|tool| tool["name"].as_str())
            .collect();
        assert_eq!(names, vec!["check_name", "list_sources", "get_source"]);
    }

    #[test]
    fn notifications_get_no_response() {
        let out = handle_value(json!({"jsonrpc":"2.0","method":"notifications/initialized"}));
        assert!(out.is_none());
    }

    #[test]
    fn list_sources_filters_by_category() {
        let out = call(
            "tools/call",
            json!({"name":"list_sources","arguments":{"category":"web3"}}),
        );
        let text = out["result"]["content"][0]["text"].as_str().unwrap();
        let data: Value = serde_json::from_str(text).unwrap();
        assert_eq!(data["total"], 8);
        assert!(!out["result"]["isError"].as_bool().unwrap());
    }

    #[test]
    fn list_sources_checked_only_has_expected() {
        let out = call(
            "tools/call",
            json!({"name":"list_sources","arguments":{"checked_only":true}}),
        );
        let text = out["result"]["content"][0]["text"].as_str().unwrap();
        let data: Value = serde_json::from_str(text).unwrap();
        assert_eq!(data["total"], 520);
    }

    #[test]
    fn get_source_returns_request_and_rule() {
        let out = call(
            "tools/call",
            json!({"name":"get_source","arguments":{"id":"github"}}),
        );
        let text = out["result"]["content"][0]["text"].as_str().unwrap();
        let data: Value = serde_json::from_str(text).unwrap();
        assert_eq!(data["category"], "handles");
        assert_eq!(data["checked"], true);
        assert!(data["takenStatuses"]
            .as_array()
            .unwrap()
            .contains(&json!(422)));
    }

    #[test]
    fn invalid_name_is_a_tool_error_without_network() {
        let out = call(
            "tools/call",
            json!({"name":"check_name","arguments":{"name":"-bad"}}),
        );
        assert_eq!(out["result"]["isError"], true);
        assert!(out["result"]["content"][0]["text"]
            .as_str()
            .unwrap()
            .contains("invalid label"));
    }

    #[test]
    fn unknown_tool_is_reported() {
        let out = call("tools/call", json!({"name":"nope","arguments":{}}));
        assert_eq!(out["result"]["isError"], true);
    }

    #[test]
    fn malformed_json_returns_parse_error() {
        let out = handle_line("{not json").unwrap();
        assert_eq!(out["error"]["code"], -32700);
    }
}
