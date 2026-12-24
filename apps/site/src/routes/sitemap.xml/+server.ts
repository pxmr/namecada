import { sitemap } from '#lib/render';

export const prerender = true;

export function GET() {
	return new Response(sitemap(), {
		headers: { 'Content-Type': 'application/xml' }
	});
}
