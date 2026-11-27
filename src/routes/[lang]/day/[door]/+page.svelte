<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { isUnlocked, resolveToday, openDate } from '#lib/data/doors.js';
	import { THEME_COLORS } from '#lib/village/encoding.js';

	const { data } = $props();
	const d = $derived(data.door);

	/** @type {Date | null} */
	let mounted = $state(false);
	onMount(() => (mounted = true));
	const today = $derived(mounted ? resolveToday(page.url) : null);
	const open = $derived(today ? isUnlocked(d, today) : false);
	const fmt = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
</script>

<article class="mx-auto max-w-3xl space-y-4">
	<a href={resolve('/[...path]', { path: data.lang })} class="text-md underline"
		>← Back to the village</a
	>

	<p class="flex items-center gap-2 text-md">
		<span class="inline-block size-3 rounded-full" style:background={THEME_COLORS[d.theme]}></span>
		December {d.day} · {d.theme}
	</p>

	{#if today && !open}
		<h1 class="text-3xl font-semibold">Not yet!</h1>
		<p>This house opens on {fmt.format(openDate(d))}.</p>
	{:else if open}
		<h1 class="text-3xl font-semibold">{d.subject}</h1>
		<p class="text-xl">{d.headline}</p>
		<div class="grid h-80 place-items-center rounded-lg border border-dashed text-slate-500">
			Visualization coming soon
		</div>
		{#if d.caution}<p class="text-md text-slate-600"><strong>Caution:</strong> {d.caution}</p>{/if}
	{/if}
</article>
