# TODO

Working notes for changes that are agreed but not made. Anything that grows past
a paragraph belongs in the issue tracker.

## Rename to Namecade

- **Full rename from Namecada to Namecade** across the domain
  (`namecada.com` / `app.namecada.com`, with redirects), GitHub repository,
  packages and crates, Tauri/Android application identifiers, extension id and
  release URLs. Handle installed Android and desktop apps explicitly because
  changing application ids prevents in-place upgrades. Do this before creating
  any new cloud, store or signing identity (AMO, Chrome Web Store, Apple
  Developer Program, SignPath, Winget/Homebrew). Captured fixtures keep their
  historical strings.

## Surfaces

- **Deploy the web app at `app.namecada.com`.** The host split is in
  [Architecture](architecture.md#hosts): one repository, two deployables.
  Local prep is in place: the app is `noindex`, links back to `namecada.com`,
  keeps `/v1` same-origin and seeds/updates `?q=`; the site banner switches to
  the app handoff when built with `VITE_APP_URL=https://app.namecada.com`.
  Remaining: deploy `apps/web` with its API and set that build arg.
  `namecada.com` stays the indexable site.
- **Keep the web checker honest.** It runs 99 of 520 (status + RDAP, CORS
  readable). If `npm run cors` moves the ceiling, refresh `fixtures/cors.json`
  and re-check the count; do not silently grow the fetch set.
- **Ship the Chrome extension.** Scoped host permissions, all 520 sources via
  generated tables and shared declarative rules, the Firefox build variant, the
  listing kit (`docs/extension.md`) and the 1280x800 screenshot are in place;
  Chrome Web Store and AMO uploads wait on the Namecade rename and their
  accounts/credentials.

## Desktop release

- **Sign the macOS build.** Deferred until the Namecade rename, the Apple
  Developer Program ($99/year) and `APPLE_*` secrets exist. Until then the
  workflow ad-hoc signs and Gatekeeper still asks the user to bypass it.
- **Sign the Windows build with SignPath Foundation.** Free for accepted
  open-source projects, but wait until the project has more visible adoption
  (downloads, stars, users): the application asks for reputation evidence and
  the download page must say the project uses SignPath before applying. Until
  then SmartScreen warns about the unknown publisher. Azure Artifact Signing
  (formerly Trusted Signing) is the paid fallback (~$9.99/month;
  organization/individual geography limits apply).
- **Flip the macOS flag in `apps/site/src/lib/release.ts`** once the build is
  signed. Linux and Windows are live since `v0.9.2`.
- **Drop the zbus advisory ignore** in `.cargo/audit.toml` once
  `tauri-plugin-opener` supports zbus ≥6.9.

## Distribution

- **Winget and Homebrew.** Thin wrappers over the release assets. Do them after
  signing so they do not amplify the unsigned warning.

## Legal

- **Replace the provisional controller name `Namecada`.** The privacy notice
  currently renders `Controller: Namecada` with contact `namecada@proton.me`.
  `Namecada` is only a provisional project name while the project is small and
  has no users; it is not a legally sufficient natural or legal person under
  GDPR art. 13(1)(a). Replace it before the project has real users or scales
  with the individual's name (the address can stay private; the legal notice
  can stay anonymous under LCEN) or with a properly formed legal entity whose
  name, registered office and contact are published.
- **Anonymity is settled for the legal notice, not the privacy notice.** LCEN
  art. 1-1 II lets a non-professional publish only the host's details if the
  identity was given to the host (the judicial authority can obtain it; there
  is no public on-demand right). GDPR art. 13(1)(a) and the CNIL still require
  the controller's identity and contact in the privacy notice, so full
  anonymity is not compatible with it. See [Legal](legal.md).
  The host is OVH SAS; `hostRetention` is `30 days` (the edge host's Caddy log
  rotation, `roll_keep_for 720h`).

## Sources

- **Promote the next keyless source.** `npm run probe` lists the candidates;
  one more source is worth more than another surface.

- **Capture a Discord fixture.** The adapter is only exercised against
  hand-written payloads, so a shape change would not show up: `npm run capture
  -- google --source discord` and the same for `zzqxnvcx` would replay both
  branches for real. It needs an IP that is not in the signup endpoint's
  cooldown. A fixture pins the response shape only, not the route - that route
  is undocumented and moved once already (`unique-username/unique-usernames`
  now 404s), so re-probe Discord by hand when its signup flow changes.
