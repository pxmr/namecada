import { error } from '@sveltejs/kit';
import { alternativePage, ALTERNATIVE_SLUGS } from '#lib/alternatives.mjs';

export function entries() {
	return ALTERNATIVE_SLUGS.map((slug) => ({ slug }));
}

export function load({ params }) {
	const page = alternativePage(params.slug);
	if (!page) error(404, 'Not found');
	return { page };
}
