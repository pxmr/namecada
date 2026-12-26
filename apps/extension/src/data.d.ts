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

interface BaseSpec {
	id: string;
	source: ExtensionSource;
}

export interface StatusSpec extends BaseSpec {
	kind: 'status';
	request: string;
	available: number[];
	taken: number[];
	accept?: string;
}

export interface RdapSpec extends BaseSpec {
	kind: 'rdap';
	tld: string;
	base: string;
}

export interface DnsSpec extends BaseSpec {
	kind: 'dns';
	host: string;
}

export type ExtensionSpec = StatusSpec | RdapSpec | DnsSpec;

export const total: number;
export const checked: number;
export const sources: ExtensionSpec[];
