<script>
	// A select for the filter bar. With a mouse or trackpad: a button and a styled list
	// (keyboard: arrows, Home/End, Enter or Space to pick, Escape to close, typing a letter
	// jumps to it). On touch screens: the native select, so phones keep their own picker.
	import { onMount, tick } from 'svelte';

	/**
	 * @type {{
	 *   options: {value: string, label: string}[],
	 *   value: string,
	 *   label: string,
	 *   icon?: import('svelte').Snippet
	 * }}
	 * icon: an optional icon drawn before the chosen option (e.g. a sort icon)
	 */
	let { options, value = $bindable(), label, icon } = $props();
	const uid = $props.id();

	let fine = $state(false); // a precise pointer: use the styled list
	onMount(() => {
		const mq = matchMedia('(pointer: fine)');
		fine = mq.matches;
		const change = () => (fine = mq.matches);
		mq.addEventListener('change', change);
		return () => mq.removeEventListener('change', change);
	});

	let open = $state(false);
	let active = $state(0); // the option highlighted while the list is open
	/** @type {HTMLButtonElement | undefined} */
	let button = $state();
	/** @type {HTMLUListElement | undefined} */
	let list = $state();

	const current = $derived(options.find((o) => o.value === value) ?? options[0]);

	async function show() {
		if (open) return;
		active = Math.max(
			0,
			options.findIndex((o) => o.value === value)
		);
		open = true;
		await tick(); // the list is drawn: keys go to it from now on
		list?.focus();
	}
	function close(refocus = true) {
		open = false;
		if (refocus) button?.focus();
	}
	function choose(/** @type {number} */ i) {
		value = options[i].value;
		close();
	}
	function onButtonKey(/** @type {KeyboardEvent} */ e) {
		if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
			e.preventDefault();
			show();
		}
	}
	function onListKey(/** @type {KeyboardEvent} */ e) {
		const n = options.length;
		if (e.key === 'ArrowDown') active = (active + 1) % n;
		else if (e.key === 'ArrowUp') active = (active - 1 + n) % n;
		else if (e.key === 'Home') active = 0;
		else if (e.key === 'End') active = n - 1;
		else if (e.key === 'Enter' || e.key === ' ') choose(active);
		else if (e.key === 'Escape') close();
		else if (e.key === 'Tab') close(false);
		else if (e.key.length === 1) {
			// jump to the next option starting with that letter
			const k = e.key.toLowerCase();
			for (let j = 1; j <= n; j++) {
				const i = (active + j) % n;
				if (options[i].label.toLowerCase().startsWith(k)) {
					active = i;
					break;
				}
			}
		} else return;
		e.preventDefault();
	}
	function outside(/** @type {PointerEvent} */ e) {
		if (open && !(/** @type {Element} */ (e.target).closest?.(`[data-dropdown="${uid}"]`)))
			close(false);
	}
</script>

<svelte:window onpointerdown={outside} />

{#snippet chevron()}
	<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" class="chevron">
		<path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" />
	</svg>
{/snippet}

{#if fine}
	<div class="relative max-sm:w-full" data-dropdown={uid}>
		<button
			bind:this={button}
			type="button"
			class="field trigger max-sm:w-full max-sm:justify-between"
			aria-haspopup="listbox"
			aria-expanded={open}
			aria-controls="{uid}-list"
			aria-label="{label}: {current.label}"
			onclick={() => (open ? close() : show())}
			onkeydown={onButtonKey}
		>
			{#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
			<span>{current.label}</span>
			{@render chevron()}
		</button>
		{#if open}
			<ul
				bind:this={list}
				id="{uid}-list"
				role="listbox"
				tabindex="-1"
				aria-label={label}
				aria-activedescendant="{uid}-{active}"
				class="menu"
				onkeydown={onListKey}
			>
				{#each options as o, i (o.value)}
					<li
						id="{uid}-{i}"
						role="option"
						aria-selected={o.value === value}
						class:active={i === active}
						onpointerenter={() => (active = i)}
						onclick={() => choose(i)}
						onkeydown={() => {}}
					>
						<span class="check" aria-hidden="true">
							{#if o.value === value}
								<!-- Bootstrap Icons "check" -->
								<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
									<path
										d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z"
									/>
								</svg>
							{/if}
						</span>
						{o.label}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
{:else}
	<label class="relative inline-flex items-center max-sm:w-full">
		<span class="sr-only">{label}</span>
		{#if icon}<span class="icon over" aria-hidden="true">{@render icon()}</span>{/if}
		<select bind:value class="field native max-sm:w-full" class:with-icon={icon}>
			{#each options as o (o.value)}
				<option value={o.value}>{o.label}</option>
			{/each}
		</select>
		{@render chevron()}
	</label>
{/if}

<style>
	.field {
		background: var(--panel);
		border: 1px solid rgb(243 239 230 / 0.2);
		border-radius: 6px;
		padding: 6px 10px;
		color: var(--ink);
	}
	.field:focus-visible,
	.menu:focus-visible {
		outline: 2px solid var(--color-pistachio);
		outline-offset: 1px;
	}
	/* the button: label, then the chevron with room on its right */
	.trigger {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding-right: 12px;
		cursor: pointer;
	}
	.icon {
		display: inline-flex;
		margin-right: -4px;
		color: var(--ink-soft);
	}
	/* on the native select: drawn over it, on the left, with room kept for it */
	.icon.over {
		position: absolute;
		left: 10px;
		pointer-events: none;
	}
	.native.with-icon {
		padding-left: 32px;
	}
	.trigger:hover {
		border-color: rgb(243 239 230 / 0.4);
	}
	.chevron {
		color: var(--ink-soft);
		transition: transform 0.15s;
	}
	.trigger[aria-expanded='true'] .chevron {
		transform: rotate(180deg);
	}
	/* native select (touch): its own arrow hidden, ours drawn over it, room kept for it */
	.native {
		appearance: none;
		padding-right: 34px;
	}
	.native option {
		background: #0f1f38;
	}
	label .chevron {
		position: absolute;
		right: 12px;
		pointer-events: none;
	}
	.menu {
		position: absolute;
		z-index: 30;
		top: calc(100% + 4px);
		right: 0;
		min-width: 100%;
		margin: 0;
		padding: 4px;
		list-style: none;
		white-space: nowrap;
		background: #13264a;
		border: 1px solid rgb(243 239 230 / 0.16);
		border-radius: 8px;
		box-shadow: 0 10px 28px rgb(0 0 0 / 0.45);
	}
	.menu li {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 6px 14px 6px 8px;
		border-radius: 5px;
		color: var(--ink);
		cursor: pointer;
	}
	.menu li.active {
		background: rgb(243 239 230 / 0.1);
	}
	/* a fixed slot, so labels line up whether or not they're checked */
	.check {
		display: inline-flex;
		width: 16px;
		height: 16px;
		flex-shrink: 0;
		color: var(--color-pistachio);
	}
</style>
