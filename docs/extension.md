# Chrome and Firefox extension

A Manifest V3 TypeScript extension that checks the status-only, RDAP and DNS
sources from the browser, without a server. It exists to test the one browser
surface the CORS audit did not rule out: an extension with host permissions can
read the responses a page cannot.

## Coverage

`npm run specs` exports the status, RDAP and DNS tables from Rust, and the
extension executes them generically: one `fetch` then the code map, an RDAP
request, or a DoH lookup. That covers **486 of the 520** checked sources with no
duplicated provider rules. The 34 custom providers need the app.

DoH uses Cloudflare's JSON resolver (`cloudflare-dns.com`) for A and AAAA
lookups; RDAP follows the generated registry bases.

## Build and load

```sh
npm install                 # once
npm run extension:build     # compile and write apps/extension/dist
npm run extension:check     # tsc typecheck only
```

Then `chrome://extensions` → enable Developer mode → **Load unpacked** →
`apps/extension/dist`. The toolbar button opens the checker in a tab; a popup
would close and abort a scan.

For Firefox, build the Gecko manifest/event-page variant:

```sh
npm run extension:build:firefox   # writes apps/extension/dist-firefox
```

Then `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** →
select `apps/extension/dist-firefox/manifest.json` (or use `web-ext run`). The
Firefox build uses `background.scripts` instead of a service worker and sets
the Gecko id, minimum version 140 and the required `data_collection_permissions`
declaration (`personallyIdentifyingInfo`, because the checked name is sent
directly to the queried sources).

`npm run specs` only needs re-running when the status table changes (a new
status source or a changed code map); a core test fails when it drifts.

## Permissions

`npm run extension:build` scopes `host_permissions` to the exact status request
hosts in the generated table, wildcard subdomains for per-name hosts
(`https://name.blogspot.com` and friends), the RDAP registry bases, the DoH
endpoint, and the redirect targets observed in the fixtures plus a live smoke
check. Redirect hops are kept in `REDIRECT_HOSTS` in
`apps/extension/scripts/build.ts`; extend that list when a source starts
redirecting to a new host. The extension sends no cookies, no referrer, and no
data to Namecada.

## Chrome Web Store listing

Build and package for upload (the ZIP contains `manifest.json` at its root):

```sh
npm run extension:build
npm run extension:build:firefox
npm run extension:package     # validates both dists, writes Chrome/Firefox ZIPs
```

`npm run extension:validate` checks both builds without writing archives;
`extension:package` writes `apps/extension/namecada-extension-<version>.zip`
and `namecada-firefox-<version>.zip`. It verifies no `<all_urls>`, required
icons/files, source counts and every status/RDAP/DNS host permission, plus the
Firefox-only keys.

Store assets live in `apps/extension/store/`; the 1280x800 screenshot is
`screenshot-1280x800.png`. The extension icon is the 128x128 PNG already in
the package.

Dashboard fields:

- Name: Namecada
- Summary: Check a name across status, RDAP and DNS sources from your browser.
- Category: Productivity
- Language: English
- Privacy policy URL: `https://namecada.com/privacy`
- Single purpose: check whether one name exists across status, RDAP domain and
  DNS sources.
- Description:

  > Check whether a name exists across 486 sources — status-only usernames and
  > package registries, 21 RDAP domain registries and 14 DNS namespaces —
  > directly from Chrome. Enter one name and the extension queries each source
  > from your browser, then shows available, taken, unknown or invalid. No
  > account and no Namecada server: requests go straight to the sources with no
  > cookies or referrer, and nothing is sent to Namecada. The extension does not
  > read or modify pages. The desktop app adds the remaining custom providers
  > and checks the browser cannot reach; see namecada.com/download.

Permission justification:

> Host permissions are used only to send one GET request from the extension
> page to each status-only source endpoint in the generated table (451
> sources), the 21 RDAP registry bases, the Cloudflare DoH resolver for the 14
> DNS namespaces, and follow redirects to the source's canonical host.
> Per-name hosts (for example `*.blogspot.com`, `*.substack.com`) are
> wildcarded because the hostname contains the checked name. There are no
> content scripts; the extension does not read or modify browsing activity. It
> sends no cookies or referrer and sends nothing to Namecada. Removing a host
> breaks that source's check.

Privacy tab notes:

- The extension sends the entered name only to the third-party sources being
  checked; it sends nothing to the developer and stores no history.
- It uses no cookies, no referrer and no analytics.
- The site privacy notice at `/privacy` covers the extension.

## Limits

- Chrome and Firefox MV3 builds are generated; Safari is a separate port.
- HTTP verdicts: a 403, 429, timeout or bot wall reads `unknown`.
- The browser's own user agent and IP are used, so bot-walled sources can
  differ from the app.
- Not yet published; sideloading is a developer-mode flow.
- Store releases bring the update path; until then the version is fixed at
  `0.1.0`.
