import { catalogue } from './data.mjs';
import { CHATGPT_AUDIT } from './chatgpt-audit.mjs';
import { esc } from './layout.mjs';
import { UPDATED, CONTENT_UPDATED } from './constants.mjs';
import {
	organization,
	website,
	breadcrumbs,
	collectionPage,
	webPage,
	article,
	graph
} from './schema.mjs';

export const RESEARCH_SLUGS = ['source-coverage-2026', 'chatgpt-name-availability-citations-2026'];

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

function chatgptAuditPage() {
	const a = CHATGPT_AUDIT;
	const path = '/research/chatgpt-name-availability-citations-2026';
	const title = 'ChatGPT name-availability citations 2026 | Namecada';
	const description = `A ${a.promptCount}-prompt ChatGPT web-search audit: ${a.retrievedReferences} retrieved URLs, ${a.citedReferences} citations, the sources that won, and what it means for name-availability pages.`;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Research', path: '/research' },
		{ name: 'ChatGPT citations 2026', path }
	];
	const promptRows = a.rows
		.map(
			(row) =>
				`<tr><td>${esc(row.id)}</td><td>${esc(row.cluster)}</td><td>${esc(row.prompt)}</td><td>${row.retrievedCount}</td><td>${row.citedCount}</td></tr>`
		)
		.join('');
	const topRetrieved = a.topRetrievedDomains
		.slice(0, 8)
		.map(([domain, count]) => `${domain} (${count})`)
		.join(', ');
	const topCited = a.topCitedDomains
		.slice(0, 12)
		.map(([domain, count]) => `${domain} (${count})`)
		.join(', ');
	const body = `
		<section class="content-section">
			<h2>Key findings</h2>
			<ul class="points">
				<li><strong>${a.promptCount} English prompts, one snapshot.</strong> Captured on ${esc(a.capturedOn)} from an anonymous ChatGPT web-search session focused on domains, usernames, package registries, Web3, privacy, open-source tools and AI agents.</li>
				<li><strong>${a.retrievedReferences} retrieved references and ${a.citedReferences} citations.</strong> That is ${a.uniqueRetrievedUrls} unique retrieved URLs and ${a.uniqueCitedUrls} unique cited URLs: an average of ${a.averageRetrievedPerPrompt} retrieved and ${a.averageCitedPerPrompt} cited per prompt. Fifteen of ${a.promptCount} prompts triggered web search; two developer prompts were answered from model knowledge with zero sources.</li>
				<li><strong>Retrieval is broad; citations concentrate.</strong> Top cited domains: ${esc(topCited)}. Top retrieved domains: ${esc(topRetrieved)}.</li>
				<li><strong>Winning formats:</strong> third-party roundups/comparison articles and tool homepages for “best/free/alternatives” prompts; GitHub repositories, official registry/standards documentation and platform help pages for developer and trust prompts.</li>
			</ul>
		</section>
		<section class="content-section">
			<h2>What this means for Namecada</h2>
			<ul class="list">
				<li><strong>Be present where answers are assembled:</strong> factual listings in the third-party roundups and directories ChatGPT retrieves, plus clearly structured comparison and alternative pages.</li>
				<li><strong>Make the differentiated jobs citable:</strong> combined domain + username + package + Web3 checks, honest <code>unknown</code>/<code>available</code> semantics, local-first privacy and open-source/MCP tooling all fit the questions, but need retrievable, answer-first pages and third-party corroboration.</li>
				<li><strong>Use GitHub and official docs as citation surfaces:</strong> repositories, API endpoints, registry rules and agent docs were cited heavily; Namecada’s open-source core, source catalogue and MCP server belong in that retrieval path.</li>
				<li><strong>Measure the same prompt panel again:</strong> this audit is a dated baseline, not a permanent ranking. Re-run the fixed prompts and compare retrieved/cited presence over time. See the <a href="/research/source-coverage-2026">source coverage report</a> and <a href="/mcp">MCP docs</a>.</li>
			</ul>
		</section>
		<section class="content-section">
			<h2>Prompt-by-prompt results</h2>
			<div class="table-scroll"><table class="data-table">
				<thead><tr><th>ID</th><th>Cluster</th><th>Prompt</th><th>Retrieved</th><th>Cited</th></tr></thead>
				<tbody>${promptRows}</tbody>
			</table></div>
			<p>Counts are unique URLs per prompt after stripping <code>utm_source=chatgpt.com</code>. Retrieved means a source appeared in ChatGPT’s searchSources groups; cited means it appeared as a Cite reference. Retrieved pages are not necessarily cited, and a retrieved page is not proof of ranking.</p>
		</section>
		<section class="content-section">
			<h2>Method and limitations</h2>
			<p>Prompts were submitted in English in fresh anonymous ChatGPT web sessions with web search enabled. Each conversation’s streamed response was captured browser-side; we extracted retrieved URLs from searchSources and cited URLs from Cite components. No account, memory, custom instructions or personalization was involved. Prompts include both observed search suggestions and explicitly labelled product/positioning hypotheses; this is not search-volume data.</p>
			<ul class="list">
				<li>One snapshot from ${esc(a.capturedOn)}; model, retrieval and search partners change results over time.</li>
				<li>The capturing browser/network used a French locale/geography; prompts were English, but locale can influence results.</li>
				<li>The anonymous streaming response exposes retrieved and cited URLs but not explicit fan-out query strings; a logged-in session is needed for those.</li>
				<li>Prompts P08 and P09 triggered no web search and produced zero sources.</li>
				<li>Raw conversation text and sources are not published here; the download contains prompt text and aggregate counts only.</li>
			</ul>
		</section>
		<section class="content-section">
			<h2>Data</h2>
			<p><a href="/research/chatgpt-name-availability-citations-2026.json">Download the summary JSON</a> or <a href="/research/chatgpt-name-availability-citations-2026.csv">CSV</a>: prompt list, per-prompt retrieved/cited counts, domain counts and limitations. They contain no raw conversation text or personal data.</p>
			<p>See also the <a href="/research">research hub</a>, <a href="/research/source-coverage-2026">source coverage report 2026</a>, and <a href="/about">about Namecada</a>.</p>
		</section>`;
	return {
		path,
		title,
		description,
		h1: 'What ChatGPT recommends for name-availability prompts (2026)',
		intro: `<p class="lead">A ${a.promptCount}-prompt audit of ChatGPT web search for English name-availability questions: ${a.retrievedReferences} retrieved source references and ${a.citedReferences} citations. Third-party checkers, listicles, GitHub and official registry docs dominated. The report maps what won in each prompt cluster and the gaps for an answer-first name-availability resource.</p>`,
		breadcrumbs: crumbs,
		body,
		ogType: 'article',
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({ path, title, description, updated: a.capturedOn, breadcrumb: true }),
			article({
				path,
				headline: 'What ChatGPT recommends for name-availability prompts (2026)',
				description,
				datePublished: a.capturedOn,
				dateModified: a.capturedOn
			})
		),
		updated: a.capturedOn
	};
}

