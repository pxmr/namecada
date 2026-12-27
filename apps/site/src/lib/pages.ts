// One function per existing page. Each returns a full document description:
// head metadata, schema and the `main` markup; the layout adds the chrome.

import { ICONS } from './icons';
import { LEGAL } from './legal';
import { esc } from './layout';
import { REPO, UPDATED, CONTENT_UPDATED, EXTENSION_ZIP, FIREFOX_EXTENSION_ZIP } from './constants';
import { organization, website, webPage, graph } from './schema';
import type { CategoryId, ListLink, SiteData, SitePage } from './types';
import type { Breadcrumb } from './types';

function downloadItem(icon: string, name: string, detail: string, actions: string): string {
	return `<li class="download-item">
			<svg class="download-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${(ICONS as Record<string, string>)[icon]}" /></svg>
			<div class="download-info">
				<span class="download-name">${name}</span>
				${detail ? `<span>${detail}</span>` : ''}
			</div>
			<div class="download-actions">${actions}</div>
		</li>`;
}

function downloadButton(
	url: string,
	label: string,
	present: boolean,
	secondary = false,
	event = ''
): string {
	const cls = `button${secondary ? ' secondary' : ''}`;
	const data = event ? ` data-umami-event="${event}"` : '';
	return present
		? `<a class="${cls}" href="${url}"${data}>${label}</a>`
		: `<span class="${cls} coming-soon" aria-disabled="true">${label} (coming soon)</span>`;
}

export function download(data: SiteData): SitePage {
	const r = data.release;
	const present = r.present;
	const actions = (links: string[]) =>
		`<div class="download-actions">${links.filter(Boolean).join('')}</div>`;

	const apkLinks = [
		downloadButton(r.universal, 'Universal APK', present.universal, false, 'download-android')
	];

	return {
		path: '/download',
		title: 'Download Namecada for Android, Linux, macOS and Windows',
		description:
			'Get Namecada for Android, Linux, macOS or Windows and check one name across domains, usernames, packages and Web3 names on your device.',
		schema: graph(
			organization(),
			website(),
			webPage({
				path: '/download',
				title: 'Download Namecada for Android, Linux, macOS and Windows',
				description:
					'Get Namecada for Android, Linux, macOS or Windows and check one name across domains, usernames, packages and Web3 names on your device.',
				updated: UPDATED
			})
		),
		main: `<main id="main-content" class="download">
	<h1>Download Namecada</h1>
	<p>Get the same on-device name availability checker on your platform. No account, no tracking, no Namecada server between you and the source.</p>

	<section class="downloads-group">
		<h2>Mobile</h2>
		<ul class="downloads-list">
			${downloadItem(
				'android',
				'Android',
				'APK releases via GitHub; universal and arm64 builds plus checksums.',
				actions(apkLinks)
			)}
			${downloadItem(
				'apple',
				'iOS',
				'Native iPhone app; coming soon to the App Store.',
				actions([downloadButton('', 'Download', false, false)])
			)}
		</ul>
	</section>

	<section class="downloads-group">
		<h2>Desktop</h2>
		<ul class="downloads-list">
			${downloadItem(
				'linux',
				'Linux',
				'AppImage for 64-bit x86.',
				actions([
					downloadButton(r.linux, 'Download AppImage', present.linux, false, 'download-linux')
				])
			)}
			${downloadItem(
				'windows',
				'Windows',
				'Per-user installer for 64-bit Windows.',
				actions([
					downloadButton(
						r.windows,
						'Download installer',
						present.windows,
						false,
						'download-windows'
					)
				])
			)}
			${downloadItem(
				'apple',
				'macOS',
				'Universal disk image for Apple Silicon and Intel; ad-hoc signed, so Gatekeeper asks for approval.',
				actions([downloadButton(r.macos, 'Download DMG', present.macos, false, 'download-macos')])
			)}
		</ul>
	</section>

	<section class="downloads-group">
		<h2>Browser</h2>
		<ul class="downloads-list">
			${downloadItem(
				'googlechrome',
				'Chrome extension',
				'Unpacked extension; sideload from chrome://extensions.',
				actions([
					downloadButton(EXTENSION_ZIP, 'Download ZIP', true, false, 'download-chrome-extension'),
					downloadButton('', 'Add to Chrome', false, true)
				])
			)}
			${downloadItem(
				'firefox',
				'Firefox extension',
				'Temporary add-on; load from about:debugging.',
				actions([
					downloadButton(
						FIREFOX_EXTENSION_ZIP,
						'Download ZIP',
						true,
						false,
						'download-firefox-extension'
					),
					downloadButton('', 'Add to Firefox', false, true)
				])
			)}
		</ul>
	</section>

	<section class="download-section download-guidance">
		<h2>Downloads still being published</h2>
		<p>If a button says “coming soon”, that build is not published yet. Desktop installers come from the <a href="${r.page}">GitHub release page</a>; source builds and trust notes are on each platform page. The Chrome and Firefox extensions are distributed as sideload ZIPs until their store listings are ready.</p>
	</section>

	${
		present.sums
			? `<div class="download-sections">
		<section class="download-section">
			<h2>Checksums</h2>
			<p><a href="${r.sums}">SHA256SUMS</a></p>
		</section>
		<section class="download-section">
			<h2>Verify downloads</h2>
			<p>Check the checksum before running.</p>
		</section>
	</div>`
			: ''
	}

	<section class="download-section">
		<h2>What it checks</h2>
		<p>${data.checked} checked sources across domains, usernames, package registries and Web3 names (<a href="/sources">source catalogue</a>). The web checker covers ${data.web} browser-readable sources; the app runs the same Rust core on your device for all ${data.checked}.</p>
		<p>Platform pages: <a href="/android">Android</a> · <a href="/linux">Linux</a> · <a href="/macos">macOS</a> · <a href="/windows">Windows</a> · <a href="/extension">Chrome and Firefox extensions</a>. New to Namecada? Read <a href="/guides/privacy-on-device-name-checking">how checks run on your device</a>.</p>
	</section>
</main>`
	};
}

