//! RDAP domain registries.

use crate::manifest::Source;
use crate::provider::{Error, Outcome, Transport};

use super::shared::*;

pub(crate) const RESERVED_LABELS: &[&str] = &["example", "test", "invalid", "localhost"];

pub(crate) fn check_domain(
    source: &Source,
    transport: &dyn Transport,
    label: &str,
) -> Result<Outcome, Error> {
    if RESERVED_LABELS.contains(&label) {
        return Ok(taken());
    }
    let tld = source
        .id
        .strip_prefix("domain.")
        .ok_or_else(|| Error::Invalid(format!("domain source has id {}", source.id)))?;
    let base = rdap_base(tld).ok_or_else(|| Error::Invalid(format!("no RDAP base for .{tld}")))?;
    let url = format!("{base}domain/{label}.{tld}");
    let response = get(transport, &url, DEFAULT_ACCEPT)?;
    match response.status {
        200 => Ok(taken()),
        404 => Ok(available()),
        _ => Ok(unknown()),
    }
}

/// RDAP_BASES maps a TLD to the RDAP base its registry publishes. Only TLDs
/// whose registry answers a registered name with 200 and a free one with 404
/// belong here. The IANA bootstrap lists more, but it is a data file that
/// changes without notice and would add a second request to every domain check
/// (and a runtime failure mode), so the table stays hand-verified.
pub(crate) const RDAP_BASES: &[(&str, &str)] = &[
    ("com", "https://rdap.verisign.com/com/v1/"),
    ("net", "https://rdap.verisign.com/net/v1/"),
    ("org", "https://rdap.publicinterestregistry.org/rdap/"),
    ("dev", "https://pubapi.registry.google/rdap/"),
    ("app", "https://pubapi.registry.google/rdap/"),
    ("io", "https://rdap.identitydigital.services/rdap/"),
    ("ai", "https://rdap.identitydigital.services/rdap/"),
    ("me", "https://rdap.identitydigital.services/rdap/"),
    ("xyz", "https://rdap.centralnic.com/xyz/"),
    ("info", "https://rdap.identitydigital.services/rdap/"),
    ("tv", "https://rdap.nic.tv/"),
    ("club", "https://rdap.nic.club/"),
    ("online", "https://rdap.radix.host/rdap/"),
    ("site", "https://rdap.radix.host/rdap/"),
    ("store", "https://rdap.radix.host/rdap/"),
    ("tech", "https://rdap.radix.host/rdap/"),
    ("uk", "https://rdap.nominet.uk/uk/"),
    ("ca", "https://rdap.ca.fury.ca/rdap/"),
    ("au", "https://rdap.cctld.au/rdap/"),
    ("fr", "https://rdap.nic.fr/"),
    ("us", "https://rdap.nic.us/"),
];

/// rdap_bases exposes the table to the dev tools that generate the browser
/// checker; providers keep using `rdap_base`.
pub fn rdap_bases() -> &'static [(&'static str, &'static str)] {
    RDAP_BASES
}

pub(crate) fn rdap_base(tld: &str) -> Option<&'static str> {
    RDAP_BASES
        .iter()
        .find(|(known, _)| *known == tld)
        .map(|(_, base)| *base)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::adapters::spec::custom_specs;
    use std::collections::HashSet;

    /// A row without a base would report every name as invalid, and a base
    /// without a row is dead weight nobody can select.
    #[test]
    fn domain_rows_and_rdap_bases_agree() {
        let rows: HashSet<&str> = custom_specs()
            .iter()
            .filter_map(|spec| spec.id.strip_prefix("domain."))
            .collect();

        for tld in &rows {
            assert!(rdap_base(tld).is_some(), "domain.{tld} has no RDAP base");
        }
        for (tld, base) in RDAP_BASES {
            assert!(
                rows.contains(tld),
                ".{tld} has an RDAP base but no domain.{tld} row"
            );
            assert!(base.ends_with('/'), ".{tld} base must end with a slash");
        }
    }
}
