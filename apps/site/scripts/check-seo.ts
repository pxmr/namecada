#!/usr/bin/env node
// Build-time SEO guard: checks the prerendered HTML, sitemap, robots, JSON-LD
// and curated source-page content. No dependencies beyond Node built-ins.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(here, '..');
const repoDir = path.resolve(siteDir, '../..');
const buildDir = path.join(siteDir, 'build');
const fixturesDir = path.join(repoDir, 'fixtures');

interface SourceCopy {
	sourceId: string;
	h1: string;
	summary: string;
	rules: string;
	method: string;
	caveats: string;
}

const errors: string[] = [];
const warn = (msg: string) => console.warn(`warning: ${msg}`);
const fail = (msg: string) => errors.push(msg);

function walk(dir: string): string[] {
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		return entry.isDirectory() ? walk(full) : [full];
	});
}

function decode(text: string): string {
	return text
		.replaceAll('&amp;', '&')
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'");
}

function canonicalForFile(file: string): string {
	const rel = path.relative(buildDir, file).split(path.sep).join('/');
	if (rel === 'index.html') return '/';
	return '/' + rel.replace(/\.html$/, '');
}

function fileForPath(pathname: string): string | null {
	const clean = pathname.split('?')[0].split('#')[0];
	if (!clean.startsWith('/')) return null;
	if (clean === '/') return path.join(buildDir, 'index.html');
	const candidates = [
		path.join(buildDir, `${clean.slice(1)}.html`),
		path.join(buildDir, clean.slice(1), 'index.html')
	];
	return candidates.find((candidate) => fs.existsSync(candidate)) ?? null;
}

console.log(`checking SEO for ${buildDir}`);

if (!fs.existsSync(buildDir)) {
	console.error('build/ is missing; run the site build first');
	process.exit(1);
}

// --- 1. Curated source allowlist against fixtures ---
const sources: { id: string }[] = JSON.parse(
	fs.readFileSync(path.join(fixturesDir, 'sources.json'), 'utf8')
).sources;
const inventory = new Set(
	JSON.parse(fs.readFileSync(path.join(fixturesDir, 'inventory.json'), 'utf8')).checked
);
const sourceIds = new Set(sources.map((source) => source.id));
const { SOURCE_COPY } = JSON.parse(
	fs.readFileSync(path.join(siteDir, 'src/content/source-copy.json'), 'utf8')
) as { SOURCE_COPY: SourceCopy[] };
const slugSet = new Set();
for (const copy of SOURCE_COPY) {
	const slug = copy.sourceId.replaceAll('.', '-');
	if (slugSet.has(slug)) fail(`source copy duplicate slug ${slug}`);
	slugSet.add(slug);
	if (!sourceIds.has(copy.sourceId)) fail(`source copy unknown sourceId ${copy.sourceId}`);
	if (!inventory.has(copy.sourceId)) fail(`source copy sourceId not checked: ${copy.sourceId}`);
	const fields: (keyof SourceCopy)[] = ['h1', 'summary', 'rules', 'method', 'caveats'];
	for (const field of fields) {
		if (typeof copy[field] !== 'string' || copy[field].trim().length < 20) {
			fail(`source copy ${copy.sourceId} missing/short ${field}`);
		}
		if (/\bTODO\b|Lorem ipsum/i.test(copy[field]))
			fail(`source copy ${copy.sourceId} placeholder in ${field}`);
	}
}

// --- 2. HTML checks ---
const htmlFiles = walk(buildDir)
	.filter((file) => file.endsWith('.html'))
	.sort();
const titles = new Map();
const canonicalSet = new Map();
const indexableFiles = [];

