//! specs prints the status-only provider table as JSON.
//!
//! The browser extension executes this data generically (`fetch`, then the
//! code map), so it needs the table, not a second implementation of the rules.
//! A core test keeps `fixtures/status-specs.json` current with the code.

use std::error::Error;

use namecada::{run_or_exit, Flags};
use namecada_core::{provider_specs, status_specs, web_specs};
use serde_json::json;

fn main() {
    run_or_exit(run());
}

fn run() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let flags = Flags::parse(&args, &[("out", true)])?;

    let specs: Vec<_> = status_specs()
        .iter()
        .map(|spec| {
            json!({
                "id": spec.id,
                "request": spec.request,
                "available": spec.codes.available,
                "taken": spec.codes.taken,
                "accept": spec.accept,
            })
        })
        .collect();
    let web: Vec<_> = web_specs()
        .iter()
        .map(|spec| {
            json!({
                "id": spec.id,
                "request": spec.request,
                "available": spec.codes.available,
                "taken": spec.codes.taken,
                "accept": spec.accept,
            })
        })
        .collect();
    let rdap: Vec<_> = namecada_core::adapters::rdap_bases()
        .iter()
        .map(|(tld, base)| {
            json!({
                "id": format!("domain.{tld}"),
                "tld": tld,
                "base": base,
            })
        })
        .collect();
    let dns: Vec<_> = namecada_core::dns_hosts()
        .iter()
        .map(|(id, host)| {
            json!({
                "id": id,
                "host": host,
            })
        })
        .collect();
    let document = json!({
        "specs": specs,
        "web": web,
        "rdap": rdap,
        "dns": dns,
        "rules": provider_specs(),
    });
    let json = serde_json::to_string_pretty(&document)? + "\n";
    match flags.value("out") {
        Some(path) => std::fs::write(path, json)?,
        None => print!("{json}"),
    }
    Ok(())
}
