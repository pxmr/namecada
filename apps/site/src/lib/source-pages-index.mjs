// Small index helpers kept separate from source-pages.mjs so hub pages and
// route builders can list source pages without importing the full builder
// graph in a cycle.

import { SOURCE_COPY } from './source-copy.mjs';
import { categoryOf } from './categories.mjs';
import { catalogue } from './data.mjs';

export const SOURCE_PAGE_SLUGS = SOURCE_COPY.map((copy) => copy.sourceId.replaceAll('.', '-'));

export const SOURCE_PAGE_INDEX = SOURCE_COPY.map((copy) => {
	const row = catalogue().byId.get(copy.sourceId);
	return {
		slug: copy.sourceId.replaceAll('.', '-'),
		sourceId: copy.sourceId,
		h1: copy.h1,
		summary: copy.summary,
		category: row ? categoryOf(row) : null,
		platformName: row?.platformName ?? copy.sourceId
	};
});

export function sourcePagesByCategory(category) {
	return SOURCE_PAGE_INDEX.filter((item) => item.category === category);
}
