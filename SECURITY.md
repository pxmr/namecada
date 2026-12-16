# Security policy

Namecada is a privacy-first name availability checker with a static site, on-device apps and a local-first MCP server. Please report security or privacy problems privately rather than opening a public issue with exploit details.

## Reporting

Email **namecada@proton.me** with:

- the affected surface (site, Android APK, desktop build, Chrome extension prototype, MCP server, Rust core);
- a short description and steps to reproduce;
- impact, especially anything involving leakage of checked names, analytics query strings, credentials/tokens, or arbitrary code execution.

We aim to acknowledge reports within a few days and coordinate a fix before public disclosure.

## Scope and privacy expectations

- The website is static; the web checker sends requests directly from the browser to the public source endpoints. No checked name should reach a Namecada server.
- The site uses self-hosted, cookieless Umami analytics. It must not collect checked names, query strings, cookies or persistent identifiers. Reports of such leakage are in scope.
- The MCP server runs locally over stdio and talks directly to sources; it should not contact a Namecada backend.
- Do not test against other people's accounts or run high-volume scans against third-party sources. Use test labels and respect source rate limits.
- Release/signing keys and hosting credentials must never be committed. If you find a secret in the repository or builds, report it immediately.
