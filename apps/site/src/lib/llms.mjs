import { SITE, REPO } from './constants.mjs';
import { SOURCE_PAGE_INDEX } from './source-pages-index.mjs';
import { GUIDES } from './guides.mjs';
import { ALTERNATIVE_SLUGS } from './alternatives.mjs';
import { RESEARCH_SLUGS } from './research.mjs';

export function llmsText() {
	const lines = [
		`# ${SITE.name}`,
		`> ${SITE.description}`,
		'',
		'## Checkers',
		`- [Name availability checker](${SITE.url}/): one pass across domains, usernames, packages and Web3 names.`,
		`- [Domain name checker](${SITE.url}/domain-name-checker): RDAP-backed domain availability across supported TLDs.`,
		`- [Username checker](${SITE.url}/username-checker): handles across social, developer and creator platforms.`,
		`- [Package name checker](${SITE.url}/package-name-checker): npm, PyPI, crates.io, NuGet, RubyGems, Hex, pub.dev, JSR, Homebrew and more.`,
		`- [Web3 name checker](${SITE.url}/web3-name-checker): ENS, SNS, Handshake, Namecoin, Lens, Farcaster, NFD and TON DNS.`,
		'',
		'## Catalogues and comparisons',
		`- [Source catalogue](${SITE.url}/sources): all 580 listed namespaces, 520 checked providers, rules and browser reachability.`,
		`- [Alternatives](${SITE.url}/alternatives): dated comparisons with other name checkers.`,
		`- [Guides](${SITE.url}/guides): how checks work, verdicts and registrability caveats.`,
		`- [Research](${SITE.url}/research): source coverage report and 2026 ChatGPT citation audit.`,
		`- [About](${SITE.url}/about): entity definition, verdict semantics, coverage and limits.`,
		`- [Privacy](${SITE.url}/privacy): cookieless analytics, no checked names sent to Namecada.`,
		'',
		'## Source pages',
		...SOURCE_PAGE_INDEX.map((item) => `- [${item.h1}](${SITE.url}/sources/${item.slug})`),
		'',
		'## Selected guides',
		...GUIDES.map((guide) => `- [${guide.h1}](${SITE.url}/guides/${guide.slug})`),
		'',
		'## Agent integration',
		`- [Namecada MCP server](${SITE.url}/mcp): local-first stdio MCP server for assistants and coding agents.`,
		`- [Press kit](${SITE.url}/press): boilerplate and asset links.`,
		`- [Changelog](${SITE.url}/changelog): releases and site changes.`,
		`- [Repository](${REPO}): source code, fixtures and license.`,
		'',
		`Comparison slugs: ${ALTERNATIVE_SLUGS.join(', ')}. Research slugs: ${RESEARCH_SLUGS.join(', ')}.`,
		''
	];
	return lines.join('\n');
}
