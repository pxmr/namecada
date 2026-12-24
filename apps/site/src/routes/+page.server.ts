import { load as siteData } from '#lib/data';

export async function load() {
	return await siteData();
}
