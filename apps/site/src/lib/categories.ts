// One source category truth shared by the web checker, the catalogue and the
// generated source pages.

import type { CategoryId, CategoryMeta } from './types';

export const CATEGORY_META: CategoryMeta[] = [
	{ id: 'domains', label: 'Domains', hub: '/domain-name-checker' },
	{ id: 'handles', label: 'Usernames', hub: '/username-checker' },
	{ id: 'packages', label: 'Packages', hub: '/package-name-checker' },
	{ id: 'web3', label: 'Web3', hub: '/web3-name-checker' }
];

// The small package group keeps the results page useful without inventing a
// taxonomy for every provider: domains, package names, everything else.
export const PACKAGES = new Set([
	'npm',
	'pypi',
	'crates',
	'nuget',
	'rubygems',
	'hex',
	'hex-user',
	'pub',
	'homebrew',
	'cpan',
	'firefox',
	'jsr',
	'openvsx',
	'racket-packages',
	'visual-studio-marketplace',
	'pypi-orgs',
	'homebrew-cask',
	'jenkins-plugins',
	'modrinth',
	'quay-org',
	'scoop',
	'zenodo-communities',
	'alire',
	'macports'
]);

// Blockchain naming systems are their own category so the TLD list stays pure
// and these don't masquerade as social handles.
export const WEB3 = new Set([
	'ens',
	'sns',
	'hns',
	'namecoin',
	'lens',
	'farcaster',
	'algorand-nfd',
	'ton-dns'
]);

export function categoryOf(source: { id: string; platform: string }): CategoryId {
	if (WEB3.has(source.id)) return 'web3';
	if (source.platform === 'domains') return 'domains';
	return PACKAGES.has(source.id) ? 'packages' : 'handles';
}

export const CATEGORIES = [
	{ id: 'popular', label: 'Popular' },
	...CATEGORY_META,
	{ id: 'all', label: 'All' }
];
