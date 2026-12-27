<script lang="ts">
	import { page } from '$app/state';
	import Page from '#lib/Page.svelte';
	import { notFound } from '#lib/pages';
	import type { SitePage } from '#lib/types';

	const errorPage = $derived.by((): SitePage => {
		if (page.status === 404) return notFound();
		return {
			path: '/404',
			noindex: true,
			title: `Error ${page.status} | Namecada`,
			description: 'Something went wrong.',
			main: `<main id="main-content">
	<h1>Something went wrong</h1>
	<p>An unexpected error occurred (${page.status}). Try again, or start from one of these:</p>
	<div class="actions">
		<a class="button" href="/">Check a name</a>
		<a class="button secondary" href="/download">Download</a>
	</div>
</main>`
		};
	});
</script>

<Page page={errorPage} />
