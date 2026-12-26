// The extension is generated from the same fixtures the app uses: the status
// table comes from Rust (`npm run specs`), the source metadata and the checked
// count from `fixtures/`. Nothing here restates a provider rule.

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

interface Row {
	id: string;
	request: string;
	available: number[];
	taken: number[];
	accept?: string;
	source: {
		platformName: string;
		urlTemplate: string;
		minLength: number;
		maxLength: number;
		chars: string;
		caseSensitive: boolean;
	};
}

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');
const repo = path.resolve(app, '../..');
const fixtures = path.join(repo, 'fixtures');
const dist = path.join(app, 'dist');
const src = path.join(app, 'src');

function read<T>(name: string): T {
	return JSON.parse(readFileSync(path.join(fixtures, name), 'utf8')) as T;
}

const sources = read<{ sources: SourceFixture[] }>('sources.json').sources;
const inventory = read<{ checked: string[] }>('inventory.json');
const specs = read<{ specs: SpecFixture[] }>('status-specs.json').specs;

const byId = new Map(sources.map((source) => [source.id, source]));
const seen = new Set<string>();
const rows: Row[] = [];

for (const spec of specs) {
	// One status spec wins per id; the inventory dedups the same way.
	if (seen.has(spec.id)) continue;
	const source = byId.get(spec.id);
	if (!source) {
		console.warn(`extension: no source row for ${spec.id}`);
		continue;
	}
	seen.add(spec.id);
	rows.push({
		id: spec.id,
		request: spec.request,
		available: spec.available,
		taken: spec.taken,
		accept: spec.accept,
		source: {
			platformName: source.platformName,
			urlTemplate: source.urlTemplate,
			minLength: source.minLength ?? 0,
			maxLength: source.maxLength ?? 0,
			chars: source.chars ?? 'ldh',
			caseSensitive: source.caseSensitive === true
		}
	});
}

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

const hostPermissions = new Set<string>();
for (const row of rows) {
	const authority = row.request.slice('https://'.length).split('/')[0];
	if (authority.includes('%s')) {
		const base = authority.replace(/^%s\./, '');
		if (base.includes('%s')) {
			throw new Error(`extension: unsupported wildcard host in ${row.request}`);
		}
		hostPermissions.add(`https://*.${base}/*`);
		hostPermissions.add(`https://${base}/*`);
	} else {
		const host = new URL(row.request.replace('%s', 'name')).hostname;
		hostPermissions.add(`https://${host}/*`);
	}
}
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
	description: 'Check a name across status-only sources from your browser.',
	homepage_url: 'https://namecada.com/extension',
	action: {
		default_title: 'Check a name',
		default_icon: Object.fromEntries(
			Object.entries(icons).filter(([size]) => size !== '128')
		)
	},
	background: { service_worker: 'background.js' },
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
		`export const sources = ${JSON.stringify(rows, null, '\t')};\n`
);

console.log(`extension: ${rows.length} status sources across ${hostPermissions.size} host permissions, dist/ ready`);
