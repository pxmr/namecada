# Contributing

Thanks for helping with Namecada. The project is a small, honest name-availability checker: keep changes accurate, private-first and tested.

## Setup

Requirements are pinned in `.nvmrc` / `rust-toolchain.toml` (Node 26 and stable Rust).

```sh
npm install
npm --prefix apps/site install
npm run verify
npm run site:build && npm run site:check
```

Rust commands need `cargo` on `PATH`. Desktop checks use `apps/desktop/src-tauri` (`npm run tauri:dev` / `npm run tauri:build`). See [docs/architecture.md](docs/architecture.md) and [docs/distribution.md](docs/distribution.md).

## Rules of the project

- **Verdicts stay honest.** `available` is a lead, `taken` means the source says it exists or cannot be claimed, `unknown` is never cached, and `invalid` means the label cannot exist on that source as typed. Domain rows are registry state, not registrability.
- **No tracking of checked names.** The web checker sends names directly from the browser to the sources. Do not add analytics that collect query strings, names, cookies or persistent identifiers; site analytics is cookieless aggregate Umami.
- **No credential-gated sources.** Keyed sources stay omitted; do not add keys, secrets, request rows or cache entries for them.
- **Source catalogue accuracy.** Metadata lives in `fixtures/sources.json`; a provider's request/rule lives in the Rust adapters/status tables. Regenerate derived files with the repo commands instead of editing generated inventories by hand. If you add a source, follow the README/AGENTS guide, then run `npm run inventory` and `npm run specs` as appropriate.
- **Content quality.** Source pages, guides, comparisons and research must have unique, human-checked copy with dates and real caveats. Don't mass-generate thin pages, fake ratings/reviews, FAQPage rich-result markup or unverified competitor claims.
- **No secrets in commits.** Keep signing/updater keys, hosting credentials and API tokens outside the repo.

## Checks

| Command | What it does |
| --- | --- |
| `npm run verify` | web check/test/lint + extension build + Rust fmt/clippy/test |
| `npm run site:build` | static SvelteKit build into `apps/site/build` |
| `npm run site:check` | build-time SEO checks (titles, canonicals, H1, JSON-LD, sitemap, robots, internal links, allowlisted source copy) |
| `cargo test -p namecada --bin namecada-mcp` | local MCP server protocol/tool tests |
| `npm run rust:fmt:check`, `npm run rust:clippy`, `npm run rust:test` | Rust formatting/lints/tests |

## Commits and pull requests

- Commit messages follow Conventional Commits: `type(scope): summary` (scopes `web`, `rust`, `root`, `site`, or the touched area).
- Keep PRs focused; include what changed and which checks you ran.
- Site changes are prerendered; the build fails on broken internal links or unlisted source slugs.
- Report security issues privately per [SECURITY.md](SECURITY.md), not in a public issue.
