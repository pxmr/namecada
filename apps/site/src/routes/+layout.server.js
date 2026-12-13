import { setRelease } from '#lib/data.mjs';
import { resolveRelease } from '#lib/release.mjs';

let pending;

async function ensureRelease() {
	pending ??= resolveRelease().then((release) => {
		setRelease(release);
	});
	await pending;
}

export async function load() {
	await ensureRelease();
	return {};
}
