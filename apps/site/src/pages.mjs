// One function per page. Each returns a full document description: the head
// meta plus the `main` markup; the layout adds the chrome.

import { REPO } from './data.mjs';
import { ICONS } from './icons.mjs';
import { LEGAL } from './legal.mjs';
import { esc } from './layout.mjs';

export function home(data) {
	return {
		path: '/',
		title: 'Namecada | Check a name across the open web',
		description:
			'Check one name across domains, package registries and handles. Every source, its request and the rule behind its verdict are documented.',
		main: `<main class="home">
	<h1>Check a name across the open web.</h1>
	<p class="lede">
		Domains, package registries and handles, checked in one pass by a single engine that
		runs on your device. The app answers ${data.checked} of the ${data.total} documented
		sources.
	</p>

	<form id="web-check" class="web-check">
		<label class="sr-only" for="web-name">Name to check</label>
		<input
			id="web-name"
			name="name"
			type="text"
			placeholder="your name"
			autocomplete="off"
			autocapitalize="none"
			spellcheck="false"
		/>
		<button type="submit" class="button">Check</button>
	</form>
	<p class="note" id="web-scope">
		This page checks the sources a browser can read; the app checks the rest.
	</p>

	<section id="web-report" class="web-report" hidden aria-live="polite">
		<p id="web-summary" class="web-summary"></p>
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">Source</th>
						<th scope="col">Status</th>
						<th scope="col">Detail</th>
					</tr>
				</thead>
				<tbody id="web-results"></tbody>
			</table>
		</div>
		<p id="web-note" class="note"></p>
	</section>

	<ul class="platforms" aria-label="Choose a platform">
		<li>
			<a href="/android/">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS.android}" /></svg>
				<span>Android</span>
			</a>
		</li>
		<li>
			<a href="/linux/">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS.linux}" /></svg>
				<span>Linux</span>
			</a>
		</li>
		<li>
			<a href="/macos/">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS.apple}" /></svg>
				<span>macOS</span>
			</a>
		</li>
		<li>
			<a href="/windows/">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS.windows}" /></svg>
				<span>Windows</span>
			</a>
		</li>
		<li>
			<a href="/extension/">
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS.googlechrome}" /></svg>
				<span>Chrome</span>
			</a>
		</li>
	</ul>

	<div class="actions">
		<a class="button" href="${data.release.universal}">Download for Android</a>
		<a class="button secondary" href="/download/">See all downloads</a>
	</div>
	<p class="note">
		Signed APK: <a href="${data.release.universal}">universal</a> runs on any device;
		<a href="${data.release.arm64}">arm64</a> is the small one. Updates come from
		<a href="https://github.com/ImranR98/Obtainium">Obtainium</a>.
	</p>
	<ul class="points">
		<li>
			<strong>On your device.</strong> Every check runs locally, so there is no server to log
			your searches.
		</li>
		<li>
			<strong>No account, no tracking.</strong> Recent names and verdicts stay in local storage
			on your machine.
		</li>
		<li>
			<strong>Open source.</strong> MIT OR Apache-2.0; every source, request and verdict rule
			is in the repository.
		</li>
	</ul>

	<p class="note">
		${data.total - data.checked} sources are not checked yet (${data.missing} without a
		keyless signal, ${data.keyed} keyed), and a verdict is a snapshot, not a promise.
		<a href="/about/">What a verdict means</a>.
	</p>
</main>`
	};
}

export function download(data) {
	return {
		path: '/download/',
		title: 'Downloads | Namecada',
		description: 'Every Namecada surface: Android, desktop, the browser extension and the web.',
		main: `<main>
	<h1>Downloads</h1>
	<p class="lede">
		Install the app on your platform. It is the only complete checker; the home page checks
		what a browser can read, and the extension covers the status-only sources.
	</p>

	<div class="products">
		<a class="product" href="/android/">
			<strong>Android</strong>
			<span>Android app, all ${data.checked} sources</span>
		</a>
		<a class="product" href="/linux/">
			<strong>Linux</strong>
			<span>AppImage for 64-bit x86</span>
		</a>
		<a class="product" href="/macos/">
			<strong>macOS</strong>
			<span>Universal disk image</span>
		</a>
		<a class="product" href="/windows/">
			<strong>Windows</strong>
			<span>Per-user installer</span>
		</a>
		<a class="product" href="/extension/">
			<strong>Extension</strong>
			<span>${data.status} sources in the browser, prototype</span>
		</a>
	</div>

	<p class="note">
		Android APKs: <a href="${data.release.universal}">universal</a> or
		<a href="${data.release.arm64}">arm64</a>, direct from the latest release. Desktop
		installers are attached to each release. The extension is not published yet.
		No install? <a href="/">Try the web check</a>.
	</p>
</main>`
	};
}

