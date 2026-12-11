// Dec 17 · Terrorism deaths at their lowest since 2007. Institute for Economics & Peace, Global
// Terrorism Index 2026. The page loads one file, built by scripts/build-day17.mjs from the GTI
// files kept private in data-raw/17/: deaths, injuries and hostages a year, worldwide and in
// six countries.

export const FILE = 'data/17/terrorism.json';

/** the victims, from the baseline down: shades of grapefruit, the deaths strongest */
export const KINDS = [
	{ key: 'deaths', name: 'Deaths', verb: 'killed', color: '#f87575' },
	{ key: 'injuries', name: 'Injuries', verb: 'injured', color: '#fba39c' },
	{ key: 'hostages', name: 'Hostages', verb: 'taken hostage', color: '#fdd2cc' }
];

/**
 * @typedef {{year: number, deaths: number, injuries: number | null, hostages: number | null,
 *   countries: number | null}} Year  injuries, hostages: null before 2011 (deaths read off the
 *   report's chart)
 * @typedef {{iso: string, name: string, peak: number, peakYear: number, last: number,
 *   deaths: number[], injuries: number[], hostages: number[]}} Country  peak, last: deaths;
 *   the series: one a year from `first`
 * @typedef {{first: number, years: Year[], countries: Country[]}} Data
 */

const nf = new Intl.NumberFormat('en-US');
/** @param {number} v */
export const fmt = (v) => nf.format(Math.round(v)).replace(/^-/, '−');
/** a change, %: a true minus sign, a decimal under 1 point from −100% */
export const pct = (/** @type {number} */ from, /** @type {number} */ to) => {
	const p = (100 * (to - from)) / from;
	const s = p > -99.5 || p === -100 ? Math.round(p) : Math.round(p * 10) / 10;
	return `${s > 0 ? '+' : '−'}${Math.abs(s)}%`;
};
