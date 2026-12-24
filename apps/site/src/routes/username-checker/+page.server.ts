import { pageFor } from '#lib/render';

export async function load() {
	return { page: await pageFor('/username-checker') };
}