export function android(data) {
	return {
		path: '/android/',
		title: 'Namecada for Android',
		description:
			'Namecada for Android: every check on the phone, no account and no server in between.',
		main: `<main>
	<h1>Namecada for Android</h1>
	<p class="lede">
		${data.checked} sources, checked on the phone. No account, and no server between you
		and the source.
	</p>

	<div class="actions">
		<a class="button" href="${data.release.universal}">Download universal APK</a>
		<a class="button secondary" href="${data.release.arm64}">arm64 APK</a>
	</div>
	<p class="note">
		Signed APK${data.release.version ? ` (v${data.release.version})` : ''}: universal runs on
		any device (about 24 MB); arm64 is the smaller build (about 7 MB). Every asset ships
		with a <code>.sha256</code> file; the
		<a href="${data.release.page}">release page</a> lists them all.
	</p>

	<h2>Updates</h2>
	<p>
		The app does not update itself. Add <a href="${REPO}">pxmr/namecada</a> in
		<a href="https://github.com/ImranR98/Obtainium">Obtainium</a> and every new tag installs
		itself; the release notes say which ABI is which.
	</p>

	<h2>What it checks</h2>
	<p>
		The same ${data.checked} sources as the desktop app. ${data.total - data.checked} are
		not checked (${data.missing} without a keyless signal, ${data.keyed} keyed);
		<a href="/about/">what a verdict means</a>.
	</p>

	<h2>Requirements</h2>
	<p>Android 7.0 (API 24) or newer. There is no iOS build yet.</p>
</main>`
	};
}

const DESKTOP = {
	linux: {
		title: 'Namecada for Linux',
		description:
			'Install Namecada on Linux as an AppImage: the same on-device registry, no account.',
		file: 'the AppImage (<code>.AppImage</code>) for 64-bit x86',
		install: 'Make it executable (<code>chmod +x namecada-*.AppImage</code>) and run it.',
		trust:
			'The AppImage is unsigned. Check its <code>.sha256</code> sidecar, or the ' +
			'release-wide <code>SHA256SUMS</code> and attestation, before running it.',
		requirements: 'A 64-bit desktop Linux; the build targets Ubuntu 22.04 and newer.'
	},
	macos: {
		title: 'Namecada for macOS',
		description:
			'Install Namecada on macOS: universal app, the same on-device registry, no account.',
		file: 'the universal disk image (<code>.dmg</code>)',
		install: 'Open the disk image and drag Namecada to Applications.',
		trust:
			'The app is ad-hoc signed until notarization is configured, so Gatekeeper may ' +
			'ask: right-click the app and choose Open, or allow it in System Settings → ' +
			'Privacy &amp; Security.',
		requirements: 'macOS on Apple Silicon or Intel.'
	},
	windows: {
		title: 'Namecada for Windows',
		description:
			'Install Namecada on Windows: per-user installer, the same on-device registry, no account.',
		file: 'the 64-bit installer (<code>.exe</code>)',
		install:
			'Run the installer. It installs for the current user and needs no administrator ' + 'rights.',
		trust:
			'The installer is unsigned, so SmartScreen may warn: choose More info → Run ' +
			'anyway. Check the <code>.sha256</code> first.',
		requirements: 'Windows 10 or 11, 64-bit.'
	}
};

function desktopPage(data, key) {
	const os = DESKTOP[key];
	return {
		path: `/${key}/`,
		title: os.title,
		description: os.description,
		main: `<main>
	<h1>${os.title}</h1>
	<p class="lede">
		The same ${data.checked}-source registry as the phone, running on your machine.
	</p>

	<div class="actions">
		<a class="button" href="${data.release.page}">Latest release</a>
		<a class="button secondary" href="/download/">All downloads</a>
	</div>
	<p class="note">
		Installers are attached to each tagged release. If the latest one predates the desktop
		pipeline, build from source below.
	</p>

	<h2>Install</h2>
	<p>Grab ${os.file} from the latest release. ${os.install}</p>

	<h2>Requirements</h2>
	<p>${os.requirements}</p>

	<h2>Trust</h2>
	<p>${os.trust}</p>

	<h2>Updates</h2>
	<p>
		The desktop app asks GitHub for a new release at startup; that request carries no name
		or history. It asks before installing and restarts when it is done.
	</p>

	<h2>Verify</h2>
	<p>
		Each release carries <code>SHA256SUMS</code> and a build-provenance attestation:
		<code>gh attestation verify &lt;file&gt; --repo pxmr/namecada</code>.
	</p>

	<h2>Build from source</h2>
	<pre><code>npm install
npm run tauri:build</code></pre>
	<p class="note">
		Tauri needs the WebKitGTK development headers on Linux; the repository's CI lists the
		package names.
	</p>
</main>`
	};
}

