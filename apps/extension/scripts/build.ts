// The extension is generated from the same fixtures the app uses: the status,
// RDAP and DNS tables come from Rust (`npm run specs`), the source metadata
// and the checked count from `fixtures/`. Nothing here restates a provider
// rule.

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface SourceFixture {
	id: string;
	platformName: string;
	urlTemplate: string;
	minLength?: number;
	maxLength?: number;
	chars?: string;
	caseSensitive?: boolean;
}

interface SpecFixture {
	id: string;
	request: string;
	available: number[];
	taken: number[];
	accept?: string;
}

interface RdapFixture {
	id: string;
	tld: string;
	base: string;
}

interface DnsFixture {
	id: string;
	host: string;
}

interface RuleProvider {
	id: string;
	requests: { method: string; url: string }[];
	rules: {
		when?: unknown;
		outcome: { status: string; detail?: string; url?: string };
	}[];
}

interface SourceMeta {
	platformName: string;
	urlTemplate: string;
	minLength: number;
	maxLength: number;
	chars: string;
	caseSensitive: boolean;
}

interface BaseRow {
	id: string;
	source: SourceMeta;
}

interface StatusRow extends BaseRow {
	kind: 'status';
	request: string;
	available: number[];
	taken: number[];
	accept?: string;
}

interface RdapRow extends BaseRow {
	kind: 'rdap';
	tld: string;
	base: string;
}

interface DnsRow extends BaseRow {
	kind: 'dns';
	host: string;
}

interface RuleRow extends BaseRow {
	kind: 'rule';
}

type Row = StatusRow | RdapRow | DnsRow | RuleRow;

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');
const repo = path.resolve(app, '../..');
const fixtures = path.join(repo, 'fixtures');
const target = process.argv[2] ?? 'chrome';
if (target !== 'chrome' && target !== 'firefox') {
	throw new Error(`extension: unknown target ${target}`);
}
const dist = path.join(app, target === 'firefox' ? 'dist-firefox' : 'dist');
const src = path.join(app, 'src');

function read<T>(name: string): T {
	return JSON.parse(readFileSync(path.join(fixtures, name), 'utf8')) as T;
}

const sources = read<{ sources: SourceFixture[] }>('sources.json').sources;
const inventory = read<{ checked: string[] }>('inventory.json');
const table = read<{ specs: SpecFixture[]; rdap: RdapFixture[]; dns: DnsFixture[] }>(
	'status-specs.json'
);
const providerSpecs = (
	JSON.parse(
		readFileSync(path.join(repo, 'packages/core/src/adapters/provider-specs.json'), 'utf8')
	) as { specs: RuleProvider[] }
).specs;

const byId = new Map(sources.map((source) => [source.id, source]));
const seen = new Set<string>();
const rows: Row[] = [];

function sourceMeta(id: string): SourceMeta | null {
	const source = byId.get(id);
	if (!source) {
		console.warn(`extension: no source row for ${id}`);
		return null;
	}
	return {
		platformName: source.platformName,
		urlTemplate: source.urlTemplate,
		minLength: source.minLength ?? 0,
		maxLength: source.maxLength ?? 0,
		chars: source.chars ?? 'ldh',
		caseSensitive: source.caseSensitive === true
	};
}

for (const spec of table.specs) {
	// One status spec wins per id; the inventory dedups the same way.
	if (seen.has(spec.id)) continue;
	const source = sourceMeta(spec.id);
	if (!source) continue;
	seen.add(spec.id);
	rows.push({
		kind: 'status',
		id: spec.id,
		request: spec.request,
		available: spec.available,
		taken: spec.taken,
		accept: spec.accept,
		source
	});
}

for (const spec of table.rdap) {
	if (seen.has(spec.id)) continue;
	const source = sourceMeta(spec.id);
	if (!source) continue;
	seen.add(spec.id);
	rows.push({ kind: 'rdap', id: spec.id, tld: spec.tld, base: spec.base, source });
}

for (const spec of table.dns) {
	if (seen.has(spec.id)) continue;
	const source = sourceMeta(spec.id);
	if (!source) continue;
	seen.add(spec.id);
	rows.push({ kind: 'dns', id: spec.id, host: spec.host, source });
}

for (const provider of providerSpecs) {
	if (seen.has(provider.id)) continue;
	const source = sourceMeta(provider.id);
	if (!source) continue;
	seen.add(provider.id);
	rows.push({ kind: 'rule', id: provider.id, source });
}

const statusCount = rows.filter((row) => row.kind === 'status').length;
const rdapCount = rows.filter((row) => row.kind === 'rdap').length;
const dnsCount = rows.filter((row) => row.kind === 'dns').length;
const ruleCount = rows.filter((row) => row.kind === 'rule').length;
const providerById = new Map(providerSpecs.map((provider) => [provider.id, provider]));