export function android(data: SiteData): SitePage {
	const r = data.release;
	const universal = r.present.universal ? r.universal : r.page;
	const arm64 = r.present.arm64 ? r.arm64 : r.page;
	return {
		path: '/android',
		title: 'Namecada for Android: name availability checker',
		description:
			'Check domains, usernames, package names and Web3 names on Android. 520 sources checked on your phone; no account and no server in between.',
		schema: graph(
			organization(),
			website(),
			webPage({
				path: '/android',
				title: 'Namecada for Android: name availability checker',
				description:
					'Check domains, usernames, package names and Web3 names on Android. 520 sources checked on your phone; no account and no server in between.',
				updated: UPDATED
			})
		),
		main: `<main id="main-content">
	<h1>Namecada for Android</h1>
	<p>${data.checked} sources, checked on the phone. No account, and no server between you and the source.</p>

	<div class="actions">
		<a class="button" href="${universal}" data-umami-event="download-android">Download universal APK</a>
		<a class="button secondary" href="${arm64}" data-umami-event="download-android">arm64 APK</a>
		<a class="button secondary" href="/download">All downloads</a>
	</div>
	<p>
		Signed APK${data.release.version ? ` (v${data.release.version})` : ''}: universal runs on
		any device (about 24 MB); arm64 is the smaller build (about 7 MB). Every asset ships
		with a <code>.sha256</code> file; the
		<a href="${data.release.page}">release page</a> lists them all.
	</p>

	<h2>What it checks</h2>
	<p>
		The same ${data.checked} sources as the desktop app: ${data.byCategory.map((c) => c.checked + ' ' + c.label.toLowerCase()).join(', ')}. ${data.total - data.checked} listed sources are not checked (${data.missing} without a keyless signal, ${data.keyed} keyed); <a href="/about">what a verdict means</a>.
	</p>
	<p>Use the <a href="/domain-name-checker">domain checker</a>, <a href="/username-checker">username checker</a>, <a href="/package-name-checker">package name checker</a> and <a href="/web3-name-checker">Web3 checker</a> to explore supported sources.</p>

	<h2>Updates</h2>
	<p>The app does not update itself. Each new tag has to be installed over the current build; the release notes say which ABI is which.</p>

	<h2>Requirements</h2>
	<p>Android 7.0 (API 24) or newer. There is no iOS build yet.</p>
</main>`
	};
}

