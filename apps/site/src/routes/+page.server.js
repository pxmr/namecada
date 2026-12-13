import { load as siteData } from '#lib/data.mjs';

export function load() {
	const data = siteData();
	return { web: data.web, checked: data.checked };
}
