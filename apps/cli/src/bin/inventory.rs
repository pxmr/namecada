//! inventory prints the ids that have a provider, as JSON.
//!
//! The site reads the committed copy (`fixtures/inventory.json`) to count the
//! checked sources, so the build never has to run Rust. A core test fails when
//! the file and the live registry disagree.

use std::error::Error;

use namecada::{load_manifest, run_or_exit, Flags};
use namecada_core::live_providers;

fn main() {
    run_or_exit(run());
}

fn run() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let flags = Flags::parse(&args, &[("out", true)])?;

    let manifest = load_manifest(None)?;
    let mut checked: Vec<String> = live_providers(&manifest)?
        .iter()
        .map(|provider| provider.id().to_string())
        .collect();
    checked.sort();
    checked.dedup();

    let document = serde_json::json!({ "checked": checked });
    let json = serde_json::to_string_pretty(&document)? + "\n";
    match flags.value("out") {
        Some(path) => std::fs::write(path, json)?,
        None => print!("{json}"),
    }
    Ok(())
}
