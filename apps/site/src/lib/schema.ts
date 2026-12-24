// Shared JSON-LD builders. Keep every value true to what is visible on the
// page: no fake ratings/reviews, no FAQPage rich-result markup, no invented
// author profiles.

import { SITE, REPO, SAME_AS } from './constants';
import type { Breadcrumb, ListLink } from './types';

const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;
const APP_ID = `${SITE.url}/#app`;

export function organization() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: SITE.name,
		url: SITE.url,
		logo: {
			'@type': 'ImageObject',
			url: `${SITE.url}${SITE.logo}`,
			width: 512,
			height: 512
		},
		description: SITE.description,
		sameAs: SAME_AS,
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'support',
			email: 'namecada@proton.me'
		}
	};
}

export function website() {
	return {
		'@type': 'WebSite',
		'@id': SITE_ID,
		url: SITE.url,
		name: SITE.name,
		description: SITE.description,
		inLanguage: 'en',
		publisher: { '@id': ORG_ID }
	};
}

export function webApplication({
	sources = 580,
	checked = 520
}: { sources?: number; checked?: number } = {}) {
	return {
		'@type': 'WebApplication',
		'@id': APP_ID,
		name: `${SITE.name} name availability checker`,
		url: `${SITE.url}/`,
		description: SITE.description,
		applicationCategory: 'BusinessApplication',
		operatingSystem: 'Android',
		isAccessibleForFree: true,
		offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
		featureList: [
			'Check domains, usernames, package registries and Web3 names in one pass',
			`${checked} checked sources across ${sources} listed namespaces`,
			'Checks run on your device with no account',
			'Honest available, taken, unknown and invalid verdicts'
		],
		publisher: { '@id': ORG_ID }
	};
}

export function breadcrumbs(items: Breadcrumb[], path: string) {
	return {
		'@type': 'BreadcrumbList',
		'@id': `${SITE.url}${path}#breadcrumb`,
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: `${SITE.url}${item.path}`
		}))
	};
}

export function webPage({
	path,
	title,
	description,
	type = 'WebPage',
	updated,
	breadcrumb
}: {
	path: string;
	title: string;
	description: string;
	type?: string;
	updated?: string;
	breadcrumb?: boolean;
}) {
	return {
		'@type': type,
		'@id': `${SITE.url}${path}#webpage`,
		url: `${SITE.url}${path}`,
		name: title,
		description,
		inLanguage: 'en',
		isPartOf: { '@id': SITE_ID },
		about: { '@id': ORG_ID },
		...(updated ? { dateModified: updated } : {}),
		...(breadcrumb ? { breadcrumb: { '@id': `${SITE.url}${path}#breadcrumb` } } : {})
	};
}

export function collectionPage({
	path,
	title,
	description,
	items,
	updated,
	breadcrumb
}: {
	path: string;
	title: string;
	description: string;
	items: ListLink[];
	updated?: string;
	breadcrumb?: boolean;
}) {
	return {
		...webPage({
			path,
			title,
			description,
			type: 'CollectionPage',
			updated,
			breadcrumb
		}),
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: items.length,
			itemListElement: items.map((item, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				url: `${SITE.url}${item.path}`,
				name: item.name
			}))
		}
	};
}

export function article({
	path,
	headline,
	description,
	datePublished,
	dateModified,
	author = { '@type': 'Organization', name: SITE.name, url: SITE.url },
	image
}: {
	path: string;
	headline: string;
	description: string;
	datePublished: string;
	dateModified: string;
	author?: Record<string, unknown>;
	image?: string;
}) {
	return {
		'@type': 'Article',
		'@id': `${SITE.url}${path}#article`,
		headline,
		description,
		datePublished,
		dateModified,
		author,
		image: image ? `${SITE.url}${image}` : `${SITE.url}/banner.png`,
		publisher: { '@id': ORG_ID },
		mainEntityOfPage: `${SITE.url}${path}`,
		inLanguage: 'en'
	};
}

export function graph(...nodes: unknown[]) {
	return {
		'@context': 'https://schema.org',
		'@graph': nodes.filter(Boolean)
	};
}

export function serializeJsonLd(value: unknown): string {
	return JSON.stringify(value).replace(/</g, '\\u003c');
}

export { ORG_ID, SITE_ID, APP_ID, REPO };
