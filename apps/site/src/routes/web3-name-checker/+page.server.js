import { pageFor } from '#lib/render.mjs';

export async function load() {
	return { page: await pageFor('/web3-name-checker') };
}
