# TODO

Working notes for changes that are agreed but not made. Anything that grows past
a paragraph belongs in the issue tracker.

## Operations

- **Re-enable the site auto-deploy timer.** `edge-apps.timer` on the edge host
  (`54.37.84.33`) was stopped and disabled when a site push (`f326a16`) was
  rolled back locally; `origin/main` is at `50a0599`, `/srv/namecada` and the
  running container are on the old image, and `namecada.com` serves the old
  site. The workflow run had already pushed the new image to
  `ghcr.io/pxmr/namecada-site:latest`, so before re-enabling the timer make
  sure `latest` matches what should be live (re-run the Site workflow on the
  desired `main` commit) and then on the host run
  `sudo systemctl enable --now edge-apps.timer`; confirm the container is
  healthy and the site is updated.

## Surfaces

- **Deploy the web app at `app.namecada.com`.** The host split is in
  [Architecture](architecture.md#hosts): one repository, two deployables.
  Reuse `apps/web`, keep it `noindex`, point its API at
  `app.namecada.com/v1` if it uses one, and carry the name over in `?q=`.
  `namecada.com` stays the indexable site.
- **Keep the web checker honest.** It runs 99 of 520 (status + RDAP, CORS
  readable). If `npm run cors` moves the ceiling, refresh `fixtures/cors.json`
  and re-check the count; do not silently grow the fetch set.
- **Decide whether to ship the extension prototype.** `apps/extension` checks
  the 451 status-only sources from the generated table, with no server and no
  duplicated rules. Shipping needs scoped host permissions (the prototype asks
  for all hosts because redirects cross domains), a store listing, a Firefox
  manifest, DoH for the 14 DNS rows and the 21 RDAP domains. See
  [Extension](extension.md).

## Desktop release

- **Add the updater secret and dry-run the matrix.** The private half of
  `~/.config/namecada/updater.key` belongs in the `TAURI_SIGNING_PRIVATE_KEY`
  secret; without it the workflow fails on purpose. Then run **Desktop** from
  the Actions tab on `main` (`workflow_dispatch`): it builds Linux, macOS and
  Windows and skips `publish`. The checklist is in
  [Distribution](distribution.md#dry-run).
- **Sign the macOS build.** Notarization needs the Apple Developer Program
  ($99/year) and the `APPLE_*` secrets. Until then the workflow ad-hoc signs
  and Gatekeeper still asks the user to bypass it.
- **Sign the Windows build.** SmartScreen warns about the unknown publisher.
  SignPath is free for open source; Azure Trusted Signing is the paid route.
- **Stable asset aliases.** Upload `namecada-universal.apk` and
  `namecada-arm64-v8a.apk` (plus `.sha256`) with every release, then point the
  site at `releases/latest/download/<name>` and drop the build-time redirect
  resolution and the `release: published` site rebuild.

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
- **Ship the license texts with the app bundles.** The license lives in the
  repository (`LICENSE-MIT`, `LICENSE-APACHE`); the binaries have not been checked
  for it. A one-line mention on `/about` is enough for the site.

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
