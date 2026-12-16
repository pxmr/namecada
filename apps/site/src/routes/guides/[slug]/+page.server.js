import { error } from '@sveltejs/kit';
import { guidePage, GUIDE_SLUGS } from '#lib/guides.mjs';

export function entries() {
	return GUIDE_SLUGS.map((slug) => ({ slug }));
}

export function load({ params }) {
	const page = guidePage(params.slug);
	if (!page) error(404, 'Not found');
	return { page };
}
