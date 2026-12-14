// Dec 18 · Cerrado deforestation (INPE PRODES Cerrado, via TerraBrasilis).
// static/data/18/cerrado.json is built by scripts/build-day18.mjs.

export const FILE = 'data/18/cerrado.json';

/**
 * @typedef {{uf: string, name: string, km2: number, label: [number, number], v: number[], d: string}} State
 *   v: km² cleared in each period; km2: the state's area inside the Cerrado; label: where its name goes
 * @typedef {{id: string, name: string, uf: string, km2: number, v: number[], d: string}} Muni
 * @typedef {{size: [number, number], periods: string[], biome: {km2: number, d: string},
 *   states: State[], munis: Muni[]}} Data
 */

// the share of a municipality's Cerrado cleared in a year, %: bins and their colours, from the
// theme's cream (least), through its yellow, to its paprika (most); the steps between are blends
export const BINS = [0.1, 0.25, 0.5, 1, 2];
export const COLORS = ['#f1f3cf', '#f8dd93', '#ffc857', '#efa04b', '#e17f40', '#d36135'];
export const NONE = '#1c2c45'; // nothing cleared

// how long the map's colours and the slopes take to move to a new year, ms (the play step is longer)
export const EASE_MS = 550;
export const PLAY_MS = 800;
export const binOf = (/** @type {number} */ pct) => {
	let i = 0;
	while (i < BINS.length && pct >= BINS[i]) i++;
	return i;
};
export const colorOf = (/** @type {number} */ pct) => (pct > 0 ? COLORS[binOf(pct)] : NONE);

// the north-east frontier, where most clearing is now
export const MATOPIBA = ['MA', 'TO', 'PI', 'BA'];

export const fmt = (/** @type {number} */ v, d = 0) =>
	v
		.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
		.replace('-', '−');

/** a period as words: "2026", or "2001–02 (a year, on average)" */
export const periodLong = (/** @type {string} */ p) =>
	p.includes('–') ? `${p}, a year on average` : `the year to July ${p}`;
