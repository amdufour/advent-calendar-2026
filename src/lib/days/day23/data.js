// Dec 23 · Hunger falls in Southern Asia: undernourished people 2019–2025 and each subregion's
// change since 2021 (SOFI 2026).
import { csvParse } from 'd3-dsv';

const DIR = 'data/23/Global Hunger (SOFI 2026) - ';
export const FILES = {
	hungry: `${DIR}Undernourished (millions).csv`,
	share: `${DIR}Undernourishment ( ).csv`
};

/** a fall is teal, a rise grapefruit, everywhere on the page */
export const FALL = 'var(--color-teal)';
export const RISE = 'var(--color-grapefruit)';

const num = (/** @type {string | undefined} */ s) => {
	const v = parseFloat((s ?? '').replace(/,/g, ''));
	return Number.isFinite(v) ? v : null;
};
const rowsOf = (/** @type {string} */ text) => csvParse(text.replace(/^\uFEFF/, ''));

/**
 * One row per region, its values by year (null where the report gives none: n.r., <2.5, n.a.).
 * @typedef {{region: string, level: string, values: Map<number, number | null>}} Region
 */

/** @returns {Map<string, Region>} */
function regional(/** @type {string} */ text, /** @type {RegExp} */ col) {
	const rows = rowsOf(text);
	const cols = rows.columns
		.map((c) => ({ c, m: c.match(col) }))
		.filter((d) => d.m)
		.map((d) => ({ c: d.c, year: +(/** @type {RegExpMatchArray} */ (d.m)[1]) }));
	return new Map(
		rows.map((r) => [
			r.Region,
			{
				region: r.Region,
				level: r.Level,
				values: new Map(cols.map(({ c, year }) => [year, num(r[c])]))
			}
		])
	);
}

/** undernourished people, millions (2025 is a nowcast) */
export const parseHungry = (/** @type {string} */ t) => regional(t, /^(\d{4})\*?$/);
/** undernourishment, % of the population */
export const parseShare = (/** @type {string} */ t) => regional(t, /^(\d{4})\*?$/);
/**
 * The subregions that together make up the world in the undernourishment table, by their row
 * name. Eastern Asia and Northern America and Europe are under 2.5% and not reported, so they're
 * left out.
 */
export const SUBREGIONS = [
	{ key: 'Southern Asia', name: 'Southern Asia' },
	{ key: 'Sub-Saharan Africa', name: 'Sub-Saharan Africa' },
	{ key: 'Latin America', name: 'Latin America' },
	{ key: 'South-eastern Asia', name: 'South-eastern Asia' },
	{ key: 'Central Asia', name: 'Central Asia' },
	{ key: 'OCEANIA', name: 'Oceania' },
	{ key: 'Caribbean', name: 'Caribbean' },
	{ key: 'Northern Africa', name: 'Northern Africa' },
	{ key: 'Western Asia', name: 'Western Asia' }
];

export const fmt = (/** @type {number} */ v, d = 0) =>
	v
		.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
		.replace('-', '−');
/** a signed number */
export const signed = (/** @type {number} */ v, d = 1) =>
	`${v > 0 ? '+' : v < 0 ? '' : '±'}${fmt(v, d)}`;
/**
 * A horizontal bar as a path, square at its base and rounded at its data end: y, height, the
 * base x and the end x.
 */
export function hbar(
	/** @type {number} */ y,
	/** @type {number} */ h,
	/** @type {number} */ x0,
	/** @type {number} */ x1,
	r = 3
) {
	const w = Math.abs(x1 - x0);
	if (w < 0.5) return '';
	const rr = Math.min(r, w, h / 2);
	const s = x1 > x0 ? 1 : -1;
	return `M${x0},${y}H${x1 - s * rr}Q${x1},${y} ${x1},${y + rr}V${y + h - rr}Q${x1},${y + h} ${x1 - s * rr},${y + h}H${x0}Z`;
}

/** where the pointer is, for a tooltip kept on screen */
export const pointer = (/** @type {PointerEvent} */ e, /** @type {Element} */ el) => {
	const r = el.getBoundingClientRect();
	return { cx: e.clientX, cy: e.clientY, bx: r.left, by: r.top };
};
