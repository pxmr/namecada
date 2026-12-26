// Validates the built Chrome and Firefox extension directories against the
// generated tables and manifest expectations. Run after both builds.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

interface SourceMeta {
	platformName: string;
	urlTemplate: string;
	minLength: number;
	maxLength: number;
	chars: string;
	caseSensitive: boolean;
}

interface SpecRow {
	kind: 'status' | 'rdap' | 'dns' | 'rule';
	id: string;
	request?: string;
	base?: string;
	host?: string;
	available?: number[];
	taken?: number[];
	source: SourceMeta;
}

interface ProviderRule {
	id: string;
	requests: { url: string }[];
}

interface DataModule {
	total: number;
	checked: number;
	providers: ProviderRule[];
	sources: SpecRow[];
}

interface Manifest {
	manifest_version: number;
	name: string;
	version: string;
	description: string;
	homepage_url?: string;
	background?: { service_worker?: string; scripts?: string[] };
	action?: { default_title?: string; default_icon?: Record<string, string> };
	icons?: Record<string, string>;
	host_permissions?: string[];
	browser_specific_settings?: {
		gecko?: {
			id?: string;
			strict_min_version?: string;
			data_collection_permissions?: { required?: string[] };
		};
	};
}

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');
const repo = path.resolve(app, '../..');

const errors: string[] = [];
const fail = (message: string) => errors.push(message);
const require = (condition: boolean, message: string) => {
	if (!condition) fail(message);
};

const PATTERN = /^(?:https?|\*):\/\/(?:\*\.)?[a-z0-9.-]+\/\*$/;

function readJson<T>(file: string): T {
	return JSON.parse(readFileSync(file, 'utf8')) as T;
}

function validatePatterns(manifest: Manifest, label: string): Set<string> {
	const patterns = manifest.host_permissions ?? [];
	require(patterns.length > 0, `${label}: host_permissions is empty`);
	require(!patterns.includes('<all_urls>'), `${label}: host_permissions contains <all_urls>`);
	require(!patterns.some((pattern) => pattern === '*://*/*'), `${label}: wildcard host`);
	for (const pattern of patterns) {
		require(PATTERN.test(pattern), `${label}: invalid host pattern ${pattern}`);
	}
	const unique = new Set(patterns);
	require(unique.size === patterns.length, `${label}: duplicate host patterns`);
	require(
		patterns.every((pattern, index) => index === 0 || patterns[index - 1] <= pattern),
		`${label}: host_permissions is not sorted`
	);
	return unique;
}

function urlPatterns(template: string): string[] {
	const authority = template.slice('https://'.length).split('/')[0];
	if (authority.includes('%s')) {
		const base = authority.replace(/^%s\./, '');
		if (base.includes('%s')) throw new Error(`unsupported wildcard host: ${template}`);
		return [`https://*.${base}/*`, `https://${base}/*`];
	}
	return [`https://${new URL(template.replace('%s', 'name')).hostname}/*`];
}

function requiredPatterns(data: DataModule): Set<string> {
	const required = new Set<string>();
	for (const row of data.sources) {
		if (row.kind === 'status') {
			for (const pattern of urlPatterns(row.request ?? '')) required.add(pattern);
		} else if (row.kind === 'rdap') {
			required.add(`https://${new URL(row.base ?? '').hostname}/*`);
		} else if (row.kind === 'dns') {
			required.add('https://cloudflare-dns.com/*');
		}
	}
	for (const provider of data.providers) {
		for (const request of provider.requests) {
			for (const pattern of urlPatterns(request.url)) required.add(pattern);
		}
	}
	return required;
}

