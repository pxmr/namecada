import { robots } from '#lib/render.mjs';

export const prerender = true;

export function GET() {
	return new Response(robots(), {
		headers: { 'Content-Type': 'text/plain' }
	});
}
