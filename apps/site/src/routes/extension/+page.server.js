import { pageFor } from '#lib/render.mjs';

export function load() {
	return { page: pageFor('/extension/') };
}
