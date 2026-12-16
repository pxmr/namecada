// The site renders from the frozen inventory: fixtures/sources.json is the
// source metadata, fixtures/inventory.json is the set of ids that have a
// provider. Neither is edited here; `npm run inventory` regenerates the second.

import path from 'node:path';
import { readFileSync } from 'node:fs';

import { REPO } from './constants.mjs';
import { categoryOf, CATEGORY_META } from './categories.mjs';
import { resolveRelease } from './release.mjs';

// The site is built from apps/site, so the fixtures are two levels up; in the
// image the site lives at /site and the fixtures at /fixtures.
const FIXTURES = path.resolve(process.cwd(), '../../fixtures');

// The release lookup runs at build time and is memoized across prerendered
// pages; its fallback points at the release page so a failed lookup still
// links somewhere useful.
const latest = `${REPO}/releases/latest`;
const fallbackRelease = {
	version: null,
	page: latest,
	universal: latest,
	arm64: latest,
	linux: latest,
	macos: latest,
	windows: latest,
	sums: latest,
	// If the build-time lookup fails, the buttons still open the release page.
	present: {
		universal: true,
		arm64: true,
		linux: true,
		macos: true,
		windows: true,
		sums: true
	}
};

let releasePromise;

async function getRelease() {
	releasePromise ??= resolveRelease().then((resolved) => resolved ?? fallbackRelease);
	return releasePromise;
}

function readJson(name) {
	return JSON.parse(readFileSync(path.join(FIXTURES, name), 'utf8'));
}

export function catalogue() {
	const { sources } = readJson('sources.json');
	const checked = new Set(readJson('inventory.json').checked);
	const table = readJson('status-specs.json');
	const specs = new Map((table.specs ?? []).map((spec) => [spec.id, spec]));
	const rdap = new Map((table.rdap ?? []).map((row) => [row.id, row]));
	const corsRows = readJson('cors.json');
	const cors = new Map(corsRows.map((row) => [row.id, row]));

	const rows = sources.map((source) => ({
		...source,
		category: categoryOf(source),
		checked: checked.has(source.id),
		keyed: source.keyed === true,
		cors: cors.get(source.id)?.verdict ?? null,
		spec: specs.get(source.id) ?? null,
		rdap: rdap.get(source.id) ?? null
	}));

	const count = (predicate) => rows.filter(predicate).length;
	const corsCounts = corsRows.reduce((acc, row) => {
		acc[row.verdict] = (acc[row.verdict] ?? 0) + 1;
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
		tlds: [...rdap.values()].map((row) => row.tld),
		web: readableCount()
	};
}

function readableCount() {
	const { sources } = readJson('sources.json');
	const table = readJson('status-specs.json');
	const sourceIds = new Set(sources.map((source) => source.id));
	const readable = new Set(
		readJson('cors.json')
			.filter((row) => row.verdict === 'readable')
			.map((row) => row.id)
	);
	const seen = new Set();
	let web = 0;
	for (const row of table.rdap ?? []) {
		if (!readable.has(row.id) || !sourceIds.has(row.id) || seen.has(row.id)) continue;
		seen.add(row.id);
		web += 1;
	}
	for (const spec of table.specs) {
		if (!readable.has(spec.id) || !sourceIds.has(spec.id) || seen.has(spec.id)) continue;
		seen.add(spec.id);
		web += 1;
	}
	return web;
}

export async function load() {
	const cat = catalogue();
	const release = await getRelease();
	const count = (predicate) => cat.rows.filter(predicate).length;
	return {
		total: cat.total,
		checked: cat.checked,
		keyed: cat.keyed,
		missing: cat.missing,
		status: cat.status,
		specsCount: cat.specsCount,
		rdapCount: cat.rdapCount,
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