async function validateDir(target: 'chrome' | 'firefox'): Promise<Manifest> {
	const dir = path.join(app, target === 'firefox' ? 'dist-firefox' : 'dist');
	const label = `dist-${target === 'firefox' ? 'firefox' : 'chrome'}`;
	const manifestPath = path.join(dir, 'manifest.json');
	require(existsSync(manifestPath), `${label}: missing manifest.json`);
	if (!existsSync(manifestPath)) return {} as Manifest;
	const manifest = readJson<Manifest>(manifestPath);

	require(manifest.manifest_version === 3, `${label}: manifest_version is not 3`);
	require(manifest.name === 'Namecada', `${label}: unexpected name ${manifest.name}`);
	require(/^\d+\.\d+\.\d+$/.test(manifest.version ?? ''), `${label}: invalid version`);
	require(
		typeof manifest.description === 'string' && manifest.description.length <= 132,
		`${label}: description missing or too long`
	);
	require(Boolean(manifest.homepage_url), `${label}: missing homepage_url`);
	require(Boolean(manifest.action?.default_title), `${label}: missing action.default_title`);

	for (const file of ['index.html', 'style.css', 'app.js', 'background.js', 'data.js']) {
		require(existsSync(path.join(dir, file)), `${label}: missing ${file}`);
	}
	for (const [size, file] of Object.entries(manifest.icons ?? {})) {
		require(existsSync(path.join(dir, file)), `${label}: icon ${size} missing ${file}`);
	}
	require(Boolean(manifest.icons?.['128']), `${label}: missing 128 icon`);
	for (const [size, file] of Object.entries(manifest.action?.default_icon ?? {})) {
		require(existsSync(path.join(dir, file)), `${label}: action icon ${size} missing ${file}`);
	}

	const patterns = validatePatterns(manifest, label);
	if (target === 'chrome') {
		require(
			manifest.background?.service_worker === 'background.js',
			`${label}: Chrome background.service_worker missing`
		);
		require(!manifest.background?.scripts, `${label}: Chrome manifest has background.scripts`);
		require(!manifest.browser_specific_settings, `${label}: Chrome manifest has gecko settings`);
	} else {
		require(
			manifest.background?.scripts?.includes('background.js') === true,
			`${label}: Firefox background.scripts missing background.js`
		);
		require(!manifest.background?.service_worker, `${label}: Firefox has service_worker`);
		const gecko = manifest.browser_specific_settings?.gecko;
		require(Boolean(gecko?.id), `${label}: missing gecko id`);
		require(
			/^\d+(?:\.\d+)?$/.test(gecko?.strict_min_version ?? ''),
			`${label}: invalid gecko strict_min_version`
		);
		const requiredData = gecko?.data_collection_permissions?.required;
		require(
			Array.isArray(requiredData) && requiredData.length > 0,
			`${label}: missing data_collection_permissions.required`
		);
	}

	const data = (await import(
		`${pathToFileURL(path.join(dir, 'data.js')).href}?t=${Date.now()}`
	)) as DataModule;
	require(data.total === 580, `${label}: total ${data.total} is not 580`);
	require(data.checked === 520, `${label}: checked ${data.checked} is not 520`);

	const seen = new Set<string>();
	for (const row of data.sources) {
		require(!seen.has(row.id), `${label}: duplicate source id ${row.id}`);
		seen.add(row.id);
	}
	const status = data.sources.filter((row) => row.kind === 'status').length;
	const rdap = data.sources.filter((row) => row.kind === 'rdap').length;
	const dns = data.sources.filter((row) => row.kind === 'dns').length;
	const rule = data.sources.filter((row) => row.kind === 'rule').length;
	require(status === 451, `${label}: status count ${status} is not 451`);
	require(rdap === 21, `${label}: RDAP count ${rdap} is not 21`);
	require(dns === 14, `${label}: DNS count ${dns} is not 14`);
	require(rule === 34, `${label}: rule count ${rule} is not 34`);
	require(data.sources.length === 520, `${label}: source rows are not 520`);

	const table = readJson<{
		specs: unknown[];
		rdap: unknown[];
		dns: unknown[];
	}>(path.join(repo, 'fixtures/status-specs.json'));
	require(
		table.specs.length === status && table.rdap.length === rdap && table.dns.length === dns,
		`${label}: data.js counts disagree with fixtures/status-specs.json`
	);
	const providerFile = readJson<{ specs: ProviderRule[] }>(
		path.join(repo, 'packages/core/src/adapters/provider-specs.json')
	);
	require(
		providerFile.specs.length === data.providers.length,
		`${label}: provider specs count disagrees with provider-specs.json`
	);
	require(
		rule === data.providers.length,
		`${label}: rule rows (${rule}) disagree with providers (${data.providers.length})`
	);
	const providerIds = new Set(data.providers.map((provider) => provider.id));
	for (const row of data.sources) {
		if (row.kind === 'rule') {
			require(providerIds.has(row.id), `${label}: rule row ${row.id} has no provider spec`);
		}
	}

	for (const pattern of requiredPatterns(data)) {
		require(patterns.has(pattern), `${label}: missing host permission ${pattern}`);
	}

	return manifest;
}

const chrome = await validateDir('chrome');
const firefox = await validateDir('firefox');
require(
	chrome.version === firefox.version,
	'Chrome and Firefox builds have different versions'
);
require(
	JSON.stringify(chrome.host_permissions) === JSON.stringify(firefox.host_permissions),
	'Chrome and Firefox host_permissions differ'
);
require(JSON.stringify(chrome.icons) === JSON.stringify(firefox.icons), 'icons differ');

if (errors.length) {
	for (const error of errors) console.error(`extension: ${error}`);
	process.exit(1);
}
console.log('extension: dist and dist-firefox validated');
