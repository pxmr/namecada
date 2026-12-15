// The site renders from the frozen inventory: fixtures/sources.json is the
// source metadata, fixtures/inventory.json is the set of ids that have a
// provider. Neither is edited here; `npm run inventory` regenerates the second.

import path from 'node:path';
import { readFileSync } from 'node:fs';

import { REPO } from './constants.mjs';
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

export async function load() {
	const { sources } = readJson('sources.json');
	const checked = new Set(readJson('inventory.json').checked);
	const table = readJson('status-specs.json');
	const status = new Set(table.specs.map((spec) => spec.id));
	const sourceIds = new Set(sources.map((source) => source.id));
	const readable = new Set(
		readJson('cors.json')
			.filter((row) => row.verdict === 'readable')
			.map((row) => row.id)
	);

	// The browser checker is the status table plus RDAP, filtered by the CORS
	// audit. Keep the count here so the home page does not load the checker.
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

	const rows = sources.map((source) => ({
		...source,
		checked: checked.has(source.id),
		keyed: source.keyed === true
	}));

	const count = (predicate) => rows.filter(predicate).length;
	const release = await getRelease();
	return {
		total: rows.length,
		checked: count((row) => row.checked),
		keyed: count((row) => !row.checked && row.keyed),
		missing: count((row) => !row.checked && !row.keyed),
		status: status.size,
		web,
		release
	};
}
