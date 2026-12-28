# Chrome and Firefox extension

A Manifest V3 TypeScript extension that checks all 520 checked sources from
the browser, without a server: status-only sources, RDAP domains, DNS
namespaces and the 34 declarative rule providers. It exists to test the one
browser surface the CORS audit did not rule out: an extension with host
permissions can read the responses a page cannot.

## Coverage

`npm run specs` exports the status, RDAP and DNS tables from Rust, and
`packages/core/src/adapters/provider-specs.json` is the shared declarative rule
spec for the 34 custom providers. The Rust core (`adapters/rules.rs`) and the
extension interpreter both execute that same spec. That covers **520 of the
520** checked sources with no duplicated provider rules.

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
the Gecko id, minimum version 142 and the required `data_collection_permissions`
declaration (`personallyIdentifyingInfo`, because the checked name is sent
directly to the queried sources). Firefox 142 is the first release whose
Android build accepts `data_collection_permissions`, so it clears
`addons-linter` with no warnings.

`npm run specs` only needs re-running when the status, RDAP or DNS table
changes (a new status source or a changed code map); a core test fails when it
drifts. Edit `provider-specs.json` directly for declarative custom providers.

## Permissions

`npm run extension:build` scopes `host_permissions` to the exact status and
rule-provider request hosts, wildcard subdomains for per-name hosts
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
icons/files, source counts and every status/RDAP/DNS/rule host permission, plus
the Firefox-only keys.

Store assets live in `apps/extension/store/`; the 1280x800 screenshot is
`screenshot-1280x800.png`. The extension icon is the 128x128 PNG already in
the package.

Dashboard fields:

- Name: Namecada
- Summary: Check a name across 520 sources from your browser.
- Category: Productivity
- Language: English
- Privacy policy URL: `https://namecada.com/privacy`
- Single purpose: check whether one name exists across status, RDAP, DNS and
  rule-driven web sources.
- Description:

  > Check whether a name exists across all 520 checked sources — status-only
  > usernames and package registries, 21 RDAP domain registries, 14 DNS
  > namespaces and 35 rule-driven API and page sources — directly from Chrome.
  > Enter one name and the extension queries each source from your browser,
  > then shows available, taken, unknown or invalid. No account and no Namecada
  > server: requests go straight to the sources with no cookies or referrer,
  > and nothing is sent to Namecada. The extension does not read or modify
  > pages. See namecada.com/download for the native app.

Permission justification:

> Host permissions are used only to send the requests defined by the generated
> status table (450 sources), the 35 declarative provider rules, the 21 RDAP
> registry bases and the Cloudflare DoH resolver for the 14 DNS namespaces,
> and to follow redirects to the source's canonical host. Per-name hosts (for
> example `*.blogspot.com`, `*.substack.com`) are wildcarded because the
> hostname contains the checked name. There are no content scripts; the
> extension does not read or modify browsing activity. It sends no cookies or
> referrer and sends nothing to Namecada. Removing a host breaks that source's
> check.

Privacy tab notes:

- The extension sends the entered name only to the third-party sources being
  checked; it sends nothing to the developer and stores no history.
- It uses no cookies, no referrer and no analytics.
- The site privacy notice at `/privacy` covers the extension.

## Firefox Add-ons (AMO) listing

Package and lint the Gecko build:

```sh
npm run extension:build:firefox
npm run extension:package
npx --yes addons-linter apps/extension/namecada-firefox-<version>.zip
```

Upload `apps/extension/namecada-firefox-<version>.zip` on the
[AMO Developer Hub](https://addons.mozilla.org/developers/); listing and
signing are free, and need a Mozilla account. The manifest already carries the
Gecko id `namecada-extension@namecada.com`, minimum version 142 and
`data_collection_permissions.required: ["personallyIdentifyingInfo"]`. Choose
**On addons.mozilla.org** to publish publicly or **On your own** to sign for
self-distribution.

The source is public at <https://github.com/pxmr/namecada> under
`MIT OR Apache-2.0`; the build emits plain TypeScript-compiled modules with no
minification or bundling, so use the repository link if AMO asks for source
notes.

Listing fields:

- Name: Namecada
- Summary: Check a name across 520 sources from your browser.
- Category: Productivity
- Language: English
- Homepage: `https://namecada.com/extension`
- Privacy policy URL: `https://namecada.com/privacy`
- Support site: `https://github.com/pxmr/namecada/issues`
- Release notes (0.1.0): Initial release. Checks all 520 checked sources from
  the browser: status, RDAP, DNS and declarative rule providers.
- Description:

  > Check whether a name exists across all 520 checked sources — status-only
  > usernames and package registries, 21 RDAP domain registries, 14 DNS
  > namespaces and 35 rule-driven API and page sources — directly from Firefox.
  > Enter one name and the extension queries each source from your browser,
  > then shows available, taken, unknown or invalid. No account and no Namecada
  > server: requests go straight to the sources with no cookies or referrer,
  > and nothing is sent to Namecada. The extension does not read or modify
  > pages. See namecada.com/download for the native app.

Use the same permission justification as the Chrome Web Store listing above:
the host permissions are only the sources queried, there are no content
scripts, and nothing is sent to Namecada.

## Limits

- Chrome and Firefox MV3 builds are generated; Safari is a separate port.
- HTTP verdicts: a 403, 429, timeout or bot wall reads `unknown`.
- The browser's own user agent and IP are used, so bot-walled sources can
  differ from the app.
- Not in the stores yet; tagged releases carry `namecada-extension.zip` and
  `namecada-firefox.zip` (plus versioned copies) for sideloading. Chrome loads
  the unzipped folder unpacked in developer mode; Firefox loads `manifest.json`
  as a temporary add-on, which lasts until Firefox restarts.
- Store releases bring the update path and one-click installs; until then the
  version is fixed at `0.1.0`.
