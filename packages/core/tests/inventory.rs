//! The committed inventory is what the site counts its checked sources from.
//! It is generated, never edited: `npm run inventory` rewrites it.

use std::collections::BTreeSet;

use namecada_core::{live_providers, Manifest};

#[test]
fn inventory_matches_the_live_registry() {
    let manifest = Manifest::embedded().expect("manifest");
    let live: BTreeSet<String> = live_providers(&manifest)
        .expect("registry")
        .iter()
        .map(|provider| provider.id().to_string())
        .collect();

    let raw = include_str!("../../../fixtures/inventory.json");
    let stored: serde_json::Value = serde_json::from_str(raw).expect("inventory.json parses");
    let listed: BTreeSet<String> = stored["checked"]
        .as_array()
        .expect("checked array")
        .iter()
        .map(|id| id.as_str().expect("string id").to_string())
        .collect();

    assert_eq!(
        live, listed,
        "fixtures/inventory.json is stale; run `npm run inventory`"
    );
}
