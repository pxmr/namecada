// Shared chrome. Every page is a string so the whole site can be generated
// from one inventory; Vite still owns the stylesheet and the build.

import { SITE } from './data.mjs';

export function esc(value) {
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

const MARK = `<svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
	<defs>
		<mask id="lens">
			<rect width="24" height="24" fill="black" />
			<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" fill="white" />
			<g transform="translate(6.5 6.5) scale(0.5)" fill="none" stroke="black" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.34-4.34" />
			</g>
		</mask>
	</defs>
	<rect width="24" height="24" fill="currentColor" mask="url(#lens)" />
</svg>`;

function navLink(href, label, active) {
	const current = active ? ' aria-current="page"' : '';
	return `<a href="${href}"${current}>${label}</a>`;
}

export function header(section) {
	return `<header class="site-header">
	<a class="brand" href="/">${MARK}<span>Namecada</span></a>
	<nav aria-label="Site">
		${navLink('/sources/', 'Sources', section === 'sources')}
		${navLink('/download/', 'Download', section === 'download')}
		${navLink('/how/', 'How it works', section === 'how')}
	</nav>
</header>`;
}

const FOOTER = `<footer>
	<a href="https://github.com/pxmr/namecada">Source</a>
	<a href="https://github.com/pxmr/namecada/tree/main/docs">Documentation</a>
	<a href="https://github.com/pxmr/namecada/issues">Issues</a>
	<a href="/privacy/">Privacy</a>
</footer>`;

export function head({ title, description, path }) {
	const url = `${SITE.url}${path}`;
	const notFound = path.endsWith('404.html');
	return `<title>${esc(title)}</title>
	<meta name="description" content="${esc(description)}" />
	${notFound ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`}
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Namecada" />
	<meta property="og:url" content="${url}" />
	<meta property="og:title" content="${esc(title)}" />
	<meta property="og:description" content="${esc(description)}" />
	<meta property="og:image" content="${SITE.url}/banner.png" />
	<meta property="og:image:width" content="1280" />
	<meta property="og:image:height" content="640" />
	<meta property="og:image:alt" content="Namecada: check one name across domains, package registries and handles." />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="${SITE.url}/banner.png" />`;
}

export function body({ section, main }) {
	return `${header(section)}
${main}
${FOOTER}`;
}

// documentFor is used for pages that never pass through Vite's HTML pipeline
// (one per source) and by the dev server. `css` is the stylesheet link the
// build emitted, so the generated pages share the hashed asset.
export function documentFor(page, css) {
	return `<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<meta name="referrer" content="no-referrer" />
		<meta name="theme-color" content="#fbfaf8" media="(prefers-color-scheme: light)" />
		<meta name="theme-color" content="#100e0b" media="(prefers-color-scheme: dark)" />
		<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
		${css}
		${head(page)}
	</head>
	<body>
		${body(page)}
	</body>
</html>
`;
}
