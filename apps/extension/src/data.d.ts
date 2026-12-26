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

export interface RuleSpec extends BaseSpec {
	kind: 'rule';
}

export type ExtensionSpec = StatusSpec | RdapSpec | DnsSpec | RuleSpec;

export interface RuleRequest {
	method: string;
	url: string;
	accept?: string;
	follow?: boolean;
	body?: string;
	headers?: Record<string, string>;
}

export interface RuleLabelTest {
	in?: string[];
	minLength?: number;
	maxLength?: number;
	allowed?: string;
	requireLetter?: boolean;
	contains?: string;
}

export type RuleCondition =
	| { all: RuleCondition[] }
	| { any: RuleCondition[] }
	| { not: RuleCondition }
	| { status: { step: number; eq?: number; in?: number[] } }
	| { json: { step: number; path: string; op: string; value?: unknown } }
	| { body: { step: number; op: string; value: string } }
	| { title: { step: number; op: string; value: string } }
	| { ogTitle: { step: number; op: string; value: string } }
	| { url: { step: number; op: string; value: string } }
	| { redirect: { step: number } }
	| { label: RuleLabelTest };

export interface RuleOutcome {
	status: string;
	detail?: string;
	url?: string;
}

export interface RuleProvider {
	id: string;
	requests: RuleRequest[];
	rules: { when?: RuleCondition; outcome: RuleOutcome }[];
}

export const total: number;
export const checked: number;
export const providers: RuleProvider[];
export const sources: ExtensionSpec[];