const DESKTOP = {
	linux: {
		title: 'Namecada for Linux: name availability checker',
		description:
			'Install Namecada on Linux as an AppImage and check one name across 520 sources on your machine. No account, no server, no tracking.',
		file: 'the AppImage (<code>.AppImage</code>) for 64-bit x86',
		install: 'Make it executable (<code>chmod +x namecada-*.AppImage</code>) and run it.',
		trust:
			'The AppImage is unsigned. Check its <code>.sha256</code> sidecar, or the ' +
			'release-wide <code>SHA256SUMS</code> and attestation, before running it.',
		requirements: 'A 64-bit desktop Linux; the build targets Ubuntu 22.04 and newer.'
	},
	macos: {
		title: 'Namecada for macOS: name availability checker',
		description:
			'Install Namecada on macOS as a universal app and check domains, usernames, packages and Web3 names on your Mac. No account, no tracking.',
		file: 'the universal disk image (<code>.dmg</code>)',
		install: 'Open the disk image and drag Namecada to Applications.',
		trust:
			'The app is ad-hoc signed until notarization is configured, so Gatekeeper asks ' +
			'for approval: open System Settings → Privacy &amp; Security and choose Open ' +
			'Anyway (on older macOS, right-click the app and choose Open).',
		requirements: 'macOS on Apple Silicon or Intel.'
	},
	windows: {
		title: 'Namecada for Windows: name availability checker',
		description:
			'Install Namecada on Windows with a per-user installer and check one name across 520 sources on your PC. No account, no tracking.',
		file: 'the 64-bit installer (<code>.exe</code>)',
		install:
			'Run the installer. It installs for the current user and needs no administrator ' + 'rights.',
		trust:
			'The installer is unsigned, so SmartScreen may warn: choose More info → Run ' +
			'anyway. Check the <code>.sha256</code> first.',
		requirements: 'Windows 10 or 11, 64-bit.'
	}
};

function desktopPage(data: SiteData, key: 'linux' | 'macos' | 'windows'): SitePage {
	const os = DESKTOP[key];
	const assetPresent = data.release.present?.[key] ?? false;
	const downloadUrl = data.release[key] ?? data.release.page;
	return {
		path: `/${key}`,
		title: os.title,
		description: os.description,
		schema: graph(
			organization(),
			website(),
			webPage({
				path: `/${key}`,
				title: os.title,
				description: os.description,
				updated: UPDATED
			})
		),
		main: `<main id="main-content">
	<h1>${os.title}</h1>
	<p>The same ${data.checked}-source registry as the phone, running on your machine.</p>

	<div class="actions">
		${
			assetPresent
				? `<a class="button" href="${downloadUrl}" data-umami-event="download-${key}">Download ${key === 'windows' ? 'installer' : key === 'macos' ? 'DMG' : 'AppImage'}</a>`
				: `<span class="button coming-soon" aria-disabled="true">Installer coming soon</span>`
		}
		<a class="button secondary" href="${data.release.page}">Latest release</a>
		<a class="button secondary" href="/download">All downloads</a>
	</div>
	<p>${
		assetPresent
			? 'Installers are attached to each tagged release.'
			: 'The desktop installers are being published in the coming days. If the latest release does not carry one yet, build from source below.'
	}</p>

	<h2>Install</h2>
	<p>Grab ${os.file} from the latest release. ${os.install}</p>

	<h2>Requirements</h2>
	<p>${os.requirements}</p>

	<h2>Trust</h2>
	<p>${os.trust}</p>

	<h2>Updates</h2>
	<p>The desktop app asks GitHub for a new release at startup; that request carries no name or history. It asks before installing and restarts when it is done.</p>

	<h2>Verify</h2>
	<p>Each release carries <code>SHA256SUMS</code> and a build-provenance attestation when published.</p>

	<h2>Build from source</h2>
	<pre><code>npm install
npm run tauri:build</code></pre>
	<p>Tauri needs the WebKitGTK development headers on Linux; the CI lists the package names.</p>
	<p>Explore the <a href="/domain-name-checker">domain checker</a>, <a href="/username-checker">username checker</a>, <a href="/package-name-checker">package name checker</a> and <a href="/web3-name-checker">Web3 checker</a>.</p>
</main>`
	};
}

export function linux(data: SiteData): SitePage {
	return desktopPage(data, 'linux');
}
export function macos(data: SiteData): SitePage {
	return desktopPage(data, 'macos');
}
export function windows(data: SiteData): SitePage {
	return desktopPage(data, 'windows');
}

