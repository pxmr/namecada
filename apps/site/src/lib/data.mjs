// The site renders from the frozen inventory: fixtures/sources.json is the
// source metadata, fixtures/inventory.json is the set of ids that have a
// provider. Neither is edited here; `npm run inventory` regenerates the second.

import path from 'node:path';
import { readFileSync } from 'node:fs';

import { REPO } from './constants.mjs';

// The site is built from apps/site, so the fixtures are two levels up; in the
// image the site lives at /site and the fixtures at /fixtures.
const FIXTURES = path.resolve(process.cwd(), '../../fixtures');

// release is filled by the layout load before any page renders; its fallback
// points at the release page so a failed lookup still links somewhere useful.
let release = {
	version: null,
	page: `${REPO}/releases/latest`,
	universal: `${REPO}/releases/latest`,
	arm64: `${REPO}/releases/latest`
};

export function setRelease(resolved) {
	if (resolved) release = resolved;
}

function readJson(name) {
	return JSON.parse(readFileSync(path.join(FIXTURES, name), 'utf8'));
}

export function load() {
	const { sources } = readJson('sources.json');
	const checked = new Set(readJson('inventory.json').checked);
	const table = readJson('status-specs.json');
	const status = new Set(table.specs.map((spec) => spec.id));
	const rows = sources.map((source) => ({
		...source,
		checked: checked.has(source.id),
		keyed: source.keyed === true
	}));

	const count = (predicate) => rows.filter(predicate).length;
	return {
		total: rows.length,
		checked: count((row) => row.checked),
		keyed: count((row) => !row.checked && row.keyed),
		missing: count((row) => !row.checked && !row.keyed),
		status: status.size,
		release
	};
}
