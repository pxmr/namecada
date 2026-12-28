//! Provider adapters, one module per source shape.
//!
//! `shared` holds the request helpers, `spec` the id → check table.

pub mod dns;
mod domains;
mod rules;
mod shared;
mod spec;
pub mod status;

pub use domains::rdap_bases;
pub use rules::provider_specs;
pub use spec::{build_custom_provider, custom_specs};
