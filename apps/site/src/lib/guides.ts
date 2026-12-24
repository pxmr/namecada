import { esc } from './layout';
import { UPDATED, CONTENT_UPDATED } from './constants';
import {
	organization,
	website,
	breadcrumbs,
	webPage,
	article,
	collectionPage,
	graph
} from './schema';

import GUIDES from '../content/guides.json' with { type: 'json' };

export { GUIDES };

export function guidePage(slug: string) {
	const guide = GUIDES.find((item) => item.slug === slug);
	if (!guide) return null;
	const path = `/guides/${guide.slug}`;
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Guides', path: '/guides' },
		{ name: guide.h1, path }
	];
	return {
		path,
		title: guide.title,
		description: guide.description,
		h1: esc(guide.h1),
		intro: `<p class="lead">${esc(guide.lead)}</p>`,
		breadcrumbs: crumbs,
		body: guide.body,
		ogType: 'article',
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			webPage({
				path,
				title: guide.title,
				description: guide.description,
				type: 'WebPage',
				updated: CONTENT_UPDATED,
				breadcrumb: true
			}),
			article({
				path,
				headline: guide.h1,
				description: guide.description,
				datePublished: CONTENT_UPDATED,
				dateModified: CONTENT_UPDATED
			})
		),
		updated: CONTENT_UPDATED
	};
}

export const GUIDE_SLUGS = GUIDES.map((guide) => guide.slug);

export function guidesHub() {
	const path = '/guides';
	const title = 'Guides to checking name availability | Namecada';
	const description =
		'Practical guides on domain, username and package-name availability, verdicts, privacy and AI-agent checks before you commit.';
	const crumbs = [
		{ name: 'Home', path: '/' },
		{ name: 'Guides', path }
	];
	const items = GUIDES.map((guide) => ({
		path: `/guides/${guide.slug}`,
		name: guide.h1
	}));
	return {
		path,
		title,
		description,
		h1: 'Name availability guides',
		intro:
			'<p class="lead">Practical answers to the questions that come up before you claim a name: how checks work, why results differ and what to verify yourself.</p>',
		breadcrumbs: crumbs,
		body: `<section class="content-section"><ul class="card-grid">${GUIDES.map(
			(guide) =>
				`<li class="card"><a href="/guides/${guide.slug}"><strong>${esc(guide.h1)}</strong><span>${esc(guide.description)}</span></a></li>`
		).join('')}</ul></section>`,
		schema: graph(
			organization(),
			website(),
			breadcrumbs(crumbs, path),
			collectionPage({
				path,
				title,
				description,
				items,
				updated: CONTENT_UPDATED,
				breadcrumb: true
			})
		),
		updated: CONTENT_UPDATED
	};
}
