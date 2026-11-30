<script>
	// Shared skeleton for every inner page:
	// "Back to calendar" (top left) · title · description · page body · source (bottom).
	import { resolve } from '$app/paths';
	import Back from '#lib/assets/Back.svelte';

	/**
	 * @type {{
	 *   title: string,
	 *   description?: string,
	 *   source?: { label: string, url: string } | null,
	 *   children?: import('svelte').Snippet
	 * }}
	 */
	const { title, description, source = null, children } = $props();
</script>

<article class="mx-auto flex max-w-3xl flex-col gap-6">
	<nav>
		<a
			href={resolve('/')}
			class="inline-flex items-center gap-2 text-md font-medium underline-offset-4 hover:underline"
		>
			<span aria-hidden="true" class="inline-flex"><Back /></span>
			Back to calendar
		</a>
	</nav>

	<header>
		<h1>{title}</h1>
		{#if description}<p class="text-xl">{description}</p>{/if}
	</header>

	{#if children}
		<div>{@render children()}</div>
	{/if}

	{#if source}
		<footer class="border-t border-current/15 pt-4 text-md">
			Source:
			<!-- external URL: nothing for resolve() to do -->
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={source.url} target="_blank" rel="noopener noreferrer" class="underline">
				{source.label}
			</a>
		</footer>
	{/if}
</article>
