// Small index helpers kept separate from source-pages.ts so hub pages and
// route builders can list source pages without importing the full builder
// graph in a cycle.

import { SOURCE_COPY } from './source-copy';
import { categoryOf } from './categories';
import { catalogue } from './data';
import type { CategoryId } from './types';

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

export function sourcePagesByCategory(category: CategoryId) {
	return SOURCE_PAGE_INDEX.filter((item) => item.category === category);
}
