<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { isUnlocked, resolveToday, openDate } from '#lib/data/doors.js';
	import InnerPage from '#lib/components/InnerPage.svelte';
	import NotYetHouse from '#lib/components/NotYetHouse.svelte';
	import { THEME_COLORS } from '#lib/village/encoding.js';
	import { DAYS } from '#lib/days/index.js';

	const { data } = $props();
	const d = $derived(data.door);
	// Only present once the server has released this door (see +page.server.js)
	const content = $derived(data.content);

	let mounted = $state(false);
	onMount(() => (mounted = true));
	const today = $derived(mounted ? resolveToday(page.url) : null);

	// Locked if the server withheld it, or if it isn't yet that day where the visitor is.
	// While released content waits for the local date check, nothing is shown.
	const status = $derived(
		!content ? 'locked' : !today ? 'pending' : isUnlocked(d, today) ? 'open' : 'locked'
	);

	const fmt = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });
</script>

{#if status === 'locked'}
	<InnerPage title="Not yet!" description={`This house opens on ${fmt.format(openDate(d))}.`}>
		<NotYetHouse color={THEME_COLORS[d.theme] ?? '#ddd'} day={d.day} />
	</InnerPage>
{:else if status === 'open'}
	<InnerPage title={content.subject} description={content.headline} source={content.source}>
		{#if DAYS[d.day]}
			{#await DAYS[d.day]() then { default: Day }}
				<Day />
			{/await}
		{:else}
			<div
				class="grid h-80 place-items-center rounded-lg border border-dashed border-current/30 text-(--ink-soft)"
			>
				Visualization coming soon
			</div>
		{/if}
	</InnerPage>
{/if}
