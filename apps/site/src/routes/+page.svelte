<script>
	import { REPO } from '#lib/constants.mjs';
	import PageHead from '#lib/PageHead.svelte';

	let { data } = $props();
</script>

<PageHead
	title="Check a name across the open web | Namecada"
	description={`Check a name across domain registries, package registries and usernames. ${data.web} sources run in your browser; the app checks all ${data.checked}.`}
	path="/"
/>

<main class="home">
	<section class="home-intro">
		<h1>Check a name across the open web.</h1>
		<p class="lede">
			Domains, package registries and usernames. {data.web} sources checked in your browser; the app checks
			all {data.checked}.
		</p>
	</section>

	<ul class="points">
		<li>
			<strong>Every source documented</strong>
			<span>Each request and the rule behind its verdict are public.</span>
		</li>
		<li>
			<strong>On your device</strong>
			<span>No account and no server between you and the source.</span>
		</li>
		<li>
			<strong>Open source</strong>
			<span>MIT or Apache-2.0; the whole project is on GitHub.</span>
		</li>
	</ul>

	<section class="home-apps">
		<h2>Get the full checker</h2>
		<div class="products">
			<a class="product" href="/android/">
				<strong>Android</strong>
				<span>All {data.checked} sources on the phone</span>
			</a>
			<a class="product" href="/download/">
				<strong>Desktop</strong>
				<span>Linux, macOS and Windows</span>
			</a>
			<a class="product" href="/extension/">
				<strong>Extension</strong>
				<span>Status-only sources in the browser, prototype</span>
			</a>
		</div>
	</section>

	<p class="home-project">
		Open project: <a href="/about/">about</a> ·
		<a href={REPO}>GitHub</a>
	</p>
</main>
