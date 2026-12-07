// Dec 9 · EU wind and solar beat fossil fuels: the EU's electricity generation by source,
// 2000–2025 (Ember, yearly), as shares of the year's total.
import { csvParse } from 'd3-dsv';

export const FILE =
	'data/9/ember_yearly_electricity-generation - All electricity sources - EU - breakdown.csv';

/**
 * The sources, left to right in each bar: renewables in greens from the left (wind and solar
 * first, the story's pair), nuclear in the middle (neither: a hatch), fossil fuels in greys
 * from the right (coal at the far end)
 */
export const SOURCES = [
	{ key: 'Wind', group: 'renewable', color: '#dcebaa' },
	{ key: 'Solar', group: 'renewable', color: '#b4d47a' },
	{ key: 'Hydro', group: 'renewable', color: '#7fb06a' },
	{ key: 'Bioenergy', group: 'renewable', color: '#5b8f5f' },
	{ key: 'Other renewables', group: 'renewable', color: '#3f6e52' },
	{ key: 'Nuclear', group: 'nuclear', color: null },
	{ key: 'Other fossil', group: 'fossil', color: '#a5a29c' },
	{ key: 'Gas', group: 'fossil', color: '#d8d5cf' },
	{ key: 'Coal', group: 'fossil', color: '#75726d' }
];

/**
 * @typedef {{
 *   year: number, total: number,
 *   parts: {key: string, share: number, twh: number, x0: number, x1: number}[],
 *   windSolar: number, fossil: number, renewable: number
 * }} Year
 */

/** @param {string} csv @returns {Year[]} */
export function parse(csv) {
	/** @type {Map<number, Record<string, {share: number, twh: number}>>} */
	const by = new Map();
	for (const r of csvParse(csv.replace(/^\uFEFF/, ''))) {
		const year = +r.date;
		const e = by.get(year) ?? {};
		e[r.series] = { share: +r.generation_share_pct, twh: +r.generation_twh };
		by.set(year, e);
	}
	return [...by.entries()]
		.sort((a, b) => a[0] - b[0])
		.map(([year, e]) => {
			let x0 = 0;
			const parts = SOURCES.map((s) => {
				const { share, twh } = e[s.key] ?? { share: 0, twh: 0 };
				const p = { key: s.key, share, twh, x0, x1: x0 + share };
				x0 += share;
				return p;
			});
			const sum = (/** @type {string} */ g) =>
				parts
					.filter((p) => SOURCES.find((s) => s.key === p.key)?.group === g)
					.reduce((t, p) => t + p.share, 0);
			return {
				year,
				total: e['Total generation']?.twh ?? 0,
				parts,
				windSolar: (e.Wind?.share ?? 0) + (e.Solar?.share ?? 0),
				fossil: sum('fossil'),
				renewable: sum('renewable')
			};
		});
}

/** 30.2 → "30%", 0.25 → "0.3%", 9.26 → "9.3%" */
export const pct = (/** @type {number} */ v) =>
	v >= 10 ? `${Math.round(v)}%` : `${v.toFixed(1)}%`;
/** 2797.43 → "2,797 TWh" */
export const twh = (/** @type {number} */ v) =>
	`${v >= 100 ? Math.round(v).toLocaleString('en') : v.toFixed(1)} TWh`;
