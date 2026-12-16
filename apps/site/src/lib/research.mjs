import { catalogue } from './data.mjs';
import { esc } from './layout.mjs';
import { UPDATED } from './constants.mjs';
import {
	organization,
	website,
	breadcrumbs,
	collectionPage,
	webPage,
	article,
	graph
} from './schema.mjs';

export const RESEARCH_SLUGS = ['source-coverage-2026'];

function coveragePage() {
	const cat = catalogue();
	const counts = cat.corsCounts;
	const corsTotal = cat.corsRows.length;
	const categoryRows = cat.byCategory
		.map((row) => `<tr><td>${esc(row.label)}</td><td>${row.total}</td><td>${row.checked}</td></tr>`)
		.join('');
	const reachRows = [
		['Readable from a browser (CORS-open)', counts.readable ?? 0],
		['Blocked by CORS', counts.blocked ?? 0],
		['Needs browser preflight', counts.preflight ?? 0],
		['DNS / DoH resolution', counts.doh ?? 0],
		['Audit transport error', counts.error ?? 0]
	]
		.map(([label, value]) => `<tr><td>${esc(label)}</td><td>${value}</td></tr>`)
		.join('');

	const path = '/research/source-coverage-2026';
	const title = 'Source coverage report 2026 | Namecada';
	const description =
		'How Namecada covers 580 listed name namespaces, 520 checked providers, 451 status specs, 21 RDAP TLDs and browser reachability.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Research', path: '/research' },
		{ name: 'Source coverage 2026', path }
	];
	const body = `
		<section class="content-section">
			<h2>Key findings</h2>
			<ul class="points">
				<li><strong>${cat.total} listed source namespaces.</strong> Domain TLDs, package registries, usernames/handles and Web3 naming systems all use the same report format.</li>
				<li><strong>${cat.checked} checked providers.</strong> ${cat.status} status-only specs and ${cat.rdapCount} RDAP TLD endpoints cover the registry, plus custom and DNS providers.</li>
				<li><strong>${cat.keyed} keyed sources omitted.</strong> Credential-gated sources are not queried or stored; ${cat.missing} sources have no keyless signal yet.</li>
				<li><strong>${cat.web} sources checkable in the web checker.</strong> The browser can only read sources that allow CORS; the app covers all ${cat.checked}.</li>
				<li><strong>${counts.readable ?? 0} of ${corsTotal} audited providers were browser-readable.</strong> ${counts.blocked ?? 0} were blocked by CORS, ${counts.preflight ?? 0} needed a preflight, ${counts.doh ?? 0} were DNS/DoH and ${counts.error ?? 0} had a transport error in the snapshot.</li>
			</ul>
		</section><section class="content-section">
			<h2>Coverage by category</h2>
			<table class="data-table"><thead><tr><th>Category</th><th>Listed</th><th>Checked</th></tr></thead><tbody>${categoryRows}</tbody></table>
			<p>The ${cat.rdapCount} supported TLDs are ${cat.tlds.map((tld) => `.${esc(tld)}`).join(', ')}. ${cat.rows.filter((row) => row.paid).length} sources are marked paid because registration or minting costs money; handles and package registries are generally free to claim, subject to each platform’s rules.</p>
		</section><section class="content-section">
			<h2>Browser reachability audit</h2>
			<table class="data-table"><thead><tr><th>Audit verdict</th><th>Providers</th></tr></thead><tbody>${reachRows}</tbody></table>
			<p>This is the reason Namecada has two surfaces: a zero-friction browser checker that runs the CORS-readable subset, and an app that runs the full Rust core on your device with no CORS boundary. The ledger also records the per-source request and verdict rule in the <a href="/sources">source catalogue</a>.</p>
		</section><section class="content-section">
			<h2>Method and limitations</h2>
			<p>Data comes from the repository fixtures: <code>fixtures/sources.json</code> (metadata), <code>fixtures/inventory.json</code> (checked ids), <code>fixtures/status-specs.json</code> (status-only specs and RDAP endpoints) and <code>fixtures/cors.json</code> (a live CORS audit). The snapshot was built on ${esc(UPDATED)} from the published repository data; counts change when providers are added or removed, and the CORS audit is a point-in-time observation, not a permanent guarantee.</p>
			<p>“Checked” means Namecada has a keyless provider implementation. It does not mean every provider is reachable from every network or that a source’s response semantics can never change. Registry state is not registrability; a handle/package result is not legal clearance.</p>
		</section><section class="content-section">
			<h2>Reproduce it</h2>
			<p>The raw fixtures live in the <a href="https://github.com/pxmr/namecada/tree/main/fixtures">Namecada repository</a>. Run <code>npm run inventory</code>, <code>npm run specs</code> and <code>npm run cors</code> to regenerate the tables from the current registry. Source pages show the individual rules and verdict semantics; the <a href="/about">About page</a> explains the four verdicts.</p>
		</section>`;

	return {
		path,
		title,
		description,
		h1: 'Namecada source coverage report 2026',
		intro: `<p class="lead">A reproducible snapshot of what Namecada can check: ${cat.total} listed namespaces, ${cat.checked} checked providers, ${cat.rdapCount} domain TLDs and the reality of browser CORS limits.</p>`,
		breadcrumbs: crumbs,
		body,
		ogType: 'article',
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({ path, title, description, updated: UPDATED, breadcrumb: true }),
			article({
				path,
				headline: 'Namecada source coverage report 2026',
				description,
				datePublished: UPDATED,
				dateModified: UPDATED
			})
		),
		updated: UPDATED
	};
}

export function researchPage(slug) {
	if (slug !== 'source-coverage-2026') return null;
	return coveragePage();
}

export function researchHub() {
	const cat = catalogue();
	const path = '/research';
	const title = 'Namecada research: source and name coverage data';
	const description =
		'Original, reproducible data on name sources, browser reachability, verdict rules and availability across the open web.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Research', path }
	];
	return {
		path,
		title,
		description,
		h1: 'Namecada research',
		intro:
			'<p class="lead">Evidence from the real registry: how many namespaces Namecada checks, what browsers can reach, and what the data does not claim.</p>',
		breadcrumbs: crumbs,
		body: `<section class="content-section"><h2>Reports</h2><ul class="card-grid"><li class="card"><a href="/research/source-coverage-2026"><strong>Source coverage report 2026</strong><span>${cat.total} listed namespaces, ${cat.checked} checked providers, ${cat.web} web-checkable sources and the CORS audit.</span></a></li></ul></section><section class="content-section"><h2>What we publish here</h2><p>Research pages turn Namecada's frozen fixtures and audits into dated, reproducible findings. They document method and limits openly; numbers are generated from the same data the checker uses.</p></section>`,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			collectionPage({
				path,
				title,
				description,
				items: [{ path: '/research/source-coverage-2026', name: 'Source coverage report 2026' }],
				updated: UPDATED
			})
		)
	};
}
