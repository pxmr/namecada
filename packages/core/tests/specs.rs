//! The committed status table is what the extension executes. It is generated,
//! never edited: `npm run specs` rewrites it.

#[test]
fn status_specs_fixture_is_current() {
    let expected = serde_json::json!({
        "specs": namecada_core::status_specs()
            .iter()
            .map(|spec| serde_json::json!({
                "id": spec.id,
                "request": spec.request,
                "available": spec.codes.available,
                "taken": spec.codes.taken,
                "accept": spec.accept,
            }))
            .collect::<Vec<_>>(),
        "web": namecada_core::web_specs()
            .iter()
            .map(|spec| serde_json::json!({
                "id": spec.id,
                "request": spec.request,
                "available": spec.codes.available,
                "taken": spec.codes.taken,
                "accept": spec.accept,
            }))
            .collect::<Vec<_>>(),
        "rdap": namecada_core::adapters::rdap_bases()
            .iter()
            .map(|(tld, base)| serde_json::json!({
                "id": format!("domain.{tld}"),
                "tld": tld,
                "base": base,
            }))
            .collect::<Vec<_>>(),
        "dns": namecada_core::dns_hosts()
            .iter()
            .map(|(id, host)| serde_json::json!({
                "id": id,
                "host": host,
            }))
            .collect::<Vec<_>>(),
        "rules": namecada_core::provider_specs(),
    });

    let raw = include_str!("../../../fixtures/status-specs.json");
    let stored: serde_json::Value = serde_json::from_str(raw).expect("status-specs.json parses");

    assert_eq!(
        stored, expected,
        "fixtures/status-specs.json is stale; run `npm run specs`"
    );
}
