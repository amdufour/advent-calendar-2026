<script>
	// Shared skeleton for every inner page:
	// "Back to calendar" (top left) · title · description · page body · source (bottom).
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Back from '#lib/assets/Back.svelte';
	import Weather from '#lib/village/Weather.svelte';
	import { resolveToday, seasonProgress } from '#lib/data/doors.js';

	/**
	 * @type {{
	 *   title: string,
	 *   description?: string,
	 *   source?: { label: string, url: string } | { label: string, url: string }[] | null,
	 *   children?: import('svelte').Snippet
	 * }}
	 */
	const { title, description, source = null, children } = $props();

	// one source or several, shown at the bottom
	const sources = $derived(source ? [source].flat() : []);

	// Description markup: [words](--colour-variable) becomes a pill in that colour, so a
	// headline can name what the chart shows in the chart's colours. Rendered as text only.
	// An optional second variable sets the text colour: [coal](--color-mauve-dark --ink)
	const PILL = /\[([^\]]+)\]\((--[\w-]+)(?:\s+(--[\w-]+))?\)/g;
	// A blank line in the description ("\n\n") starts a new paragraph.
	function parse(text) {
		const out = [];
		let last = 0;
		for (const m of text.matchAll(PILL)) {
			if (m.index > last) out.push({ text: text.slice(last, m.index) });
			const end = m.index + m[0].length;
			// punctuation right after a pill stays on its line
			const after = text.slice(end).match(/^[.,;:!?)]+/)?.[0] ?? '';
			out.push({ text: m[1], color: `var(${m[2]})`, ink: m[3] ? `var(${m[3]})` : null, after });
			last = end + after.length;
		}
		if (last < text.length) out.push({ text: text.slice(last) });
		return out;
	}
	const paragraphs = $derived(
		description ? description.split(/\n\s*\n/).map((p) => parse(p.trim())) : []
	);

	// Same night sky and weather as the calendar shows today (rain early in December,
	// snow later). Worked out in the browser, from the visitor's own date.
	let progress = $state(0);
	onMount(() => (progress = seasonProgress(resolveToday(page.url))));
</script>

<Weather {progress} behind />

<!-- Straight on the night sky, at least one screen tall (minus the layout's p-6):
     the content stretches, the source sits at the bottom.
     Colours for content on the sky (the calendar's cream ink and navy panels):
     --ink text and strong marks · --ink-soft secondary text · --panel tooltips and boxes ·
     --gap the dark line between touching shapes -->
<article
	class="relative z-10 container flex min-h-[calc(100svh-3rem)] flex-col text-(--ink)"
	style="--ink: #f3efe6; --ink-soft: rgb(243 239 230 / 0.68); --panel: rgb(15 31 56 / 0.82); --gap: #0f1f38;"
>
	<nav>
		<!-- on hover, arrow and label slide left together, back towards the calendar -->
		<a href={resolve('/')} class="back inline-flex items-center gap-2 text-sm font-medium">
			<span aria-hidden="true" class="inline-flex"><Back /></span>
			Back to calendar
		</a>
	</nav>

	<header>
		<h1>{title}</h1>
		{#if description}
			<div class="my-2.5 flex max-w-[88ch] flex-col gap-2 text-md md:text-lg">
				{#each paragraphs as parts, p (p)}
					<p class="m-0">
						{#each parts as part, i (i)}{#if part.color}<span class="whitespace-nowrap"
									><span class="pill" style:background={part.color} style:color={part.ink}
										>{part.text}</span
									>{part.after}</span
								>{:else}{part.text}{/if}{/each}
					</p>
				{/each}
			</div>
		{/if}
	</header>

	{#if children}
		<div class="flex min-h-0 flex-1 flex-col">{@render children()}</div>
	{/if}

	{#if sources.length}
		<footer class="border-t border-current/15 pt-4 text-sm leading-7">
			{sources.length > 1 ? 'Sources:' : 'Source:'}
			{#each sources as s, i (s.url)}
				{#if i > 0}<span aria-hidden="true">&nbsp;·</span>{/if}
				<!-- external URL: nothing for resolve() to do -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={s.url} target="_blank" rel="noopener noreferrer" class="underline">{s.label}</a>
			{/each}
		</footer>
	{/if}
</article>

<style>
	.pill {
		display: inline-block;
		padding: 1px 6px 3px;
		border-radius: 4px;
		color: var(--color-base);
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		letter-spacing: 0.5px;
	}
	.back {
		transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}
	.back:hover,
	.back:focus-visible {
		transform: translateX(-6px);
	}
	@media (prefers-reduced-motion: reduce) {
		.back {
			transition: none;
		}
		.back:hover,
		.back:focus-visible {
			transform: none;
		}
	}
</style>
