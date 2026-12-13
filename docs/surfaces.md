# Surfaces

The north star: one checker, reachable from wherever the user is, with no
backend required for the browser to be useful. Checks run in Rust; what varies
by surface is what the network allows the client to ask.

## Capabilities

A surface is a set of network abilities, not a product name. A provider
declares what its request needs; a client declares what it can provide, and
availability is `requires ⊆ provides`.

| capability | web page | extension | app |
| --- | --- | --- | --- |
| CORS-open JSON or XML API | yes | yes | yes |
| non-CORS status, body and headers | no | yes | yes |
| own `User-Agent` / `Accept` | no | mostly¹ | yes |
| redirect chain and `Location` | no | yes | yes |
| DNS | no (DoH only) | Firefox native, Chrome via DoH | system resolver |
| durable cache, long scans | no | partial | yes |

¹ Chrome's `declarativeNetRequest.modifyHeaders` can set `User-Agent`, and
Firefox allows blocking `webRequest` with host permissions. Neither is a
guarantee: other header and TLS differences remain.

The web page is the floor, not a separate product: it checks what a page can
reach (CORS-open APIs, and DNS once a DoH resolver lands) and says so plainly
about the rest.

## Measured ceiling

`npm run cors` runs each provider's real request with an `Origin` header. On
2026-12-13, across the 519 checked sources:

| verdict | count |
| --- | --- |
| readable from a browser | 110 |
| needs a preflight (not simulated) | 3 |
| blocked (a hop has no CORS header) | 387 |
| transport error | 5 |
| DNS (readable via DoH) | 14 |

Roughly a quarter of the catalogue, and the blocked rows are the wildcard
hosts and bot-walled sites the app exists for. This is a snapshot of the
provider's current request; a browser-specific endpoint could recover a few
more (GitHub's API sends CORS, the page request it uses today does not), but
only by duplicating rules per surface. Re-run the command before acting on the
number.

That is not enough to justify a second engine: a browser tier would be a
visibly smaller product, and the blocked rows are the app's reason to exist.
The web and extension work stays deferred until the ceiling changes
materially.

## Requirements, not per-surface source lists

Do not write "web: no, extension: yes" per source. Add one requirement set per
provider (`cors`, `raw-http`, `headers`, `redirects`, `dns`) and derive the
rest. Three hand-maintained tables would drift the moment a host changes its
CORS policy; one requirement set plus one capability set per client cannot.

`checked` stops being global. The manifest carries each source's requirements,
the client filters by its own capability set, and the registry stats report the
split for the surface that asked. A local web scan uses the same matrix as the
engine, so both transports agree.

## Two absences, and provenance

Today a row is either checked or "not checked" (`SourceEvent::checked`,
`note`). The ladder needs two absences:

- **not checked** — no provider anywhere (keyed, bot-walled, dead). Keep the
  existing `note`; this is a property of the source.
- **not here** — a provider exists, this client cannot reach it. Show the
  reason and a call to action with a count ("12 sources need the extension").
  This is a property of the client, and it is derived.

Results also carry provenance: which surface produced the verdict (`via`) and
when. A browser request has a different IP, TLS fingerprint and user agent from
the app, so the same source can legitimately answer differently. Rules:

- the web tier only claims verdicts that do not depend on the caller;
- environment-sensitive rows are labelled, never silently mixed;
- caches stay keyed `provider:label` but are tagged with the surface that
  produced them, and are never imported across surfaces.

## Order

0. **Measure the ceiling.** `npm run cors` runs every provider's real request
   with an `Origin` header and reports whether a browser could read it, plus
   the DNS rows that need DoH. Build the web tier only if that share justifies
   it; the numbers decide between a local engine and no web checker at all.
1. **DoH resolver in the web build.** Cheapest win and no install: a `Resolver`
   over `dns-json` replaces `SystemResolver` on the web, recovering the 14
   wildcard-subdomain rows in `adapters/dns.rs`.
2. **Capability flags and derived availability.** Requirements in the manifest,
   a capability set per client, "not here" in the report, provenance on results.
   No new fetch surface yet.
3. **Optional API.** The `serve` binary plus CORS is the lowest-friction route
   to full access on the web: the `CheckClient` seam already allows
   local-first, server-fallback. It costs operations, which is the trade.
4. **Extension.** The zero-ops route, not the low-friction one: desktop only, a
   broad host-permission prompt, and the core still needs a wasm build with a
   `fetch` transport. Do it after 1–2 so the extension only advertises
   capabilities rather than inventing a second availability model.

The site carries the landing, download and privacy pages; its checker slot stays
empty until the browser tier (or the API) can answer something. A search box
that errors is worse than no box.

The app stays the answer on mobile: Chrome Android has no extensions, Firefox
Android a subset, and iOS Safari extensions cannot resolve DNS or run a long
background scan.

## Non-goals

- No per-surface source tables, and no duplicated provider rules in
  TypeScript.
- No headless-browser tier: slow, brittle and bot-blocked (`sources.md`).
