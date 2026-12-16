import { load as siteData } from '#lib/data.mjs';

export async function load() {
	return await siteData();
}
