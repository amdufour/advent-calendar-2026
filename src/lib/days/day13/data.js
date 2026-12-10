// Dec 13 · Lebanon abolishes the death penalty (Aug 2026), the 114th country to abolish it for all
// crimes. Two series on one timeline: the countries that have abolished it for all crimes, year by
// year since Venezuela in 1863 (Amnesty's abolition dates, today's countries), and the executions
// Amnesty recorded each year since 1980, split by country from 2015 (1980–2006 from the tables in
// Amnesty's 2006 and 2007 reports, which also give the abolitionist count as Amnesty had it then).
// Above the abolitions for all crimes, Amnesty's count of countries abolitionist in law or practice
// (no execution in 10 years or more), from its annual reports; each abolition is coloured by
// Amnesty's region.
// Every execution figure is a minimum: China (thousands a year), North Korea and Viet Nam and, some
// years, others appear only as "+", which Amnesty counts as 2. 1980–2008 totals include Amnesty's
// minimum figure for China; Amnesty stopped that in 2009.
import { csvParse } from 'd3-dsv';

const DIR = 'data/13/Death Penalty Abolition and Executions - ';
export const FILES = {
	abolition: `${DIR}Abolition.csv`,
	years: `${DIR}By year.csv`,
	executions: `${DIR}Executions.csv`,
	early: 'data/13/executions-1980-2006-amnesty.csv',
	practice: 'data/13/abolitionist-law-or-practice-amnesty.csv',
	regions: 'data/13/regions-amnesty.csv'
};
export const FIRST = 1863; // Venezuela
export const LAST = 2026;
export const SPLIT = 2015; // executions by country from here
export const EX_FIRST = 1980; // the first year of recorded executions
export const WITH_CHINA = 2008; // up to here, the totals include China's published minimum

/** Amnesty's regions, bottom to top in the stack: the earliest abolitionists first */
export const REGIONS = [
	{ key: 'Europe and Central Asia', name: 'Europe and Central Asia', color: 'var(--color-teal)' },
	{ key: 'Americas', name: 'Americas', color: 'var(--color-yellow)' },
	{ key: 'Africa', name: 'Sub-Saharan Africa', color: 'var(--color-caramel)' },
	{ key: 'Asia-Pacific', name: 'Asia-Pacific', color: 'var(--color-lilac)' },
	{
		key: 'Middle East and North Africa',
		name: 'Middle East and North Africa',
		color: 'var(--color-grapefruit)'
	}
];

/** the executing countries with their own colour (the two that execute most); the rest together */
export const EXECUTORS = [
	{ key: 'Iran', name: 'Iran', color: 'var(--color-grapefruit)' },
	{ key: 'Saudi Arabia', name: 'Saudi Arabia', color: 'var(--color-yellow)' },
	{ key: 'OTHER', name: 'Other countries', color: 'var(--color-grey)' }
];

/**
 * @typedef {{country: string, note: string, region: string}} Abolition
 * @typedef {{country: string, n: number, plus: boolean, printed: string}} Execution
 * @typedef {{
 *   year: number, added: Abolition[], countries: number, note: string,
 *   executions: number | null, executing: number | null,
 *   byCountry: Execution[] | null, groups: Record<string, number> | null,
 *   over100: number | null, share100: string, then: number | null,
 *   byRegion: Record<string, number>, practice: number | null
 * }} Year
 */

const clean = (/** @type {string} */ s) => csvParse(s.replace(/^\uFEFF/, ''));

/**
 * @param {{
 *   abolition: string, years: string, executions: string, early: string,
 *   practice: string, regions: string
 * }} csv
 * @returns {Year[]}
 */
export function parse(csv) {
	/** the early years, from Amnesty's own tables of 2006–2007 */
	const early = new Map(clean(csv.early).map((r) => [+r.Year, r]));
	/** @type {Record<string, string>} */
	const notes = {};
	/** @type {Record<string, string>} the status at the end of 2025 */
	const status = {};
	for (const r of clean(csv.abolition)) {
		if (r.Note) notes[r.Country] = r.Note;
		status[r.Country] = r['Status end 2025 (Amnesty)'];
	}
	/** @type {Record<string, string>} */
	const regionOf = Object.fromEntries(clean(csv.regions).map((r) => [r.Country, r.Region]));
	/** abolitionist in law or practice, Amnesty's count at each year end (2007 not collected) */
	const practice = new Map(
		clean(csv.practice)
			.filter((r) => r['Abolitionist in law or practice'])
			.map((r) => [+r.Year, +r['Abolitionist in law or practice']])
	);
	/** @type {Record<string, number>} */
	const byRegion = Object.fromEntries(REGIONS.map((g) => [g.key, 0]));
	const exRows = clean(csv.executions).map((r) => ({
		year: +r.Year,
		country: r.Country === 'United States of America' ? 'United States' : r.Country,
		n: +r['Counted in Amnesty total'],
		plus: r['Minimum only (+)'] === 'Yes',
		printed: r['Recorded executions'] === '' ? '+' : r['As printed by Amnesty']
	}));
	return clean(csv.years).map((r) => {
		const year = +r.Year;
		const added = (r.Countries || '')
			.split(',')
			.map((c) => c.trim())
			.filter(Boolean)
			.map((country) => ({ country, note: notes[country] ?? '', region: regionOf[country] ?? '' }));
		for (const a of added) byRegion[a.region]++;
		// after Amnesty's last count: the countries that left retention since (Lebanon in 2026)
		let lp = practice.get(year) ?? null;
		if (lp === null && year === LAST && practice.has(LAST - 1))
			lp =
				/** @type {number} */ (practice.get(LAST - 1)) +
				added.filter((a) => status[a.country] === 'Retentionist').length;
		const rows = exRows.filter((e) => e.year === year).sort((a, b) => b.n - a.n);
		/** @type {Record<string, number> | null} */
		let groups = null;
		if (rows.length) {
			groups = Object.fromEntries(EXECUTORS.map((g) => [g.key, 0]));
			for (const e of rows) {
				const k = EXECUTORS.some((g) => g.key === e.country) ? e.country : 'OTHER';
				groups[k] += e.n;
			}
		}
		const e = early.get(year);
		const total = r['Recorded executions (Amnesty total)'] || e?.['Recorded executions'];
		const executing = r['Executing countries'] || e?.['Executing countries'];
		return {
			year,
			added,
			countries: +r['Cumulative abolitionist (all crimes)'],
			note: r.Note,
			executions: total ? +total : null,
			executing: executing ? +executing : null,
			byCountry: rows.length
				? rows.map(({ country, n, plus, printed }) => ({ country, n, plus, printed }))
				: null,
			groups,
			over100: e?.['Countries with over 100 executions']
				? +e['Countries with over 100 executions']
				: null,
			share100: e?.['Share of executions in those countries'] ?? '',
			then: e?.['Abolitionist for all crimes (Amnesty at year end)']
				? +e['Abolitionist for all crimes (Amnesty at year end)']
				: null,
			byRegion: { ...byRegion },
			practice: lp
		};
	});
}

/** "a", "a and b", "a, b and c" */
export const list = (/** @type {string[]} */ c) =>
	c.length < 2 ? c.join('') : `${c.slice(0, -1).join(', ')} and ${c.at(-1)}`;

export const fmt = (/** @type {number} */ n) => n.toLocaleString('en-US');
