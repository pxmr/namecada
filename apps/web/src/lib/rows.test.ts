import { describe, expect, it } from 'vitest';
import { byPlatformName, toLabel, type Row } from './rows';

describe('toLabel', () => {
	it('accepts a bare label', () => {
		expect(toLabel('  AceMa ')).toBe('acema');
		expect(toLabel('a-1-b')).toBe('a-1-b');
	});

	it('accepts dots and underscores inside a name', () => {
		expect(toLabel('acema.com')).toBe('acema.com');
		expect(toLabel('a_b.c-d')).toBe('a_b.c-d');
	});

	it('accepts any non-empty text and only rejects blank input', () => {
		expect(toLabel('a b')).toBe('a b');
		expect(toLabel('-abc')).toBe('-abc');
		expect(toLabel('@acema')).toBe('@acema');
		expect(toLabel('')).toBeNull();
		expect(toLabel('   ')).toBeNull();
	});
});

describe('byPlatformName', () => {
	const row = (platformName: string, url = `https://${platformName.toLowerCase()}`): Row => ({
		id: platformName,
		platform: 'example',
		platformName,
		name: 'acema',
		url,
		status: 'taken',
		paid: false
	});

	it('ignores punctuation and digits', () => {
		const rows = [row('9GAG'), row('GitHub'), row('.ai'), row('About.me')];
		expect(rows.sort(byPlatformName).map((r) => r.platformName)).toEqual([
			'About.me',
			'.ai',
			'9GAG',
			'GitHub'
		]);
	});

	it('folds case so a lowercase name sorts under its letter', () => {
		const rows = [row('Zenn'), row('npm'), row('GitHub')];
		expect(rows.sort(byPlatformName).map((r) => r.platformName)).toEqual(['GitHub', 'npm', 'Zenn']);
	});

	it('breaks equal keys on the display name, then on the URL', () => {
		const sameName = [
			row('Hex', 'https://hex.pm/users/acema'),
			row('Hex', 'https://hex.pm/packages/acema')
		];
		expect(sameName.sort(byPlatformName).map((r) => r.url)).toEqual([
			'https://hex.pm/packages/acema',
			'https://hex.pm/users/acema'
		]);

		const sameKey = [row('ai'), row('.ai')];
		expect(sameKey.sort(byPlatformName).map((r) => r.platformName)).toEqual(['.ai', 'ai']);
	});
});
