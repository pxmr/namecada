import { esc } from './layout';
import { UPDATED, CONTENT_UPDATED, SITE, REPO } from './constants';
import { LEGAL } from './legal';
import { organization, website, breadcrumbs, webPage, graph } from './schema';
import type { Breadcrumb, SitePage } from './types';

function page({
	path,
	title,
	description,
	h1,
	intro,
	body,
	crumbs,
	updated = UPDATED
}: {
	path: string;
	title: string;
	description: string;
	h1: string;
	intro?: string;
	body: string;
	crumbs: Breadcrumb[];
	updated?: string;
}): SitePage {
	return {
		path,
		title,
		description,
		h1: esc(h1),
		intro: intro ? `<p class="lead">${esc(intro)}</p>` : '',
		breadcrumbs: crumbs,
		body,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({ path, title, description, updated, breadcrumb: true })
		),
		updated
	};
}

export function pressPage(): SitePage {
	const path = '/press';
	const title = 'Press and media kit | Namecada';
	const description =
		'Namecada boilerplate, logos, product facts, screenshots and contact for journalists and directory editors.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Press', path }
	];
	return page({
		path,
		title,
		description,
		h1: 'Press kit',
		intro:
			'Namecada is an open-source name availability checker that checks domains, usernames, package registries and Web3 names in one pass, with no account required.',
		crumbs,
		updated: CONTENT_UPDATED,
		body: `<section class="content-section"><h2>Boilerplate</h2><p>Namecada is a free, open-source name availability checker for domains, usernames, package registries and Web3 names. It checks 520 providers across 580 listed namespaces (including 21 domain TLDs) in one pass, streams each verdict as it resolves, and reports available, taken, unknown and invalid honestly. The web checker runs in the browser for the sources it can reach; the Android app, desktop builds and local-first MCP server run the same Rust core on-device with no account and no Namecada server in between.</p>
		<p>Namecada reports availability signals, not reservations or legal clearance: it does not perform trademark, company-registry or legal checks.</p>
		<h2>Quick facts</h2>
		<ul class="list"><li>Category: open-source name availability checker for domains, usernames, package registries and Web3 names</li><li>Website: <a href="${SITE.url}/">${SITE.url}</a></li><li>Repository: <a href="${REPO}">${REPO}</a></li><li>License: MIT OR Apache-2.0</li><li>Coverage baseline (${esc(UPDATED)}): 580 listed namespaces, 520 checked providers, 451 status-only specs + 21 RDAP TLD endpoints, 99 browser-checkable sources.</li><li>Platforms: Web checker, Android APK, desktop builds in the Tauri pipeline, Chrome and Firefox extensions and local-first MCP server; full details on <a href="/download">Downloads</a>.</li></ul>
		<h2>Assets</h2><ul class="list"><li><a href="/logo.png">Logo PNG (512×512)</a></li><li><a href="/banner.png">Banner / social preview (1280×640)</a></li><li><a href="/favicon.svg">Mark SVG</a></li></ul>
		<h2>Contact</h2><p>Email: <a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>. Publisher: ${esc(LEGAL.controller)} (individual developer; see the <a href="/legal">legal notice</a>).</p>
		<h2>Accuracy and corrections</h2><p>We correct factual errors promptly. Namecada is an availability checker, not a reservation or legal-clearance service; confirm important names at the platform, registry or registrar before committing. Coverage counts are tied to the repository fixtures and methodology on the <a href="/research/source-coverage-2026">source coverage report</a>; our 2026 ChatGPT retrieval/citation audit is published at <a href="/research/chatgpt-name-availability-citations-2026">ChatGPT name-availability citations 2026</a>. Please link to the report date when quoting numbers.</p></section>`
	});
}

