export const SITE = {
	url: 'https://namecada.com',
	name: 'Namecada',
	description:
		'Namecada is an open-source name availability checker that checks domains, usernames, package registries and Web3 names in one pass, with no account required.',
	logo: '/logo.png'
};

const repoUrl = import.meta.env.VITE_REPO_URL?.trim();
export const REPO = repoUrl || 'https://github.com/pxmr/namecada';
export const EXTENSION_ZIP = `${REPO}/releases/latest/download/namecada-extension.zip`;
export const FIREFOX_EXTENSION_ZIP = `${REPO}/releases/latest/download/namecada-firefox.zip`;
const appUrl = import.meta.env.VITE_APP_URL?.trim();
export const APP_URL = appUrl ? appUrl.replace(/\/+$/, '') : '';
export const SAME_AS = [REPO];

// Self-hosted Umami (existing edge stack). The website id is public; it only
// tells the tracker which site the event belongs to. Script is omitted when
// the id is empty (dev or preview).
export const ANALYTICS = {
	script: 'https://stats.unrom.com/script.js',
	websiteId: '244cbd7e-a9c0-41cf-bc27-60765c6c0792'
};

export const UPDATED = '2026-12-28';
export const CONTENT_UPDATED = '2026-12-28';
