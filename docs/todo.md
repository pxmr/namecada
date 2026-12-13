# TODO

Working notes for changes that are agreed but not made. Anything that grows past
a paragraph belongs in the issue tracker.

## Surfaces

- **Capability ladder before any new surface.** See [Surfaces](surfaces.md).
  The web build is a static client of `serve`, so it checks nothing without a
  backend. Tag each provider with what a request needs (`cors`, `raw-http`,
  `dns`…), give each client a capability set, derive "checked" and a new "not
  here" state, and add provenance to results — before building the extension
  or the API, so neither invents its own availability model.
- **DoH resolver for the browser build.** The first rung and the only one that
  needs no install: a `Resolver` over `dns-json` replaces `SystemResolver` on
  the web and recovers the 14 wildcard-subdomain rows in `adapters/dns.rs`.
- **The site's checker slot is deliberately empty.** The landing page, the
  generated catalogue and the per-source pages are built; there is no name
  input until the browser tier or the API can answer. Do not ship a box that
  fails at the first request.

## Sources

- **Capture a Discord fixture.** The adapter is only exercised against
  hand-written payloads, so a shape change would not show up: `npm run capture
  -- google --source discord` and the same for `zzqxnvcx` would replay both
  branches for real. It needs an IP that is not in the signup endpoint's
  cooldown. A fixture pins the response shape only, not the route — that route
  is undocumented and moved once already (`unique-username/unique-usernames`
  now 404s), so re-probe Discord by hand when its signup flow changes.