export function changelogPage(): SitePage {
	const path = '/changelog';
	const title = 'Changelog and releases | Namecada';
	const description = 'Release notes, new sources and site changes for Namecada.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Changelog', path }
	];
	return page({
		path,
		title,
		description,
		h1: 'Changelog',
		intro: 'What changed on the site, in the source catalogue and in app releases.',
		crumbs,
		updated: CONTENT_UPDATED,
		body: `<section class="content-section"><h2>2026-12-17: Entity, guide depth, comparisons and ChatGPT audit</h2><ul class="list"><li>Unified the Namecada definition across About, Press, README and structured/LLMS descriptions; expanded About and Press scope/facts.</li><li>Added answer-first callouts and cross-namespace links to the four category hubs; expanded the domain, package, privacy and verdict guides; added AI-agent/MCP and open-source-checker guides.</li><li>Added comparisons for Handle.tools, NameCheq, Instant Username Search and BrandSnag, plus manual-verification guidance on priority source pages.</li><li>Expanded MCP documentation; published the 16-prompt ChatGPT name-availability citation audit and sanitized summary data.</li></ul>
		<h2>2026-12-15: Website foundation and source guide</h2><ul class="list"><li>Added indexable category hubs, the source catalogue, curated source pages, comparisons, guides, research and press/MCP pages.</li><li>Added structured data, canonical metadata, updated sitemap/robots and build-time SEO checks.</li><li>Added cookieless Umami analytics and fixed redirect/privacy behaviour in the site proxy config.</li></ul>
		<h2>2026-12-09: Namecada v0.9.1</h2><p>Android APK release with checksum sidecars. See the <a href="${REPO}/releases">GitHub releases page</a> for assets and notes.</p>
		<h2>2026-11-17: First tagged release (v0.1.0)</h2><p>Initial Android release; source registry and parity fixtures continued to grow.</p>
		<h2>2026-09-12: Repository created</h2><p>Public Rust core, Svelte site and Tauri desktop shell development began.</p></section>`
	});
}

