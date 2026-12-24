import { robots } from '#lib/render';

export const prerender = true;

export function GET() {
	return new Response(robots(), {
		headers: { 'Content-Type': 'text/plain' }
	});
}
