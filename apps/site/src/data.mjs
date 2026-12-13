// The site renders from the frozen inventory: fixtures/sources.json is the
// source metadata, fixtures/inventory.json is the set of ids that have a
// provider. Neither is edited here; `npm run inventory` regenerates the second.

import { readFileSync } from 'node:fs';

const FIXTURES = new URL('../../../fixtures/', import.meta.url);

export const SITE = {
	url: 'https://namecada.com',
	name: 'Namecada'
};

const CHARS = {
	ldh: 'letters, digits and hyphens',
	underscore: 'letters, digits, hyphens and underscores',
	handle: 'letters, digits, hyphens, underscores and dots'
};

function readJson(name) {
	return JSON.parse(readFileSync(new URL(name, FIXTURES), 'utf8'));
}

export function load() {
	const { sources } = readJson('sources.json');
	const checked = new Set(readJson('inventory.json').checked);

	const rows = sources
		.map((source) => {
			const status = checked.has(source.id) ? 'checked' : source.keyed ? 'keyed' : 'missing';
			return { ...source, checked: status === 'checked', status };
		})
		.sort(
			(a, b) =>
				a.platformName.localeCompare(b.platformName, 'en', { sensitivity: 'base' }) ||
				a.id.localeCompare(b.id)
		);

	const count = (status) => rows.filter((row) => row.status === status).length;
	return {
		rows,
		total: rows.length,
		checked: count('checked'),
		keyed: count('keyed'),
		missing: count('missing')
	};
}

export function statusLabel(status) {
	if (status === 'checked') return 'Checked';
	if (status === 'keyed') return 'Needs a key';
	return 'Not checked';
}

export function charsLabel(chars) {
	return CHARS[chars] ?? CHARS.ldh;
}

export function lengthLabel(source) {
	if (!source.minLength && !source.maxLength) return 'No documented limit';
	if (source.minLength && source.maxLength)
		return `${source.minLength}–${source.maxLength} characters`;
	if (source.maxLength) return `Up to ${source.maxLength} characters`;
	return `At least ${source.minLength} characters`;
}

export function template(source) {
	return source.nameTemplate ?? '%s';
}