export function linux(data) {
	return desktopPage(data, 'linux');
}

export function macos(data) {
	return desktopPage(data, 'macos');
}

export function windows(data) {
	return desktopPage(data, 'windows');
}

export function extension(data) {
	return {
		path: '/extension/',
		title: 'Extension | Namecada',
		description: 'A browser prototype that checks the status-only sources without a server.',
		main: `<main>
	<h1>Browser extension</h1>
	<p class="lede">
		A prototype that checks the ${data.status} status-only sources from the browser, with
		no server. It is not published yet.
	</p>
	<p class="note">
		Chrome first: build it with <code>npm run extension:build</code> and load
		<code>apps/extension/dist</code> unpacked from <code>chrome://extensions</code>.
	</p>

	<h2>What it covers</h2>
	<p>
		${data.status} of the ${data.checked} checked sources. The custom providers (including
		the RDAP domains) and the DNS sources need the app; this only reads the status-only
		table.
	</p>

	<h2>Permissions</h2>
	<p>
		The prototype asks for access to all sites because status requests redirect across
		hosts; a shipping build would scope that permission and justify it in the listing. It
		sends no cookies and no referrer, and nothing to Namecada.
	</p>

	<h2>Why it exists</h2>
	<p>
		The home page runs the readable subset; host permissions lift the CORS limit for every
		status source. The build and the limits are in
		<a href="${REPO}/blob/main/docs/extension.md">docs/extension.md</a>.
	</p>
</main>`
	};
}

export function web(data) {
	return {
		path: '/web/',
		title: 'Web | Namecada',
		description:
			'Why there is no browser checker: what a page can read, and what needs the app or the extension.',
		main: `<main>
	<h1>Web</h1>
	<p class="lede">
		The home page checks the sources a browser is allowed to read: the status table and the
		RDAP domain registries that send CORS headers. It is a subset of the app's
		${data.checked} sources; the rest need the app or the extension.
	</p>

	<div class="actions">
		<a class="button" href="/">Run a check</a>
		<a class="button secondary" href="/extension/">Extension</a>
	</div>

	<h2>Why a subset</h2>
	<p>
		A page cannot read a cross-origin response without CORS headers, and JavaScript cannot
		resolve DNS. The wildcard hosts and bot-walled sites are exactly the ones that stay
		out of reach; the exact count is on the home page.
	</p>
	<p class="note">
		The measurement and the reasoning are in
		<a href="${REPO}/blob/main/docs/surfaces.md">docs/surfaces.md</a>.
	</p>

	<h2>What to use instead</h2>
	<p>
		The <a href="/extension/">extension prototype</a> checks every status-only source from
		the browser; the <a href="/android/">app</a> checks everything.
	</p>

	<p class="note">
		This site is static: no account, no cookies, no analytics.
	</p>
</main>`
	};
}

export function about(data) {
	return {
		path: '/about/',
		title: 'About | Namecada',
		description:
			'What Namecada checks, what a verdict means, and why some sources are not checked.',
		main: `<main class="prose">
	<h1>About</h1>
	<p class="lede">
		Namecada checks one name against the domains, usernames and package registries that
		carry it, in one pass. The app does it on your device: no account, no server, no
		tracking.
	</p>

	<h2>What a verdict means</h2>
	<ul class="points">
		<li>
			<strong>Available.</strong> The source answered that the name is free.
		</li>
		<li>
			<strong>Taken.</strong> The source answered that the name exists. For a handle that
			means the name is in use; it does not say the account is active.
		</li>
		<li>
			<strong>Unknown.</strong> The source answered something that cannot be read as either.
			It is never cached, so a transient failure heals on the next pass.
		</li>
		<li>
			<strong>Invalid.</strong> The name cannot exist on that source (too short, wrong
			characters, wrong shape). The input is taken as-is; no other name is checked instead.
		</li>
	</ul>

	<h2>Domains are registry state</h2>
	<p>
		A domain row reports what the registry says, not whether you can register the name. A
		taken domain may be for sale; a free one may be premium. Re-check at the registrar before
		committing to anything.
	</p>

	<h2>Not checked, or not available here</h2>
	<p>
		${data.total - data.checked} sources are not checked: ${data.missing} have no keyless
		signal, ${data.keyed} need a key. They stay named instead of being hidden. A surface can
		also be unable to reach a source the app can, which is why the
		<a href="/web/">web page</a> and the <a href="/extension/">extension</a> say what they
		cover.
	</p>

	<h2>Two machines can disagree</h2>
	<p>
		A verdict comes from the network the request left from. A different IP, user agent or TLS
		fingerprint can pass or fail a bot wall differently, which is why the app records the
		moment and never presents a cached verdict as a promise.
	</p>

	<h2>Open source</h2>
	<p>
		MIT or Apache-2.0, at your option. The source, every provider rule and the release
		mechanics are at <a href="${REPO}">${REPO.replace('https://', '')}</a>.
	</p>
</main>`
	};
}

