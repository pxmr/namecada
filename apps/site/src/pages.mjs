// One function per page. Each returns a full document description: the head
// meta plus the `main` markup; the layout adds the chrome.

import { REPO } from './data.mjs';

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
		There is no browser checker yet. A page cannot read every source's answer, so the web
		build will check a smaller set and say which rows it cannot reach. That work is tracked
		in <a href="${REPO}/blob/main/docs/surfaces.md">docs/surfaces.md</a>.
	</p>

	<h2>Browser extension</h2>
	<p>
		Planned for desktop Chrome and Firefox. An extension can read the responses a page is
		not allowed to see, so it would cover the sources a browser-only checker has to skip —
		the wildcard hosts and the sites that only answer a real browser.
	</p>
	<p class="note">
		Nothing to install yet. When it ships it will ask for broad host permissions, which is
		what makes those reads possible; the app needs no such permission.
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

	<h2>The app</h2>
	<p>
		Every check leaves your device for the source itself. There is no Namecada server in
		between. Recent names and verdicts stay in local storage, and deleting the app deletes
		them.
	</p>
	<p>
		The desktop app asks GitHub for a new release when it starts. That request carries no
		name, verdict or history. The Android app does not check for updates itself; Obtainium
		reads the release page.
	</p>

	<h2>This site</h2>
	<p>
		This page is static. It sets no cookies, loads no analytics and makes no third-party
		requests. The host keeps ordinary access logs; there is no product telemetry.
	</p>

	<h2>Downloads</h2>
	<p>
		Releases are served by GitHub, so downloading one follows GitHub's own privacy policy.
		The download URLs are resolved when this site is built; the page itself makes no request
		to GitHub until you click a link. The source is public at
		<a href="${REPO}">${REPO.replace('https://', '')}</a>.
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
		<a class="button secondary" href="/download/">Download</a>
	</div>
</main>`
	};
}
