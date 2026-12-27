# Distribution

The Android build ships two ways without a store: tagged GitHub releases that
[Obtainium](https://obtainium.imranr.dev) follows, and OSS repositories
(IzzyOnDroid now, F-Droid when its build server can take the recipe). Nothing
here is Play-specific; the on-device engine means there is no server to operate.

## Versioning and versionCode

`tauri.android.versionCode` is derived from `version` in
`apps/desktop/src-tauri/tauri.conf.json` as `major * 1000000 + minor * 1000 + patch`, so
`0.1.0` becomes `1000`. Every release needs a higher `version` and therefore a
higher `versionCode`; Android refuses a downgrade and Obtainium will not offer
one. The release workflow fails if the pushed tag does not match the version.

Tag releases as `v<version>` (`v0.1.0`), never a bare build number.

Cutting one:

1. Bump `version` in `tauri.conf.json`, commit.
2. `git tag v<version> -m "Namecada <version>"` and push the tag.
3. The workflows build, sign and publish the APKs and the desktop installers on
   that release; both refuse a tag whose value disagrees with `version`.

## Signing key

The same key must sign every release forever. Regenerating it means every user
has to uninstall and lose their cached verdicts and recent labels. Keep the
keystore outside the repository (see `docs/android.md`) and back it up.

```sh
base64 -w0 ~/.config/namecada/release.jks   # NAMECADA_KEYSTORE_B64
```

Repository secrets for `.github/workflows/android.yml`:

| Secret | Value |
| --- | --- |
| `NAMECADA_KEYSTORE_B64` | the base64 above |
| `NAMECADA_KEYSTORE_PASS` | store password |
| `NAMECADA_KEY_PASS` | key password |

## GitHub releases → Obtainium

`.github/workflows/android.yml` runs on a `v*` tag, builds the frontend, runs
the build against the committed `apps/desktop/src-tauri/gen/android` project,
builds a universal APK plus one APK per ABI, signs each with the keystore, and
attaches them to the release with SHA-256 sums.

Obtainium then needs nothing from us: point it at
`https://github.com/pxmr/namecada` and it reads the release assets on
every check. Add Obtainium's own repository
(`https://github.com/ImranR98/Obtainium`) the same way so the updater updates
itself. The universal APK is the safe default; the per-ABI files exist
because a store may cap the download size - a universal build is about 24 MB,
arm64 alone about 7 MB.

The site links stable aliases from the latest release directly, so no release
lookup or rebuild is needed: `releases/latest/download/namecada-universal.apk`,
`namecada-arm64-v8a.apk`, `namecada-linux-x86_64.AppImage`,
`namecada-macos-universal.dmg`, `namecada-windows-x86_64-setup.exe` and
`SHA256SUMS`. Every workflow uploads those aliases next to the versioned files.
Assets are also named `namecada-<version>-<abi>.apk`, with the ABI as Android
spells it (`universal`, `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`) plus a
`.sha256` next to each and an `.idsig` for incremental installs. Tauri's splits
are called `arm`/`arm64`; the signing step maps them. An Obtainium filter of
`arm64-v8a` is therefore enough to pin the right asset.

Because the site links stable aliases from the latest release, every release
must carry the Android and desktop assets: a partial or desktop-only release
would leave a `releases/latest/download` alias missing. `desktop.yml` publishes
to the same tag, so both workflows run on every release.

## Desktop releases

`.github/workflows/desktop.yml` builds on a `v*` tag, on native runners -
Tauri cannot cross-compile:

| runner | versioned artifact | stable alias |
| --- | --- | --- |
| `ubuntu-22.04` | `namecada-<version>-linux-x86_64.AppImage` | `namecada-linux-x86_64.AppImage` |
| `macos-15` | `namecada-<version>-macos-universal.dmg` (universal) | `namecada-macos-universal.dmg` |
| `windows-latest` | `namecada-<version>-windows-x86_64-setup.exe` (NSIS) | `namecada-windows-x86_64-setup.exe` |

Each build also emits the updater bundle and its `.sig`: the AppImage itself,
`Namecada.app.tar.gz` on macOS, and the NSIS installer on Windows. The tag is
checked against `version` in `tauri.conf.json`, and a `publish` job merges the
signatures into one `latest.json` (the universal macOS archive serves both
`darwin-aarch64` and `darwin-x86_64`) and attaches it to the release.

The release also carries `SHA256SUMS` and a build-provenance attestation
(`gh attestation verify <file> --repo pxmr/namecada`). Every workflow action is
pinned to a commit SHA with its version in a comment.

`createUpdaterArtifacts` is passed by the workflow, not stored in
`tauri.conf.json`, so a local `npm run tauri:build` stays key-free.

### Dry run

The macOS and Windows legs cannot be exercised locally, so validate them
before the first desktop tag:

1. The updater secret `TAURI_SIGNING_PRIVATE_KEY` is already configured; add
   the Apple secrets if you have them.
2. Run **Desktop** from the Actions tab on `main` (`workflow_dispatch`).
3. Expect all three build jobs to pass and `publish` to be skipped - it only
   runs on tags.
4. Download the three `desktop-*` artifacts and check each carries the bundle
   and its signature (`.AppImage.sig`, `.app.tar.gz.sig`, `-setup.exe.sig`).
5. Run the AppImage locally: it is unsigned, but it should start.
6. Only then bump `version` and push the tag.

The full matrix passed on `main` before the first desktop tag (`v0.9.2`):
Linux and Windows built, macOS built ad-hoc signed with its updater archive,
and `publish` was skipped as expected.

### Updater key

The updater verifies downloads with its own minisign key, independent of OS
code signing:

```sh
npx tauri signer generate -w ~/.config/namecada/updater.key
```

The public half is committed in `plugins.updater.pubkey` in
`apps/desktop/src-tauri/tauri.conf.json`, so the repository states which key it
trusts and a review catches a silent rotation. The private half is configured
as the `TAURI_SIGNING_PRIVATE_KEY` secret, plus
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` if it has a password. The private key must
never be committed; losing it means installed apps can never update again. A tag
pushed before the secret exists fails the build on purpose.

The app checks `releases/latest/download/latest.json`, so every release must
carry that file; the desktop workflow provides it.

### OS signing

macOS: notarization needs the Apple Developer Program ($99/year) and a
Developer ID Application certificate (direct distribution, not the Mac App
Store). Set `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`,
`APPLE_SIGNING_IDENTITY`, `APPLE_TEAM_ID` and either `APPLE_ID` plus an
app-specific `APPLE_PASSWORD`, or the App Store Connect API variables
(`APPLE_API_ISSUER`, `APPLE_API_KEY`, `APPLE_API_KEY_PATH`); Tauri signs and
notarizes the app. Without a certificate the workflow still ad-hoc signs
(`APPLE_SIGNING_IDENTITY=-`), which keeps Apple Silicon from calling the
download damaged, but Gatekeeper still asks the user to bypass the unidentified
developer. Notarization is the real fix.

Windows: the NSIS installer is unsigned; SmartScreen warns about an unknown
publisher until a code-signing certificate is configured. SignPath Foundation
is free for accepted open-source projects; Azure Artifact Signing (formerly
Trusted Signing) is the paid route (~$9.99/month, with organization and
individual geographic limits); OV certificates cost roughly $150-300/year.
Since 2024, EV certificates no longer bypass SmartScreen immediately and build
reputation like OV. Linux needs no OS signing for a direct AppImage download
(optional GPG signing exists); every platform still needs the updater key.

#### SignPath Foundation application

SignPath Foundation signs open-source Windows builds for free once a project
is accepted. Facts to include in the application:

- Repository: `https://github.com/pxmr/namecada` (public)
- License: `MIT OR Apache-2.0`
- Build: GitHub Actions `desktop.yml`, `windows-x86_64` job; `npm ci`,
  `npm run app:build`, `npx tauri build --bundles nsis`
- Artifact: `apps/desktop/src-tauri/target/release/bundle/nsis/*-setup.exe`
- Distribution: GitHub Releases, stable alias
  `namecada-windows-x86_64-setup.exe`

After acceptance, point the SignPath project at this repository's GitHub
Actions workflow, add the signing step to the Windows job before staging (pin
the SignPath action to a commit SHA like every other workflow action), and
store its API token and IDs as repository secrets. Sign the installer before
`SHA256SUMS` and the build-provenance attestation are generated, so both cover
the signed bytes.

The updater on Linux only replaces an AppImage, which is why the release ships
no `.deb`: a package-manager install would not update itself.

## Repository metadata (Fastlane)

F-Droid and IzzyOnDroid both read `fastlane/metadata/android/en-US/` from the
repository, so the listing lives next to the code:

- `short_description.txt` - at most 80 characters
- `full_description.txt`
- `images/icon.png` - 512×512
- `images/phoneScreenshots/` - at least two portrait screenshots

Screenshots must show the app on a phone. Grab them from the device rather than
reusing the desktop captures in `docs/`:

```sh
adb exec-out screencap -p > fastlane/metadata/android/en-US/images/phoneScreenshots/1-home.png
```

## IzzyOnDroid

File an inclusion request in [their tracker](https://codeberg.org/IzzyOnDroid/repodata/issues)
with the repository URL, the license (MIT OR Apache-2.0), the category
(Internet), and the release that carries the APK. They test the APK on a device,
scan it, and check the Fastlane metadata.

Two of their rules matter here:

- the APK must be signed with the release key, not a debug key, and must not be
  `debuggable` or `testOnly` (the release build type already clears both);
- they reject apps whose code was generated by AI assistants. That is a policy
  judgement about this project's history, not a technical failing; decide
  before filing whether it applies and disclose it rather than have it found.

## F-Droid

F-Droid builds from source on its own server and signs with its own key, so its
APK cannot replace an Obtainium one - switching means uninstalling.

The build recipe lives in `fdroiddata` as
`metadata/com.namecada.app.yml`. A starting point, based on other Tauri apps in
the repository:

```yaml
Categories:
  - Internet
# F-Droid wants one SPDX identifier; the code is dual MIT OR Apache-2.0, so the
# recipe names the permissive half a recipient would pick anyway.
License: MIT
SourceCode: https://github.com/pxmr/namecada
IssueTracker: https://github.com/pxmr/namecada/issues
RepoType: git
Repo: https://github.com/pxmr/namecada

Builds:
  - versionName: 0.1.0
    versionCode: 1000
    commit: v0.1.0
    timeout: 14400
    sudo:
      - apt-get update
      - curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
      - apt-get install -y nodejs
    srclibs:
      - rustup@1.27.1
    prebuild:
      - $$rustup$$/rustup-init.sh -y --default-toolchain stable
      - . "$HOME/.cargo/env"
      - rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
      - cargo install cargo-ndk tauri-cli --locked
      - npm ci
      - npm run app:build
      - export ANDROID_HOME=$$SDK$$ NDK_HOME=$$NDK$$
      - (cd apps/desktop && npx tauri android init --ci)
      - (cd apps/desktop && npx tauri icon src-tauri/icons/app-icon-manifest.json)
    build:
      - export ANDROID_HOME=$$SDK$$ NDK_HOME=$$NDK$$
      - npm run app:build
      - (cd apps/desktop && npx tauri android build --apk)
    output: apps/desktop/src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release-unsigned.apk
    ndk: 27.0.12077973
```

Points that need checking against `fdroiddata` before filing:

- **NDK pin.** The template generates `compileSdk`/`targetSdk` 37 and wants the
  NDK the toolchain names (`30.0.16248370` in `docs/android.md`); the recipe can
  only use an NDK the build server publishes, so the generated project may need
  to be pinned down to that version.
- **JDK.** AGP 9.3 needs a full JDK with `javac`; confirm the server's version.
- **Anti-feature.** F-Droid will want `AntiFeatures: NonFreeNet`, because the
  app queries third-party services.
- **Reproducible builds** are optional but recommended, and expensive for Rust
  targets: they need a fixed `CARGO_HOME`, `CARGO_TARGET_DIR`, matching
  `--remap-path-prefix` and identical toolchains.

Until that lands, `fdroiddata` review is a conversation, not a checklist.

## Portable hosting and release feeds

The default build still follows GitHub releases, but the runtime URLs can be
overridden without editing code, so releases and the site can move to any host
or registry:

- `VITE_REPO_URL`: public source-repository URL baked into site links (default
  `https://github.com/pxmr/namecada`).
- `RELEASE_MANIFEST_URL`: build-time URL of a static release manifest. When
  set, the site uses it instead of querying GitHub; the manifest is JSON:

  ```json
  {
    "version": "0.9.1",
    "page": "https://namecada.com/download",
    "assets": {
      "universal": "https://namecada.com/releases/0.9.1/namecada-0.9.1-universal.apk",
      "arm64": "https://namecada.com/releases/0.9.1/namecada-0.9.1-arm64-v8a.apk",
      "linux": "https://namecada.com/releases/0.9.1/namecada-0.9.1-linux-x86_64.AppImage",
      "macos": "https://namecada.com/releases/0.9.1/namecada-0.9.1-macos-universal.dmg",
      "windows": "https://namecada.com/releases/0.9.1/namecada-0.9.1-windows-x86_64-setup.exe",
      "sums": "https://namecada.com/releases/0.9.1/SHA256SUMS"
    }
  }
  ```

  Missing asset keys render as unavailable. `apps/site/Dockerfile` accepts
  `VITE_REPO_URL` and `RELEASE_MANIFEST_URL` as build args.
- `VITE_APP_URL`: site build-time app origin (for example
  `https://app.namecada.com`). When set, the `/check` app banner links to the
  app with `?q=<name>`; unset keeps the `/download` link. `apps/site/Dockerfile`
  accepts it as a build arg.
- `NAMECADA_SITE_IMAGE`: Docker Compose image override for
  `apps/site/compose.yaml`; point it at a self-hosted registry or locally built
  image instead of GHCR.
- Desktop updates read `plugins.updater.endpoints` from
  `apps/desktop/src-tauri/tauri.conf.json`; builds for another release host can
  override it with Tauri's `--config` flag (or edit the endpoint in the
  release config).

Validation is also host-agnostic: `npm run site:verify` runs the site typecheck,
build and SEO guards locally or in any CI, and `npm run verify` covers the web
app, extension, extension typecheck and Rust workspace.