export function privacy() {
	return {
		path: '/privacy/',
		title: 'Privacy | Namecada',
		description:
			'No account, no analytics, no tracking. Checks leave your device directly for the source.',
		main: `<main class="prose">
	<h1>Privacy</h1>
	<p class="lede">No account, no analytics, no tracking. Nothing about a name you check is sent
		to us.</p>
	<p class="note">
		Controller: ${esc(LEGAL.controller)} —
		<a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>. Last updated
		${esc(LEGAL.updated)}. This notice covers this site, the app and the extension.
	</p>

	<h2>The app</h2>
	<p>
		Every check leaves your device for the source itself. There is no Namecada server in
		between. Recent names and verdicts stay in local storage, and deleting the app deletes
		them. No account, identifier or usage record is sent to us.
	</p>
	<p>
		The desktop app asks GitHub for a new release when it starts. That request carries no
		name, verdict or history. The Android app does not check for updates itself; Obtainium
		reads the release page.
	</p>

	<h2>The extension (prototype)</h2>
	<p>
		The extension sends each check to the source, from your browser, using the permissions
		you grant it. It sends nothing to Namecada and stores no history.
	</p>

	<h2>This site</h2>
	<p>
		This site is static and sets no cookies, analytics, advertising, third-party fonts or
		scripts. The fonts are served from this host. Until you run a check, the page makes no
		third-party request.
	</p>
	<p>
		A web check sends the name directly from your browser to the sources, with no cookies and
		no referrer. There is no Namecada server in between.
	</p>
	<p>
		The host, ${esc(LEGAL.hostName)}, keeps standard access logs (IP address, user agent,
		requested path and time) for security and abuse prevention. The legal basis is our
		legitimate interest in keeping the service available. Logs are kept for
		${esc(LEGAL.hostRetention)} and are not used to profile visitors or names.
	</p>

	<h2>Downloads</h2>
	<p>
		Releases are served by GitHub, so downloading one follows GitHub's own privacy policy.
		The download URLs are resolved when this site is built; the page itself makes no request
		to GitHub until you click a link. The source is public at
		<a href="${REPO}">${REPO.replace('https://', '')}</a>.
	</p>

	<h2>Your rights</h2>
	<p>
		You can ask for access to, rectification of, or erasure of your personal data, and you
		can object to or restrict its processing. Write to
		<a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>. You can also complain
		to the supervisory authority in your country; in ${esc(LEGAL.jurisdiction)} that is the
		CNIL.
	</p>
	<p class="note">
		There are no cookies to consent to, so this site shows no banner. See the
		<a href="/legal/">legal notice</a> for the publisher and host.
	</p>
</main>`
	};
}

export function legal() {
	return {
		path: '/legal/',
		title: 'Legal notice | Namecada',
		description: 'Who publishes Namecada, who hosts it, and under which license.',
		main: `<main class="prose">
	<h1>Legal notice</h1>

	<h2>Publisher</h2>
	<p>
		Namecada is published by an individual developer. In accordance with Article 1-1 II
		of the LCEN, the publisher's identity and address are not published: they have been
		communicated to the hosting provider and are available to the judicial authority.
	</p>
	<p>
		Contact: <a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>.
	</p>

	<h2>Host</h2>
	<p>
		${esc(LEGAL.hostName)}<br />
		${esc(LEGAL.hostAddress)}<br />
		${esc(LEGAL.hostPhone)}
	</p>

	<h2>Personal data and cookies</h2>
	<p>
		No account, no cookies, no analytics. The <a href="/privacy/">privacy notice</a>
		describes the host's access logs and your rights.
	</p>
</main>`
	};
}

export function notFound() {
	return {
		path: '/404.html',
		title: 'Not found | Namecada',
		description: 'That page does not exist.',
		main: `<main>
	<h1>Not found</h1>
	<p class="lede">That page does not exist.</p>
	<div class="actions">
		<a class="button" href="/">Home</a>
		<a class="button secondary" href="/android/">Android</a>
	</div>
</main>`
	};
}