export function extension(data: SiteData): SitePage {
	const rules = data.checked - data.status - data.rdapCount - data.dnsCount;
	const description = `The Namecada browser extension checks all ${data.checked} sources in Chrome and Firefox: status, RDAP, DNS and rule-driven providers.`;
	return {
		path: '/extension',
		title: 'Namecada browser extension for Chrome and Firefox',
		description,
		schema: graph(
			organization(),
			website(),
			webPage({
				path: '/extension',
				title: 'Namecada browser extension for Chrome and Firefox',
				description,
				updated: UPDATED
			})
		),
		main: `<main id="main-content">
	<h1>Namecada for Chrome and Firefox</h1>
	<p class="note">The Chrome and Firefox extensions are not in the browser stores yet. Install them for free by sideloading the ZIP from the latest release; store listings are planned.</p>
	<p>A Chrome and Firefox extension that checks all ${data.checked} sources (${data.status} status-only, ${data.rdapCount} RDAP domains, ${data.dnsCount} DNS namespaces and ${rules} rule-driven providers) from the browser, with no server. It sends each check to the source, using the permissions you grant it; it sends no cookies, no referrer, and nothing to Namecada.</p>

	<div class="actions">
		<a class="button" href="${EXTENSION_ZIP}" data-umami-event="download-chrome-extension">Download Chrome ZIP</a>
		<a class="button secondary" href="${FIREFOX_EXTENSION_ZIP}" data-umami-event="download-firefox-extension">Download Firefox ZIP</a>
	</div>

	<h2>What it covers</h2>
	<p>All ${data.checked} checked sources. The extension executes the generated status, RDAP and DNS tables and the shared declarative provider rules.</p>
	<p>Browse the <a href="/sources">source catalogue</a> to see which sources the browser checker can read today (${data.web} of ${data.checked}) and which need the app.</p>

	<h2>Install from the ZIP</h2>
	<p><strong>Chrome:</strong> unzip <code>namecada-extension.zip</code>, open <code>chrome://extensions</code>, enable Developer mode, choose <strong>Load unpacked</strong> and select the unzipped folder.</p>
	<p><strong>Firefox:</strong> unzip <code>namecada-firefox.zip</code>, open <code>about:debugging#/runtime/this-firefox</code>, choose <strong>Load Temporary Add-on</strong> and select <code>manifest.json</code>. Temporary add-ons last until Firefox restarts.</p>

	<h2>Permissions</h2>
	<p>The extension asks only for the status and rule-provider request hosts, the RDAP registry bases, the DoH resolver for DNS lookups, wildcard subdomains for per-name hosts, and the redirect hosts their requests use. It does not inject scripts into pages, and the manifest lists every host permission.</p>

	<h2>Why it exists</h2>
	<p>The web checker runs the readable subset; host permissions lift the CORS limit for status, RDAP and rule-driven sources and allow DoH DNS lookups. See the <a href="/research/source-coverage-2026">source coverage report</a> for the audit.</p>

	<p>Build both extensions from the repository with <code>npm run extension:build</code> (Chrome) and <code>npm run extension:build:firefox</code> (Firefox), then load <code>apps/extension/dist</code> unpacked from <code>chrome://extensions</code> or <code>apps/extension/dist-firefox</code> from <code>about:debugging#/runtime/this-firefox</code>.</p>
</main>`
	};
}

