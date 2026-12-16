import { error } from '@sveltejs/kit';
import { researchPage, RESEARCH_SLUGS } from '#lib/research.mjs';

export function entries() {
	return RESEARCH_SLUGS.map((slug) => ({ slug }));
}

export function load({ params }) {
	const page = researchPage(params.slug);
	if (!page) error(404, 'Not found');
	return { page };
}
