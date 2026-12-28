// The site renders from the frozen inventory: fixtures/sources.json is the
// source metadata, fixtures/inventory.json is the set of ids that have a
// provider. Neither is edited here; `npm run inventory` regenerates the second.

import path from 'node:path';
import { readFileSync } from 'node:fs';

import { REPO } from './constants';
import { categoryOf, CATEGORY_META } from './categories';
import { resolveRelease } from './release';
import type {
	Catalogue,
	CorsRow,
	DnsSpec,
	RdapSpec,
	Release,
	RuleProvider,
	SiteData,
	SourceFixture,
	SourceRow,
	StatusSpec
} from './types';

// The site is built from apps/site, so the fixtures are two levels up; in the
// image the site lives at /site and the fixtures at /fixtures.
const FIXTURES = path.resolve(process.cwd(), '../../fixtures');

// The default release is the stable `releases/latest/download` alias set
// (see release.ts), so no network lookup runs at build time. The fallback
// points at the release page if a custom RELEASE_MANIFEST_URL lookup fails.
const latest = `${REPO}/releases/latest`;
const fallbackRelease: Release = {
	version: null,
	page: latest,
	universal: latest,
	arm64: latest,
	linux: latest,
	macos: latest,
	windows: latest,
	sums: latest,
	// If the manifest override fails, the buttons still open the release page.
	present: {
		universal: true,
		arm64: true,
		linux: true,
		macos: true,
		windows: true,
		sums: true
	}
};

let releasePromise: Promise<Release> | undefined;

async function getRelease(): Promise<Release> {
	releasePromise ??= resolveRelease().then((resolved) => resolved ?? fallbackRelease);
	return releasePromise;
}

function readJson<T>(name: string): T {
	return JSON.parse(readFileSync(path.join(FIXTURES, name), 'utf8')) as T;
}

export function catalogue(): Catalogue {
	const { sources } = readJson<{ sources: SourceFixture[] }>('sources.json');
	const checked = new Set<string>(readJson<{ checked: string[] }>('inventory.json').checked);
	const table = readJson<{
		specs?: StatusSpec[];
		web?: StatusSpec[];
		rdap?: RdapSpec[];
		dns?: DnsSpec[];
	}>('status-specs.json');
	const specs = new Map<string, StatusSpec>((table.specs ?? []).map((spec) => [spec.id, spec]));
	const rdap = new Map<string, RdapSpec>((table.rdap ?? []).map((row) => [row.id, row]));
	const corsRows = readJson<CorsRow[]>('cors.json');
	const cors = new Map<string, CorsRow>(corsRows.map((row) => [row.id, row]));

	const rows: SourceRow[] = sources.map((source) => ({
		...source,
		category: categoryOf(source),
		checked: checked.has(source.id),
		keyed: source.keyed === true,
		cors: cors.get(source.id)?.verdict ?? null,
		spec: specs.get(source.id) ?? null,
		rdap: rdap.get(source.id) ?? null
	}));

	const count = (predicate: (row: SourceRow) => boolean) => rows.filter(predicate).length;
	const corsCounts = corsRows.reduce<Record<string, number>>((acc, row) => {
		const verdict = row.verdict;
		acc[verdict] = (acc[verdict] ?? 0) + 1;
		return acc;
	}, {});
	const byCategory = CATEGORY_META.map((meta) => ({
		...meta,
		total: count((row) => row.category === meta.id),
		checked: count((row) => row.category === meta.id && row.checked)
	}));

	return {
		rows,
		byId: new Map(rows.map((row) => [row.id, row])),
		byCategory,
		corsCounts,
		corsRows,
		total: rows.length,
		checked: count((row) => row.checked),
		keyed: count((row) => !row.checked && row.keyed),
		missing: count((row) => !row.checked && !row.keyed),
		status: specs.size,
		specsCount: specs.size,
		rdapCount: rdap.size,
		dnsCount: (table.dns ?? []).length,
		tlds: [...rdap.values()].map((row) => row.tld),
		web: readableCount()
	};
}

function readableCount(): number {
	const { sources } = readJson<{ sources: SourceFixture[] }>('sources.json');
	const table = readJson<{
		specs?: StatusSpec[];
		web?: StatusSpec[];
		rdap?: RdapSpec[];
		rules?: RuleProvider[];
	}>('status-specs.json');
	const sourceIds = new Set<string>(sources.map((source) => source.id));
	const readable = new Set<string>(
		readJson<CorsRow[]>('cors.json')
			.filter((row) => row.verdict === 'readable')
			.map((row) => row.id)
	);
	const seen = new Set<string>();
	let web = 0;
	for (const row of table.rdap ?? []) {
		if (!readable.has(row.id) || !sourceIds.has(row.id) || seen.has(row.id)) continue;
		seen.add(row.id);
		web += 1;
	}
	for (const spec of [...(table.specs ?? []), ...(table.web ?? [])]) {
		if (!readable.has(spec.id) || !sourceIds.has(spec.id) || seen.has(spec.id)) continue;
		seen.add(spec.id);
		web += 1;
	}
	for (const rule of table.rules ?? []) {
		if (!readable.has(rule.id) || !sourceIds.has(rule.id) || seen.has(rule.id)) continue;
		seen.add(rule.id);
		web += 1;
	}
	return web;
}

export async function load(): Promise<SiteData> {
	const cat = catalogue();
	const release = await getRelease();
	const count = (predicate: (row: SourceRow) => boolean) => cat.rows.filter(predicate).length;
	return {
		total: cat.total,
		checked: cat.checked,
		keyed: cat.keyed,
		missing: cat.missing,
		status: cat.status,
		specsCount: cat.specsCount,
		rdapCount: cat.rdapCount,
		dnsCount: cat.dnsCount,
		tlds: cat.tlds,
		corsCounts: cat.corsCounts,
		web: cat.web,
		byCategory: cat.byCategory,
		packageCount: count((row) => row.category === 'packages' && row.checked),
		handleCount: count((row) => row.category === 'handles' && row.checked),
		web3Count: count((row) => row.category === 'web3' && row.checked),
		release
	};
}