// Status requests redirect across hosts (`www.`, canonical domains), and a
// fetch fails when a redirect leaves the permitted hosts. This list is the
// redirect targets seen in the captured fixtures and a live smoke check on
// 2026-12-26; extend it when a capture or probe finds a new hop.
const REDIRECT_HOSTS = [
	'classic.drupal.org',
	'consent.youtube.com',
	'en.tipeee.com',
	'legacy.reverbnation.com',
	'new.drupal.org',
	'www.clubhouse.com',
	'www.codewars.com',
	'www.douyu.com',
	'www.drupal.org',
	'www.experts-exchange.com',
	'www.gog.com',
	'www.goodreads.com',
	'www.house-mixes.com',
	'www.indiehackers.com',
	'www.komoot.com',
	'www.kongregate.com',
	'www.libib.com',
	'www.linkedin.com',
	'www.musixmatch.com',
	'www.nuget.org',
	'www.owler.com',
	'www.pillowfort.social',
	'www.reverbnation.com',
	'www.seoclerk.com',
	'www.skool.com',
	'www.tipeee.com',
	'www.wattpad.com',
	'www.whatnot.com'
];

const DOH_HOST = 'cloudflare-dns.com';

const hostPermissions = new Set<string>();
function addUrlPermission(template: string): void {
	const authority = template.slice('https://'.length).split('/')[0];
	if (authority.includes('%s')) {
		const base = authority.replace(/^%s\./, '');
		if (base.includes('%s')) {
			throw new Error(`extension: unsupported wildcard host in ${template}`);
		}
		hostPermissions.add(`https://*.${base}/*`);
		hostPermissions.add(`https://${base}/*`);
	} else {
		const host = new URL(template.replace('%s', 'name')).hostname;
		hostPermissions.add(`https://${host}/*`);
	}
}
for (const row of rows) {
	if (row.kind === 'status') {
		addUrlPermission(row.request);
	} else if (row.kind === 'rdap') {
		const host = new URL(row.base).hostname;
		hostPermissions.add(`https://${host}/*`);
	} else if (row.kind === 'rule') {
		for (const request of providerById.get(row.id)?.requests ?? []) {
			addUrlPermission(request.url);
		}
	}
}
if (dnsCount > 0) hostPermissions.add(`https://${DOH_HOST}/*`);
for (const host of REDIRECT_HOSTS) {
	// Both schemes: the captured musixmatch hop uses http:// on some replies.
	hostPermissions.add(host === 'www.musixmatch.com' ? `*://${host}/*` : `https://${host}/*`);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

for (const file of ['index.html', 'style.css']) {
	copyFileSync(path.join(src, file), path.join(dist, file));
}

const iconDir = path.join(repo, 'apps/desktop/src-tauri/icons');
const icons: Record<string, string> = {};
for (const [size, source] of [
	['32', '32x32.png'],
	['64', '64x64.png'],
	['128', '128x128.png']
] as const) {
	const icon = path.join(iconDir, source);
	if (existsSync(icon)) {
		const target = `icon${size}.png`;
		copyFileSync(icon, path.join(dist, target));
		icons[size] = target;
	}
}
if (!icons['128']) throw new Error('extension: missing 128x128 icon');

const manifest = {
	manifest_version: 3,
	name: 'Namecada',
	version: '0.1.0',
	description: 'Check a name across 520 sources from your browser.',
	homepage_url: 'https://namecada.com/extension',
	action: {
		default_title: 'Check a name',
		default_icon: Object.fromEntries(
			Object.entries(icons).filter(([size]) => size !== '128')
		)
	},
	background:
		target === 'firefox'
			? { scripts: ['background.js'] }
			: { service_worker: 'background.js' },
	...(target === 'firefox'
		? {
				browser_specific_settings: {
					gecko: {
						id: 'namecada-extension@namecada.com',
						strict_min_version: '140.0',
						data_collection_permissions: { required: ['personallyIdentifyingInfo'] }
					}
				}
			}
		: {}),
	icons,
	host_permissions: [...hostPermissions].sort()
};
writeFileSync(path.join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

// A module the page imports; avoids fetch()ing extension-local JSON.
writeFileSync(
	path.join(dist, 'data.js'),
	`// Generated by apps/extension/scripts/build.ts; do not edit.\n` +
		`export const total = ${sources.length};\n` +
		`export const checked = ${inventory.checked.length};\n` +
		`export const providers = ${JSON.stringify(providerSpecs)};\n` +
		`export const sources = ${JSON.stringify(rows, null, '\t')};\n`
);

console.log(
	`extension: ${rows.length} sources (${statusCount} status, ${rdapCount} RDAP, ${dnsCount} DNS, ${ruleCount} rule) across ${hostPermissions.size} host permissions, ${path.basename(dist)}/ ready`
);