export function about(data: SiteData): SitePage {
	const count = (id: CategoryId) => data.byCategory.find((c) => c.id === id)!;
	return {
		path: '/about',
		title: 'About Namecada, verdicts and source coverage',
		description:
			'How Namecada checks 520 sources, what available, taken, unknown and invalid mean, and what the service does not check.',
		schema: graph(
			organization(),
			website(),
			webPage({
				path: '/about',
				title: 'About Namecada, verdicts and source coverage',
				description:
					'How Namecada checks 520 sources, what available, taken, unknown and invalid mean, and what the service does not check.',
				type: 'AboutPage',
				updated: CONTENT_UPDATED
			})
		),
		main: `<main id="main-content" class="prose">
	<h1>About Namecada</h1>
	<p>Namecada is an open-source name availability checker that checks one name against domains, usernames, package registries and Web3 naming systems in one pass. It reports <strong>available</strong>, <strong>taken</strong>, <strong>unknown</strong> and <strong>invalid</strong> honestly, with no account required.</p>
	<p>The app, CLI and local-first MCP server run the same Rust core on your device: no Namecada server and no tracking of checked names. The browser checker does the same for the sources a page can reach directly; the <a href="/download">downloads page</a> lists each surface and its reach.</p>

	<h2>Coverage at a glance</h2>
	<ul class="points">
		<li><strong>${data.total} listed namespaces.</strong> Metadata rows across domains, usernames/handles, package registries and Web3 systems.</li>
		<li><strong>${data.checked} checked providers.</strong> ${data.status} status-only specs plus ${data.rdapCount} RDAP TLD endpoints and custom/DNS providers.</li>
		<li><strong>${count('domains').checked} domain TLDs</strong> (${data.tlds.map((tld) => `.${esc(tld)}`).join(', ')}), <strong>${count('packages').checked} package sources</strong>, <strong>${count('handles').checked} username/handle sources</strong> and <strong>${count('web3').checked} Web3 sources</strong> are checked.</li>
		<li><strong>${data.web} sources checkable in the browser.</strong> The CORS audit found ${data.corsCounts.readable ?? 0} browser-readable providers; the app covers all ${data.checked}.</li>
		<li><strong>${data.total - data.checked} not checked:</strong> ${data.missing} have no keyless signal, ${data.keyed} need a key. They remain listed.</li>
	</ul>

	<h2>What a verdict means</h2>
	<ul class="points">
		<li><strong>Available.</strong> The source answered that the name is free (no record / free signal). It is a lead, not a reservation.</li>
		<li><strong>Taken.</strong> The source answered that the name exists or cannot be claimed. For a handle/package it does not prove the account is active; for domains it is registry state.</li>
		<li><strong>Unknown.</strong> The source answered something that cannot be read as either, or was blocked/unreachable. It is never cached, so a transient failure heals on the next pass.</li>
		<li><strong>Invalid.</strong> The name cannot exist on that source (too short, wrong characters, wrong shape). The input is taken as-is; no other spelling is checked.</li>
	</ul>

	<h2>Domains are registry state</h2>
	<p>A domain row reports what the registry says, not whether you can register the name. A taken domain may be for sale; a free one may be premium or reserved. Re-check at the registrar before committing to anything. See <a href="/guides/domain-availability-vs-registrability">domain availability vs registrability</a>.</p>

	<h2>What Namecada does not check</h2>
	<p>Namecada is not a trademark, company-registry or legal-clearance service. Company and trademark registries (for example Companies House, OpenCorporates or USPTO) are not part of the checked set. If legal rights matter to your launch, search the relevant registers and get qualified advice separately.</p>

	<h2>Not checked, or not available here</h2>
	<p>${data.total - data.checked} sources are not checked: ${data.missing} have no keyless signal, ${data.keyed} need a key. They are still named in the catalogue. A surface can also be unable to reach a source the app can, which is why the results page and the <a href="/extension">extension</a> say what they cover.</p>

	<h2>How we keep the data honest</h2>
	<p>Source coverage counts come from the frozen fixtures in the repository and the CORS audit; see the <a href="/research/source-coverage-2026">source coverage report 2026</a>, the <a href="/sources">source catalogue</a> and the <a href="/changelog">changelog</a> for dates and method. For our 2026 ChatGPT retrieval and citation audit, see <a href="/research/chatgpt-name-availability-citations-2026">ChatGPT name-availability citations 2026</a>. Corrections: email <a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>.</p>
	<p>Source rules and platform behaviour change. Individual source pages show the request/verdict rule and the last review date; unknown/ambiguous answers are reported as unknown, never guessed.</p>

	<h2>Two machines can disagree</h2>
	<p>A verdict comes from the network the request left from. A different IP, user agent or TLS fingerprint can pass or fail a bot wall differently, which is why the app records the moment and never presents a cached verdict as a promise.</p>

	<h2>Privacy</h2>
	<p>Checks leave your device directly for the source. The site uses self-hosted Umami analytics with no cookies/persistent IDs and no checked names; see the <a href="/privacy">privacy notice</a>.</p>

	<h2>License and source</h2>
	<p>MIT or Apache-2.0, at your option. The app bundles include a copy of both license texts. Source code: <a href="${REPO}">${REPO}</a>.</p>
</main>`
	};
}

