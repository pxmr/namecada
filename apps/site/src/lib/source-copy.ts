// Curated, human-reviewed copy for the initial indexable source pages.
// Every page combines this unique copy with the verified fixture metadata.
// Add a source only after checking its rules against the current source and
// writing a real, specific summary/rules/method/caveats block in
// ../content/source-copy.json.

import content from '../content/source-copy.json' with { type: 'json' };

export interface SourceCopy {
	sourceId: string;
	h1: string;
	summary: string;
	rules: string;
	method: string;
	caveats: string;
}

export const SOURCE_COPY = content.SOURCE_COPY as SourceCopy[];
export const MANUAL_CHECKS = content.MANUAL_CHECKS as Record<string, string>;
