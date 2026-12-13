// One function per page. Each returns a full document description: `head`
// meta plus the `main` markup; the layout adds the chrome.

import { charsLabel, lengthLabel, statusLabel, template } from './data.mjs';
import { esc } from './layout.mjs';

const REPO = 'https://github.com/pxmr/namecada';
const RELEASES = `${REPO}/releases`;
const LATEST = `${RELEASES}/latest`;

function badge(status) {
	return `<span class="badge ${status}">${statusLabel(status)}</span>`;
}

export function home(data) {
	return {
		section: 'home',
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
		<a class="button" href="${LATEST}">Download for Android</a>
		<a class="button secondary" href="/sources/">Browse the sources</a>
	</div>

	<p class="note">
		Signed APK: <code>arm64-v8a</code> is the small one, <code>universal</code> runs on any
		device.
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
			<strong>Every source documented.</strong> The request and the rule behind each verdict
			are in the repository, and each one has a page here.
		</li>
		<li>
			<strong>Honest about the rest.</strong> ${data.total - data.checked} sources are not
			checked yet (${data.missing} have no keyless signal, ${data.keyed} need a key). They
			are listed, with the reason, instead of being hidden.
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

export function sources(data) {
	const rows = data.rows
		.map((source) => {
			const search = `${source.platformName} ${source.id} ${template(source)}`.toLowerCase();
			const note =
				source.status === 'checked'
					? ''
					: `<span class="row-note">${esc(source.note ?? 'No keyless signal yet.')}</span>`;
			return `<tr data-source data-status="${source.status}" data-search="${esc(search)}">
	<td>
		<a href="/sources/${encodeURIComponent(source.id)}/">${esc(source.platformName)}</a>
		<span class="row-id">${esc(source.id)}</span>
		${note}
	</td>
	<td class="format"><code>${esc(template(source))}</code></td>
	<td>${badge(source.status)}</td>
</tr>`;
		})
		.join('\n');

	return {
		section: 'sources',
		path: '/sources/',
		title: 'Every source | Namecada',
		description: `The ${data.total} sources Namecada knows: the name format, whether the app answers it, and why the rest are not checked.`,
		main: `<main class="wide">
	<h1>Sources</h1>
	<p class="lede">
		${data.total} sources. ${data.checked} are checked by the app; ${data.total - data.checked}
		are not (${data.missing} have no keyless signal, ${data.keyed} need a key) and are listed
		with the reason.
	</p>

	<div class="filters">
		<label class="sr-only" for="filter">Filter sources</label>
		<input id="filter" type="search" placeholder="Filter by name…" data-filter autocomplete="off" />
		<label class="sr-only" for="status">Status</label>
		<select id="status" data-status>
			<option value="all">All statuses</option>
			<option value="checked">Checked</option>
			<option value="keyed">Needs a key</option>
			<option value="missing">Not checked</option>
		</select>
		<p class="count" data-count aria-live="polite">${data.total} sources</p>
	</div>

	<div class="table-wrap">
		<table>
			<thead>
				<tr><th scope="col">Source</th><th scope="col" class="format">Format</th><th scope="col">Status</th></tr>
			</thead>
			<tbody>
${rows}
			</tbody>
		</table>
	</div>
</main>`
	};
}

export function source(data, id) {
	const row = data.rows.find((item) => item.id === id);
	if (!row) return null;

	const note = row.note ? `<p class="source-note">${esc(row.note)}</p>` : '';
	const paid = row.paid ? 'Yes' : 'No';

	return {
		section: 'sources',
		path: `/sources/${encodeURIComponent(row.id)}/`,
		title: `${row.platformName} | Namecada`,
		description: `${row.platformName}: how Namecada checks a name here, the name format, and whether the app can answer it.`,
		main: `<main>
	<p class="crumbs"><a href="/sources/">Sources</a> / ${esc(row.platformName)}</p>
	<h1>${esc(row.platformName)}</h1>
	<div class="source-status">${badge(row.status)}${note}</div>

	<dl class="source-meta">
		<dt>Name format</dt>
		<dd><code>${esc(template(row))}</code></dd>
		<dt>Length</dt>
		<dd>${lengthLabel(row)}</dd>
		<dt>Characters</dt>
		<dd>${charsLabel(row.chars)}</dd>
		<dt>Case</dt>
		<dd>${row.caseSensitive ? 'Case-sensitive' : 'Case-insensitive'}</dd>
		<dt>Paid</dt>
		<dd>${paid}</dd>
		<dt>Example</dt>
		<dd><a href="${esc(row.url)}" rel="nofollow noreferrer">${esc(row.url)}</a></dd>
	</dl>

	<p class="note">
		${
			row.checked
				? 'The app checks this source directly. Its request and verdict rule are documented in the repository.'
				: 'The app does not check this source yet. The reason is above; it stays listed so the gap is visible.'
		}
	</p>

	<div class="actions">
		<a class="button" href="${LATEST}">Download the app</a>
		<a class="button secondary" href="/sources/">All sources</a>
	</div>
</main>`
	};
}

export function download(data) {
	return {
		section: 'download',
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
		Signed APKs are attached to every release.
		<a href="${LATEST}">Download the latest</a> and pick one:
	</p>
	<ul class="downloads">
		<li><code>namecada-&lt;version&gt;-arm64-v8a.apk</code> — phones, the small one.</li>
		<li><code>namecada-&lt;version&gt;-universal.apk</code> — runs on any device.</li>
	</ul>
	<p class="note">
		Updates come from the repository: add <a href="${REPO}">pxmr/namecada</a> in
		<a href="https://github.com/ImranR98/Obtainium">Obtainium</a> and every new tag installs
		itself. Each asset ships with a <code>.sha256</code> file.
	</p>

	<h2>Desktop</h2>
	<p>
		The desktop shell runs the same registry as the app. There is no installer yet, so
		build it from source:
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
</main>`
	};
}

export function how(data) {
	return {
		section: 'how',
		path: '/how/',
		title: 'How it works | Namecada',
		description:
			'What a verdict means, why some sources are not checked, and why one name can answer differently on two machines.',
		main: `<main class="prose">
	<h1>How it works</h1>
	<p class="lede">
		One input, one pass, one verdict per source. The interesting part is what each verdict
		means and what it does not.
	</p>

	<h2>Verdicts</h2>
	<dl class="source-meta">
		<dt>Available</dt>
		<dd>The source answered that the name is free.</dd>
		<dt>Taken</dt>
		<dd>The source answered that the name exists. For a handle row that means the name is in
			use; it does not say the account is active.</dd>
		<dt>Unknown</dt>
		<dd>The source answered something that cannot be read as either. It is never cached, so a
			transient failure heals on the next pass.</dd>
		<dt>Invalid</dt>
		<dd>The name cannot exist on that source (too short, wrong characters, wrong shape). The
			input is taken as-is; no other name is checked instead.</dd>
	</dl>

	<h2>Domains are registry state</h2>
	<p>
		A domain row reports what the registry says, not whether you can register the name. A
		taken domain may be for sale; a free one may be premium. Re-check at the registrar before
		committing to anything.
	</p>

	<h2>${data.total - data.checked} sources are not checked</h2>
	<p>
		A source is listed even when there is no keyless way to ask it: a bot wall, an
		always-200 shell, a keyed API, or no unique claimable label. The
		<a href="/sources/">source list</a> shows the reason beside each one. Hidden gaps are worse
		than visible ones.
	</p>

	<h2>Two machines can disagree</h2>
	<p>
		The verdict comes from the network the request left from. A different IP, user agent or
		TLS fingerprint can pass or fail a bot wall differently, which is why the app records the
		moment and does not present a cached verdict as a promise.
	</p>

	<h2>Why the browser is smaller</h2>
	<p>
		A page cannot read a cross-origin response without CORS headers and cannot resolve DNS.
		The app can do both. The plan is to check what a page can reach, mark the rest as
		unavailable there, and add the rest per surface. See
		<a href="${REPO}/blob/main/docs/surfaces.md">docs/surfaces.md</a>.
	</p>
</main>`
	};
}

export function privacy() {
	return {
		section: 'privacy',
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

	<h2>This site</h2>
	<p>
		This page is static. It sets no cookies, loads no analytics and makes no third-party
		requests. The host keeps ordinary access logs; there is no product telemetry.
	</p>

	<h2>Downloads</h2>
	<p>
		Releases are served by GitHub, so downloading one follows GitHub's own privacy policy.
		The source is public at <a href="${REPO}">${REPO.replace('https://', '')}</a>.
	</p>
</main>`
	};
}

export function notFound() {
	return {
		section: 'none',
		path: '/404.html',
		title: 'Not found | Namecada',
		description: 'That page does not exist.',
		main: `<main>
	<h1>Not found</h1>
	<p class="lede">That page does not exist. The source list is the place to start.</p>
	<div class="actions">
		<a class="button" href="/sources/">Browse the sources</a>
		<a class="button secondary" href="/">Home</a>
	</div>
</main>`
	};
}