export function mcpPage(): SitePage {
	const path = '/mcp';
	const title = 'Namecada MCP server for AI agents | Namecada';
	const description =
		'Run Namecada locally as an MCP tool so coding agents and assistants can check domains, usernames and package names without sending names to a server.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'MCP server', path }
	];
	return page({
		path,
		title,
		description,
		h1: 'Namecada MCP server',
		intro:
			'A local-first Model Context Protocol server that exposes Namecada’s Rust core to assistants and coding agents. No Namecada backend, no account, no tracking.',
		crumbs,
		updated: CONTENT_UPDATED,
		body: `<section class="content-section quick-answer"><h2>Quick answer</h2><p>Use <code>namecada-mcp</code> when an assistant or coding agent needs deterministic name-availability checks from the user’s machine. It speaks MCP over stdio, runs checks locally, and returns <code>available</code>, <code>taken</code>, <code>unknown</code> and <code>invalid</code> verdicts across domains, usernames, package registries and Web3 naming systems.</p><p>There is no Namecada account or server in between: each check goes directly from the machine running the server to the source. Use <code>check_name</code> for checks, <code>list_sources</code> to discover source ids and limits, and <code>get_source</code> for one source’s rule.</p></section>
		<section class="content-section"><h2>Tools</h2>
		<table class="data-table">
			<thead><tr><th>Tool</th><th>Inputs</th><th>Returns</th></tr></thead>
			<tbody>
				<tr><td><code>check_name</code></td><td><code>name</code> (required, 1–63 ASCII letters/digits/dots/underscores/hyphens, starting and ending with a letter or digit); optional <code>sources</code> array of source ids or <code>["all"]</code>. Omit sources to use the essentials preset.</td><td>JSON text with the name, selected count, result rows (verdict, source, URL, paid flag, detail) and the caveat note. <code>unknown</code> is never cached; available is a lead, not a reservation.</td></tr>
				<tr><td><code>list_sources</code></td><td>Optional <code>category</code>: <code>domains</code>, <code>handles</code>, <code>packages</code> or <code>web3</code>; optional <code>checked_only</code> boolean.</td><td>Total count and rows with id, platform, platform name, category, checked/paid/keyed flags, length limits and note.</td></tr>
				<tr><td><code>get_source</code></td><td><code>id</code> (required) from <code>list_sources</code>.</td><td>Source metadata and checked/paid/keyed/length/character/case flags, plus request, accept, available/taken statuses and caveat when a status spec is available.</td></tr>
			</tbody>
		</table></section>
		<section class="content-section"><h2>Build and run</h2><pre><code>cargo build --release -p namecada --bin namecada-mcp
./target/release/namecada-mcp</code></pre><p>Or run from the repository with <code>cargo run -p namecada --bin namecada-mcp</code>. The server speaks newline-delimited JSON-RPC 2.0/MCP on stdin and writes responses on stdout; diagnostics go to stderr. It implements <code>initialize</code>, <code>ping</code>, <code>tools/list</code> and <code>tools/call</code>.</p></section>
		<section class="content-section"><h2>Client configuration</h2><p>Example for an MCP client that launches a local stdio server (use the absolute path to the built binary):</p><pre><code>{
  "mcpServers": {
    "namecada": {
      "command": "/path/to/namecada-mcp",
      "args": []
    }
  }
}</code></pre><p>Example JSON-RPC call:</p><pre><code>{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"check_name","arguments":{"name":"acme","sources":["domain.com","npm","github"]}}}</code></pre><p>Discover ids first with <code>list_sources</code> (for example <code>{"name":"list_sources","arguments":{"category":"packages","checked_only":true}}</code>). The default <code>essentials</code> preset is used when <code>sources</code> is omitted; check <code>list_sources</code> or the <a href="/sources">source catalogue</a> for current ids and limits.</p></section>
		<section class="content-section"><h2>Example response shape</h2><pre><code>{
  "name": "acme",
  "selectedCount": 3,
  "results": [ /* verdict rows from the selected sources */ ],
  "note": "Verdicts are snapshots from the moment of the check. Available is a lead, not a reservation; taken means the source says the name exists or cannot be claimed; unknown is never free; domains report registry state, not registrability."
}</code></pre><p>The note is returned with <code>check_name</code> so an agent can pass the limits to the user instead of treating a green row as a guarantee.</p></section>
		<section class="content-section"><h2>Example prompts for agents</h2><ul class="list"><li>“Check whether <code>acme</code> is free on .com, npm and GitHub. Report taken or unknown results and do not announce the name until confirmed.”</li><li>“Find whether this library name is available on npm, PyPI and crates.io before I publish.”</li><li>“Check one brand name across domains, usernames, package registries and Web3 names, then show the verdicts that need manual confirmation.”</li><li>“Show me which username sources Namecada checks and their length limits.”</li></ul><p>See <a href="/guides/ai-agent-name-availability-check">how AI coding agents check name availability</a> for the full workflow and examples.</p></section>
		<section class="content-section"><h2>Privacy, limits and scope</h2><p>The MCP server runs locally, uses the core’s live HTTP/DNS transport, and has no Namecada server in the middle. The machine running the server contacts each source directly; no account, central check list or check history is sent to Namecada. Source availability, rate limits and terms still apply.</p><p>A blocked, throttled or unreadable source becomes <code>unknown</code>, which is never treated as free and never cached. Available results are leads, not reservations; taken results mean the source says the name exists or cannot be claimed; domains report registry state, not registrability. Namecada is not trademark, company-registry or legal clearance.</p></section>
		<section class="content-section"><h2>Related reading</h2><ul class="link-list"><li><a href="/guides/ai-agent-name-availability-check">How AI coding agents check name availability</a></li><li><a href="/guides/package-name-availability-for-developers">Package name availability for developers</a></li><li><a href="/guides/what-unknown-and-invalid-mean">What unknown and invalid mean</a></li><li><a href="/sources">Source catalogue</a></li><li><a href="/about">About Namecada</a></li></ul></section>`
	});
}
