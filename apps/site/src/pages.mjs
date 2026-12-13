// One function per page. Each returns a full document description: the head
// meta plus the `main` markup; the layout adds the chrome.

import { readFileSync } from 'node:fs';

import { REPO } from './data.mjs';
import { LEGAL } from './legal.mjs';
import { esc } from './layout.mjs';

export function home(data) {
	return {
		path: '/',
		title: 'Namecada | Check a name across the open web',
		description:
			'Check one name across domains, package registries and handles. Every source, its request and the rule behind its verdict are documented.',
		main: `<main>
	<h1>Check a name across the open web.</h1>
	<p class="lede">
		Domains, package registries and handles, checked in one pass by a single engine
		that runs on your device. ${data.total} sources are documented; the app answers
		${data.checked} of them.
	</p>

	<div class="actions">
		<a class="button" href="${data.release.universal}">Download for Android</a>
		<a class="button secondary" href="/download/">All downloads</a>
	</div>

	<p class="note">
		Signed APK: <a href="${data.release.universal}">universal</a> runs on any device;
		<a href="${data.release.arm64}">arm64</a> is the small one for almost every phone made
		since 2017.
	</p>
	<p class="note">
		Updates come from the repository itself: add it once in
		<a href="https://github.com/ImranR98/Obtainium">Obtainium</a> and every new tag installs
		itself.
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
			<strong>Open source.</strong> MIT OR Apache-2.0. Every source, its request and the rule
			behind its verdict are in the repository.
		</li>
		<li>
			<strong>Honest about the rest.</strong> ${data.total - data.checked} sources are not
			checked yet (${data.missing} have no keyless signal, ${data.keyed} need a key). They are
			named as gaps instead of being hidden.
		</li>
	</ul>

	<p class="note">
		A verdict is a snapshot, not a promise: availability does not mean you can register
		the name, and a domain row reports registry state. Re-check at the source before
		committing to anything.
	</p>
</main>`
	};
}

export function download(data) {
	return {
		path: '/download/',
		title: 'Download | Namecada',
		description:
			'Namecada for Android and desktop: one engine, every check on your device. No account and no server in between.',
		main: `<main>
	<h1>Download</h1>
	<p class="lede">
		The checker is the app: ${data.checked} sources, each verdict produced on your
		device. No account, and no server between you and the source.
	</p>

	<h2>Android</h2>
	<p>
		Signed APKs, direct from the latest release${data.release.version ? ` (v${data.release.version})` : ''}:
	</p>
	<ul class="downloads">
		<li><a href="${data.release.universal}">Universal APK</a> — runs on any device, about 24 MB.</li>
		<li><a href="${data.release.arm64}">arm64 APK</a> — phones since 2017, about 7 MB.</li>
	</ul>
	<p class="note">
		Every asset ships with a <code>.sha256</code> file; the
		<a href="${data.release.page}">release page</a> lists them all. Updates come from the
		repository: add <a href="${REPO}">pxmr/namecada</a> in
		<a href="https://github.com/ImranR98/Obtainium">Obtainium</a> and every new tag installs
		itself.
	</p>

	<h2>Desktop</h2>
	<p>
		Desktop builds ship with each release: an <code>.AppImage</code> for Linux, a universal
		<code>.dmg</code> for macOS and a <code>.exe</code> for Windows, all running the same
		registry as the app.
	</p>
	<p class="note">
		If the latest release predates the desktop pipeline,
		<a href="${data.release.page}">check the release</a> or build from source below.
	</p>
	<pre><code>npm install
npm run tauri:build</code></pre>
	<p class="note">
		Tauri needs the WebKitGTK development headers on Linux; the repository's CI lists the
		package names.
	</p>

	<h2>Browser</h2>
	<p>
		There is no browser checker: a page can read about 110 of the 520 sources, and the rest
		are wildcard hosts and bot-walled pages that only a local checker can reach. An
		extension prototype covers the status-only sources with the browser's own permissions,
		but it is not published. The app is the only complete checker.
	</p>
	<p class="note">
		The measurement and the reasoning are in
		<a href="${REPO}/blob/main/docs/surfaces.md">docs/surfaces.md</a>.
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
		This site is static. It sets no cookies, loads no analytics, no advertising and no
		third-party fonts or scripts. The fonts are served from this host.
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

	<h2>Content and license</h2>
	<p>
		Namecada is free software, licensed under MIT or Apache-2.0, at your option. The full
		texts are on the <a href="/license/">license page</a>; the source is at
		<a href="${REPO}">${REPO.replace('https://', '')}</a>.
	</p>
	<p>
		The site's text and design are © 2026 ${esc(LEGAL.copyright)}. The names, logos and
		marks of the checked sources belong to their owners; a verdict is not an endorsement
		or a statement about a company.
	</p>

	<h2>Personal data and cookies</h2>
	<p>
		No account, no cookies, no analytics. The <a href="/privacy/">privacy notice</a>
		describes the host's access logs and your rights.
	</p>
</main>`
	};
}

export function license() {
	return {
		path: '/license/',
		title: 'License | Namecada',
		description: 'Namecada is free software under MIT or Apache-2.0, at your option.',
		main: `<main class="prose">
	<h1>License</h1>
	<p class="lede">
		Namecada is free software. You may use it under the MIT license or the Apache License
		2.0, at your option. The release binaries carry the same terms; if a copy is missing,
		ask.
	</p>

	<h2>MIT</h2>
	<pre>${esc(readLicense('LICENSE-MIT'))}</pre>

	<h2>Apache License 2.0</h2>
	<pre>${esc(readLicense('LICENSE-APACHE'))}</pre>
</main>`
	};
}

// readLicense keeps the page in step with the repository's license files.
function readLicense(name) {
	try {
		return readFileSync(new URL(`../../../${name}`, import.meta.url), 'utf8').trim();
	} catch {
		return `See ${REPO}/blob/main/${name}.`;
	}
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
		<a class="button secondary" href="/download/">Download</a>
	</div>
</main>`
	};
}