export function researchPage(slug) {
	if (slug === 'source-coverage-2026') return coveragePage();
	if (slug === 'chatgpt-name-availability-citations-2026') return chatgptAuditPage();
	return null;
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
			'<p class="lead">Dated, reproducible data on Namecada’s source coverage and how ChatGPT retrieves and cites name-availability answers.</p>',
		breadcrumbs: crumbs,
		body: `<section class="content-section"><h2>Reports</h2><ul class="card-grid"><li class="card"><a href="/research/source-coverage-2026"><strong>Source coverage report 2026</strong><span>${cat.total} listed namespaces, ${cat.checked} checked providers, ${cat.web} web-checkable sources and the CORS audit.</span></a></li><li class="card"><a href="/research/chatgpt-name-availability-citations-2026"><strong>ChatGPT name-availability citations 2026</strong><span>${CHATGPT_AUDIT.promptCount}-prompt audit: ${CHATGPT_AUDIT.retrievedReferences} retrieved references, ${CHATGPT_AUDIT.citedReferences} citations and the source types that win each prompt cluster.</span></a></li></ul></section><section class="content-section"><h2>What we publish here</h2><p>Research pages turn Namecada's frozen fixtures and audits into dated, reproducible findings. They document method and limits openly; numbers are generated from the same data the checker uses.</p></section>`,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			collectionPage({
				path,
				title,
				description,
				items: [
					{ path: '/research/source-coverage-2026', name: 'Source coverage report 2026' },
					{
						path: '/research/chatgpt-name-availability-citations-2026',
						name: 'ChatGPT name-availability citations 2026'
					}
				],
				updated: CONTENT_UPDATED
			})
		)
	};
}