export function privacy(): SitePage {
	return {
		path: '/privacy',
		title: 'Privacy and data handling | Namecada',
		description:
			'No account and no stored checked names. Checks leave your device directly; site analytics are cookieless and aggregate.',
		schema: graph(
			organization(),
			website(),
			webPage({
				path: '/privacy',
				title: 'Privacy and data handling | Namecada',
				description:
					'No account and no stored checked names. Checks leave your device directly; site analytics are cookieless and aggregate.',
				updated: UPDATED
			})
		),
		main: `<main id="main-content" class="prose">
	<h1>Privacy</h1>
	<p>No account, and no tracking of who you are or which names you check. Checks leave your device directly for the source; nothing about a name you check is sent to us.</p>
	<p>
		Controller: ${esc(LEGAL.controller)}. Contact:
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

	<h2>The extension</h2>
	<p>
		The extension sends each check to the source, from your browser, using the host
		permissions you grant it for the status, RDAP and DNS sources it checks. It sends
		nothing to Namecada, uses no cookies or referrer, and stores no history.
	</p>

	<h2>This site and cookieless analytics</h2>
	<p>
		This site is static, uses self-hosted fonts and has no advertising, social widgets or third-party trackers. We use a self-hosted Umami analytics instance on our own infrastructure to count pageviews and aggregate actions (for example button clicks) so we can see which pages are useful.
	</p>
	<p>
		Umami is configured without cookies and without persistent visitor identifiers; it does not create a profile of you or follow you across sites. The tracker reads a local “disabled” flag only if you set one to opt out, and <code>data-do-not-track</code> is honoured. Query strings and the names you check are excluded from analytics, and we do not send checked names to the analytics backend.
	</p>
	<p>
		We also use Umami’s built-in performance measurement to monitor Core Web Vitals in aggregate. It records page-load timing metrics (TTFB, FCP, LCP, CLS, INP and load duration) with no cookies, no persistent visitor identifier, no query strings and no checked names. The existing retention and privacy rules apply.
	</p>
	<p>
		A web check sends the name directly from your browser to the sources, with no cookies and
		no referrer. There is no Namecada server in between. Because analytics loads on page view, the page contacts our analytics host; it does not receive your checked name.
	</p>
	<p>
		The host, ${esc(LEGAL.hostName)}, keeps standard access logs (IP address, user agent,
		requested path and time, with query strings stripped) for security and abuse prevention.
		The legal basis is our legitimate interest in keeping the service available. Logs are kept for
		${esc(LEGAL.hostRetention)} and are not used to profile visitors or names.
	</p>

	<h2>Downloads</h2>
	<p>
		Releases are served by GitHub, so downloading one follows GitHub’s own privacy policy.
		The download URLs are resolved when this site is built; the page itself makes no request
		to GitHub until you click a link.
	</p>

	<h2>Your rights</h2>
	<p>
		You can ask for access to, rectification of, or erasure of your personal data, and you
		can object to or restrict its processing. Write to
		<a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>. You can also complain
		to the supervisory authority in your country; in ${esc(LEGAL.jurisdiction)} that is the
		CNIL.
	</p>
	<p>
		There are no analytics cookies or advertising cookies to consent to, so this site shows no consent banner. See the
		<a href="/legal">legal notice</a> for the publisher and host.
	</p>
</main>`
	};
}

export function legal(): SitePage {
	return {
		path: '/legal',
		title: 'Legal notice and publisher | Namecada',
		description:
			'Who publishes Namecada, where it is hosted, its license and how personal data is handled.',
		schema: graph(
			organization(),
			website(),
			webPage({
				path: '/legal',
				title: 'Legal notice and publisher | Namecada',
				description:
					'Who publishes Namecada, where it is hosted, its license and how personal data is handled.',
				updated: UPDATED
			})
		),
		main: `<main id="main-content" class="prose">
	<h1>Legal notice</h1>

	<h2>Publisher</h2>
	<p>
		Namecada is published by an individual developer under the provisional name "Namecada". In accordance with Article 1-1 II
		of the LCEN, the publisher’s identity and address are not published: they have been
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
		No account, no cookies, no advertising trackers. This site uses cookieless, aggregate self-hosted analytics and the host keeps standard access logs with query strings stripped. The <a href="/privacy">privacy notice</a> describes the data, logs and your rights.
	</p>

	<h2>License</h2>
	<p>Namecada source code is available under MIT OR Apache-2.0, at your option. See the <a href="${REPO}">repository</a>.</p>
</main>`
	};
}

export function notFound(): SitePage {
	return {
		path: '/404',
		noindex: true,
		title: 'Not found | Namecada',
		description: 'That page does not exist.',
		main: `<main id="main-content">
	<h1>Not found</h1>
	<p>That page does not exist.</p>
	<div class="actions">
		<a class="button" href="/">Home</a>
		<a class="button secondary" href="/sources">Sources</a>
	</div>
</main>`
	};
}
