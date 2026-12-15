import { load as siteData } from '#lib/data.mjs';

export async function load() {
	const data = await siteData();
	return { web: data.web, checked: data.checked };
}
