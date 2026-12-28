// Shared shapes for the build-time page data, fixtures and browser checker.

export type CategoryId = 'domains' | 'handles' | 'packages' | 'web3';

export interface CategoryMeta {
	id: CategoryId;
	label: string;
	hub: string;
}

export interface Breadcrumb {
	name: string;
	path: string;
}

export interface ListLink {
	name: string;
	path: string;
}

export interface SitePage {
	path: string;
	title: string;
	description: string;
	h1?: string;
	intro?: string;
	body?: string;
	main?: string;
	mainClass?: string;
	checker?: CategoryId | 'all' | null;
	breadcrumbs?: Breadcrumb[];
	noindex?: boolean;
	robots?: string | null;
	ogType?: string;
	ogImage?: string;
	schema?: unknown;
	updated?: string;
	categoryCount?: unknown;
}

export interface SourceFixture {
	id: string;
	platform: string;
	platformName: string;
	nameTemplate?: string;
	url?: string;
	urlTemplate: string;
	paid: boolean;
	minLength: number;
	maxLength: number;
	keyed?: boolean;
	note?: string;
	chars?: string;
	caseSensitive?: boolean;
}

export interface StatusSpec {
	id: string;
	accept?: string;
	available: number[];
	taken: number[];
	request: string;
}

export interface RdapSpec {
	id: string;
	base: string;
	tld: string;
}

export interface DnsSpec {
	id: string;
	host: string;
}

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

export interface CorsRow {
	id: string;
	platform?: string;
	verdict: string;
	detail?: string;
}

export interface SourceRow extends SourceFixture {
	category: CategoryId;
	checked: boolean;
	keyed: boolean;
	cors: string | null;
	spec: StatusSpec | null;
	rdap: RdapSpec | null;
}

export interface CategorySummary extends CategoryMeta {
	total: number;
	checked: number;
}

export interface Release {
	version: string | null;
	page: string;
	universal: string;
	arm64: string;
	linux: string;
	macos: string;
	windows: string;
	sums: string;
	present: Record<string, boolean>;
}

export interface Catalogue {
	rows: SourceRow[];
	byId: Map<string, SourceRow>;
	byCategory: CategorySummary[];
	corsCounts: Record<string, number>;
	corsRows: CorsRow[];
	total: number;
	checked: number;
	keyed: number;
	missing: number;
	status: number;
	specsCount: number;
	rdapCount: number;
	dnsCount: number;
	tlds: string[];
	web: number;
}

export interface SiteData {
	total: number;
	checked: number;
	keyed: number;
	missing: number;
	status: number;
	specsCount: number;
	rdapCount: number;
	dnsCount: number;
	tlds: string[];
	corsCounts: Record<string, number>;
	web: number;
	byCategory: CategorySummary[];
	packageCount: number;
	handleCount: number;
	web3Count: number;
	release: Release;
}
