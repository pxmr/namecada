import { error } from '@sveltejs/kit';
import { sourcePage, SOURCE_PAGE_SLUGS } from '#lib/source-pages.mjs';

export function entries() {
	return SOURCE_PAGE_SLUGS.map((id) => ({ id }));
}

export function load({ params }) {
	const page = sourcePage(params.id);
	if (!page) error(404, 'Not found');
	return { page };
}
