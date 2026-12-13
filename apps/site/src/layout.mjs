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

export function header() {
	return `<header class="site-header">
	<a class="brand" href="/">${MARK}<span>Namecada</span></a>
</header>`;
}

// The footer is the site map: every page is linked here, and nowhere else.
const FOOTER = `<footer>
	<div class="footer-group">
		<p class="footer-title">Install</p>
		<a href="/android/">Android</a>
		<a href="/linux/">Linux</a>
		<a href="/macos/">macOS</a>
		<a href="/windows/">Windows</a>
		<a href="/extension/">Extension</a>
	</div>
	<div class="footer-group">
		<p class="footer-title">Project</p>
		<a href="/">Home</a>
		<a href="/download/">Downloads</a>
		<a href="/web/">Web</a>
		<a href="/about/">About</a>
	</div>
	<div class="footer-group">
		<p class="footer-title">Legal</p>
		<a href="/privacy/">Privacy</a>
		<a href="/legal/">Legal</a>
	</div>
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

export function body({ main }) {
	return `${header()}
${main}
${FOOTER}`;
}
