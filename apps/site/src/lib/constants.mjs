export const SITE = {
	url: 'https://namecada.com',
	name: 'Namecada',
	description:
		'Namecada checks whether a name is available as a domain, a username, a package name or a Web3 name, in one pass, with checks that run on your device.',
	logo: '/logo.png'
};

export const REPO = 'https://github.com/pxmr/namecada';
export const SAME_AS = [REPO];

// Self-hosted Umami (existing edge stack). The website id is public; it only
// tells the tracker which site the event belongs to. Script is omitted when
// the id is empty (dev or preview).
export const ANALYTICS = {
	script: 'https://stats.unrom.com/script.js',
	websiteId: '244cbd7e-a9c0-41cf-bc27-60765c6c0792'
};

export const UPDATED = '2026-12-15';
