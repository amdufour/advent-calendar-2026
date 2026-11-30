// Series, colours and data loading for Dec 1 (renewables overtake coal).
import { csvParse } from 'd3-dsv';

export const RENEWABLES = ['Hydro', 'Wind', 'Solar', 'Bioenergy', 'Other renewables'];
export const OTHERS = ['Gas', 'Nuclear', 'Other fossil'];
/** Lines on the chart and top-level cells of the Voronoi */
export const SERIES = ['Renewables', 'Coal', ...OTHERS];

// On the night sky: renewables pistachio, coal mauve, the other sources mist
export const COLORS = {
	Renewables: 'var(--color-pistachio)',
	Coal: 'var(--color-mauve-dark)',
	Gas: 'var(--color-mist)',
	Nuclear: 'var(--color-mist)',
	'Other fossil': 'var(--color-mist)'
};

/** Text in a series' colour (the end labels): same as the lines */
export const LABEL_COLORS = COLORS;

/** Line chart margins (shared so the Voronoi panel can sit inside the plot).
 * top leaves room for the y-axis label; right is a fallback until the end labels are measured. */
export const MARGIN = { top: 36, right: 104, bottom: 32, left: 40 };

/** Offset of the end labels from the last data point */
export const LABEL_OFFSET = 10;

/**
 * Room the line-end labels need on the right: their widest name or value, measured
 * in the page's fonts (call in the browser, once fonts are ready).
 */
export function endLabelRoom(rows) {
	const ctx = document.createElement('canvas').getContext('2d');
	const last = rows.at(-1);
	let widest = 0;
	for (const key of SERIES) {
		const bold = key === 'Renewables' || key === 'Coal';
		ctx.font = `${bold ? 700 : 500} 13px 'IBM Plex Sans', sans-serif`;
		widest = Math.max(widest, ctx.measureText(key).width);
		ctx.font = `400 12px 'IBM Plex Mono', monospace`;
		widest = Math.max(widest, ctx.measureText(fmt(last[key])).width);
	}
	return Math.ceil(LABEL_OFFSET + widest + 2);
}

export const fmt = (v) => `${v.toFixed(1)}%`;

/**
 * World generation shares by year, renewables summed into one series.
 * @param {string} text CSV from Ember (static/data/1_generation_share_grouped.csv)
 * @returns {Record<string, number>[]} ascending by year
 */
export function parseShares(text) {
	const byYear = new Map();
	for (const r of csvParse(text)) {
		if (r.entity !== 'World' || r.is_aggregate_series === 'true') continue;
		const year = Number(r.date);
		if (!byYear.has(year)) byYear.set(year, { year });
		byYear.get(year)[r.series] = Number(r.generation_share_pct);
	}
	const rows = [...byYear.values()].sort((a, b) => a.year - b.year);
	for (const row of rows) row.Renewables = RENEWABLES.reduce((s, k) => s + (row[k] ?? 0), 0);
	return rows;
}

/** Where the renewables line first crosses above coal (interpolated between two years). */
export function crossing(rows) {
	for (let i = 1; i < rows.length; i++) {
		const a = rows[i - 1];
		const b = rows[i];
		const da = a.Renewables - a.Coal;
		const db = b.Renewables - b.Coal;
		if (da < 0 && db >= 0) {
			const t = -da / (db - da);
			return {
				year: b.year,
				x: a.year + t,
				y: a.Coal + (b.Coal - a.Coal) * t
			};
		}
	}
	return null;
}
