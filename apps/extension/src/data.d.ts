// Generated at build time into dist/data.js from fixtures/status-specs.json and
// fixtures/sources.json; this is the matching type surface for src/app.ts.

export interface ExtensionSource {
	platformName: string;
	urlTemplate: string;
	minLength: number;
	maxLength: number;
	chars: string;
	caseSensitive: boolean;
}

export interface ExtensionSpec {
	id: string;
	request: string;
	available: number[];
	taken: number[];
	accept?: string;
	source: ExtensionSource;
}

export const total: number;
export const checked: number;
export const sources: ExtensionSpec[];
