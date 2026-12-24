import { pageFor } from '#lib/render';

export async function load() {
	return { page: await pageFor('/package-name-checker') };
}
