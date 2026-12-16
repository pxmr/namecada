import { esc } from './layout.mjs';
import { UPDATED, SITE, REPO } from './constants.mjs';
import { LEGAL } from './legal.mjs';
import { organization, website, breadcrumbs, webPage, graph } from './schema.mjs';

function page({ path, title, description, h1, intro, body, crumbs, updated = UPDATED }) {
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

export function pressPage() {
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
			'Namecada checks whether a name is available as a domain, a username, a package name or a Web3 name, in one pass, with checks that run on your device.',
		crumbs,
		body: `<section class="content-section"><h2>Boilerplate</h2><p>Namecada is a free, open-source name availability checker for domains, usernames, package registries and Web3 names. It checks 520 providers across 580 listed namespaces (including 21 domain TLDs) in one pass, streams each verdict as it resolves, and reports available, taken, unknown and invalid honestly. The web checker runs in the browser; the Android app and desktop builds run the same Rust core on-device with no account and no Namecada server.</p>
		<h2>Quick facts</h2>
		<ul class="list"><li>Website: <a href="${SITE.url}/">${SITE.url}</a></li><li>Repository: <a href="${REPO}">${REPO}</a></li><li>License: MIT OR Apache-2.0</li><li>Coverage baseline (${esc(UPDATED)}): 580 listed namespaces, 520 checked providers, 451 status-only specs + 21 RDAP TLD endpoints, 99 browser-checkable sources.</li><li>Platforms: Android APK, desktop builds in the Tauri pipeline, Chrome extension prototype; full details on <a href="/download">Downloads</a>.</li></ul>
		<h2>Assets</h2><ul class="list"><li><a href="/logo.png">Logo PNG (512×512)</a></li><li><a href="/banner.png">Banner / social preview (1280×640)</a></li><li><a href="/favicon.svg">Mark SVG</a></li></ul>
		<h2>Contact</h2><p>Email: <a href="mailto:${esc(LEGAL.contact)}">${esc(LEGAL.contact)}</a>. Publisher: ${esc(LEGAL.controller)} (individual developer; see the <a href="/legal">legal notice</a>).</p>
		<h2>Accuracy and corrections</h2><p>We correct factual errors promptly. Coverage counts are tied to the repository fixtures and methodology on the <a href="/research/source-coverage-2026">source coverage report</a>; please link to that date when quoting numbers.</p></section>`
	});
}

export function changelogPage() {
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
		body: `<section class="content-section"><h2>2026-12-15: Website foundation and source guide</h2><ul class="list"><li>Added indexable category hubs, the source catalogue, curated source pages, comparisons, guides, research and press/MCP pages.</li><li>Added structured data, canonical metadata, updated sitemap/robots and build-time SEO checks.</li><li>Added cookieless Umami analytics and fixed redirect/privacy behaviour in the site proxy config.</li></ul>
		<h2>2026-12-09: Namecada v0.9.1</h2><p>Android APK release with checksum sidecars. See the <a href="${REPO}/releases">GitHub releases page</a> for assets and notes.</p>
		<h2>2026-11-17: First tagged release (v0.1.0)</h2><p>Initial Android release; source registry and parity fixtures continued to grow.</p>
		<h2>2026-09-12: Repository created</h2><p>Public Rust core, Svelte site and Tauri desktop shell development began.</p></section>`
	});
}

export function mcpPage() {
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
		body: `<section class="content-section"><h2>What it does</h2><p>The server speaks MCP over stdio and runs the same checks as the app directly from your machine. Tools:</p><ul class="list"><li><code>check_name</code>: check a label across selected or default sources; returns verdicts with source, URL, paid flag and detail.</li><li><code>list_sources</code>: list the registry with category, checked/paid flags and length limits.</li><li><code>get_source</code>: return one source’s metadata and rule summary.</li></ul><p>Checks go directly to each source, not to Namecada. Results are snapshots, not reservations; unknown is never cached.</p></section>
		<section class="content-section"><h2>Build and run</h2><pre><code>cargo build --release -p namecada --bin namecada-mcp
./target/release/namecada-mcp</code></pre><p>Or run from the repository with <code>cargo run -p namecada --bin namecada-mcp</code>. The server reads one JSON-RPC message per line on stdin and writes responses on stdout; diagnostics go to stderr.</p></section>
		<section class="content-section"><h2>Client configuration</h2><p>Example for an MCP client that launches a local stdio server (use the absolute path to the built binary):</p><pre><code>{
  "mcpServers": {
    "namecada": {
      "command": "/path/to/namecada-mcp",
      "args": []
    }
  }
}</code></pre><p>Example tool call:</p><pre><code>{"name":"check_name","arguments":{"name":"acme","sources":["domain.com","npm","github"]}}</code></pre></section>
		<section class="content-section"><h2>Example prompts for agents</h2><ul class="list"><li>“Check whether <code>acme</code> is free on .com, npm and GitHub.”</li><li>“Find whether this library name is available on npm, PyPI and crates.io before I publish.”</li><li>“Show me which username sources Namecada checks and their length limits.”</li></ul></section>
		<section class="content-section"><h2>Privacy and limits</h2><p>The MCP server runs locally, uses the core’s live HTTP/DNS transport, and has no Namecada server in the middle. Source availability, rate limits and terms still apply. Browser/API checks can be blocked by a source; <code>unknown</code> means unconfirmed, not free. This is not legal or trademark clearance.</p></section>`
	});
}