for (const file of htmlFiles) {
	const rel = path.relative(buildDir, file);
	const html = fs.readFileSync(file, 'utf8');
	const expectedPath = canonicalForFile(file);
	const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
	const isNoindex = robots.includes('noindex');
	const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? '');
	const description = decode(
		html.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim() ?? ''
	);
	const h1Count = (html.match(/<h1[\s>]/g) ?? []).length;
	const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];

	if (rel !== '404.html') {
		if (isNoindex) {
			// /check is intentionally noindex; any other noindex page must be known.
			if (expectedPath !== '/check') warn(`noindex page: ${expectedPath}`);
		} else {
			indexableFiles.push({ file, path: expectedPath });
		}
	}

	if (isNoindex) {
		if (canonical) fail(`${expectedPath}: noindex page has canonical ${canonical}`);
	} else {
		if (!title) fail(`${expectedPath}: missing <title>`);
		if (title.length < 15 || title.length > 78)
			fail(`${expectedPath}: title length ${title.length} (${title})`);
		if (!description) fail(`${expectedPath}: missing meta description`);
		if (description.length < 50 || description.length > 185) {
			fail(`${expectedPath}: description length ${description.length}`);
		}
		if (canonical !== `https://namecada.com${expectedPath === '/' ? '/' : expectedPath}`) {
			fail(`${expectedPath}: canonical mismatch (${canonical})`);
		}
		if (canonicalSet.has(canonical))
			fail(`${expectedPath}: canonical duplicated with ${canonicalSet.get(canonical)}`);
		canonicalSet.set(canonical, expectedPath);
		if (titles.has(title)) fail(`${expectedPath}: duplicate title with ${titles.get(title)}`);
		titles.set(title, expectedPath);
		if (h1Count !== 1) fail(`${expectedPath}: expected 1 h1, found ${h1Count}`);
	}

	// JSON-LD: every indexable page must parse and carry Organization/WebSite.
	const ldBlocks = [
		...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)
	].map((match) => match[1]);
	if (isNoindex && ldBlocks.length > 0) warn(`${expectedPath}: JSON-LD on noindex page`);
	if (!isNoindex) {
		if (ldBlocks.length === 0) fail(`${expectedPath}: missing JSON-LD`);
		for (const block of ldBlocks) {
			if (block.includes('{@html') || block.includes('${'))
				fail(`${expectedPath}: unrendered JSON-LD`);
			try {
				const parsed = JSON.parse(block);
				const types = JSON.stringify(parsed);
				if (!types.includes('Organization') || !types.includes('WebSite')) {
					fail(`${expectedPath}: JSON-LD missing Organization/WebSite`);
				}
				if (types.includes('FAQPage')) fail(`${expectedPath}: unexpected FAQPage schema`);
				if (types.includes('aggregateRating') || /"@type":"Review"/.test(types)) {
					fail(`${expectedPath}: unexpected rating/review schema`);
				}
			} catch (error) {
				fail(
					`${expectedPath}: invalid JSON-LD (${error instanceof Error ? error.message : String(error)})`
				);
			}
		}
	}

	// Internal links: no http apex links, category query links only from /check or home,
	// and every target exists.
	for (const match of html.matchAll(/href="([^"]+)"/g)) {
		const href = match[1];
		if (href.startsWith('http://namecada.com')) fail(`${expectedPath}: http apex link ${href}`);
		if (href.startsWith('/check?category=') && expectedPath !== '/check' && expectedPath !== '/') {
			warn(`${expectedPath}: category query link ${href}`);
		}
		if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/_app/')) continue;
		const clean = href.split('#')[0];
		if (!fileForPath(clean) && !fs.existsSync(path.join(buildDir, clean.slice(1)))) {
			// External-ish routes/assets may be generated in another form; report missing.
			fail(`${expectedPath}: broken internal link ${href}`);
		}
	}
}

// --- 3. Sitemap / robots / llms ---
const sitemap = fs.readFileSync(path.join(buildDir, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const locSet = new Set();
for (const loc of locs) {
	if (!loc.startsWith('https://namecada.com/')) fail(`sitemap non-apex URL: ${loc}`);
	if (locSet.has(loc)) fail(`sitemap duplicate: ${loc}`);
	locSet.add(loc);
	const pathname = loc.replace('https://namecada.com', '') || '/';
	const file = fileForPath(pathname);
	if (!file) fail(`sitemap URL has no built page: ${loc}`);
	if (pathname === '/check' || pathname === '/404' || pathname === '/llms.txt') {
		fail(`sitemap includes non-indexable URL: ${loc}`);
	}
	if (pathname.startsWith('/sources/') && !slugSet.has(pathname.slice('/sources/'.length))) {
		fail(`sitemap source page not in allowlist: ${loc}`);
	}
}
for (const { path: p } of indexableFiles) {
	const loc = `https://namecada.com${p === '/' ? '/' : p}`;
	if (!locSet.has(loc)) fail(`indexable page missing from sitemap: ${loc}`);
}
if (!sitemap.includes('<lastmod>')) fail('sitemap missing lastmod');
if (!locSet.has('https://namecada.com/extension')) fail('sitemap should include /extension');
if (!locSet.has('https://namecada.com/sources')) fail('sitemap missing /sources');

const robots = fs.readFileSync(path.join(buildDir, 'robots.txt'), 'utf8');
for (const token of ['User-agent: *', 'Allow: /', 'Sitemap: https://namecada.com/sitemap.xml']) {
	if (!robots.includes(token)) fail(`robots.txt missing ${token}`);
}
for (const bot of [
	'OAI-SearchBot',
	'Claude-SearchBot',
	'PerplexityBot',
	'Googlebot',
	'Bingbot',
	'GPTBot'
]) {
	if (!robots.includes(bot)) fail(`robots.txt missing explicit bot group ${bot}`);
}
if (/^Disallow:\s*\/\s*$/m.test(robots)) fail('robots.txt has global Disallow: /');

if (!fs.existsSync(path.join(buildDir, 'llms.txt'))) fail('llms.txt missing');
else {
	const llms = fs.readFileSync(path.join(buildDir, 'llms.txt'), 'utf8');
	if (!llms.startsWith('# Namecada')) fail('llms.txt missing title');
}

if (errors.length) {
	console.error(`\nSEO checks failed (${errors.length}):`);
	for (const error of errors) console.error(`  - ${error}`);
	process.exit(1);
}
console.log(
	`SEO checks passed: ${indexableFiles.length} indexable pages, ${locs.length} sitemap URLs, ${SOURCE_COPY.length} curated source pages.`
);
