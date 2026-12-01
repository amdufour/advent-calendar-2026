// Dec 2 · Child marriage: women aged 20–24 first married by age 18, by country.
// Source CSV: Our World in Data (static/data/2/women-married-by-age-18.csv), plus rows added
// by hand from newer surveys (see the sources in stories.js). A survey spanning two years is
// labelled with its end year, as in the OWID data (India NFHS-5 2019–21 → 2021):
//   Ethiopia 2025: 32%   (UNICEF Ethiopia press release)
//   Nepal 2025:    28%   (Nepal MICS 2024–25, UNICEF Nepal press release, Oct 2026)
//   India 2024:    20.1% (NFHS-6 2023–24, as reported by OneIndia)
import { csvParse } from 'd3-dsv';

const VALUE = 'Women who were first married by age 18 (% of women ages 20-24)';
const REGION = 'World region according to OWID';

/** Highlighted by default: countries with a 2025 survey (Libya and Singapore also have
 * one, but child marriage there was already near zero) */
export const FOCUS = ['Ethiopia', 'Nepal', 'Bangladesh'];

/** Target gap between a country's two surveys, in years */
export const TARGET_GAP = 10;

/**
 * Of the survey years before `to`, the one closest to TARGET_GAP years earlier (the more
 * recent one on a tie). Used by both the slopes and the map, so they always agree.
 * @param {number[]} earlier ascending years before `to` (at least one)
 * @param {number} to
 */
export function pairedYear(earlier, to) {
	const off = (y) => Math.abs(to - y - TARGET_GAP);
	return earlier.reduce((best, y) =>
		off(y) < off(best) || (off(y) === off(best) && y > best) ? y : best
	);
}

/**
 * One slope per country with at least two surveys: its latest survey, and the earlier
 * survey closest to TARGET_GAP years before it (the more recent one on a tie).
 * Aggregates (World, income groups, World Bank regions: no world region in the file)
 * are left out.
 * @param {string} text
 * @returns {{country: string, from: number, to: number, a: number, b: number}[]}
 */
export function parseSlopes(text) {
	const by = new Map();
	for (const r of csvParse(text)) {
		// countries have a world region; aggregates (World, income groups, World Bank regions) don't
		const isAggregate = !r[REGION];
		if (isAggregate || r[VALUE] === '') continue;
		if (!by.has(r.Entity)) by.set(r.Entity, new Map());
		by.get(r.Entity).set(Number(r.Year), Number(r[VALUE]));
	}
	const slopes = [];
	for (const [country, surveys] of by) {
		const years = [...surveys.keys()].sort((x, y) => x - y);
		if (years.length < 2) continue;
		const to = years.at(-1);
		const from = pairedYear(years.slice(0, -1), to);
		slopes.push({ country, from, to, a: surveys.get(from), b: surveys.get(to) });
	}
	return slopes.sort((s, t) => s.country.localeCompare(t.country));
}

/** Years of the world slope: the same ~10-year gap as the countries */
export const WORLD_YEARS = [2015, 2025];

/**
 * World slope from the UN SDG Global Database series (UNICEF estimates, every 5 years):
 * static/data/2/world-married-by-age-18.csv
 * @param {string} text
 * @returns {{country: string, from: number, to: number, a: number, b: number} | null}
 */
export function parseWorld(text) {
	const byYear = new Map(csvParse(text).map((r) => [Number(r.Year), Number(r[VALUE])]));
	const [from, to] = WORLD_YEARS;
	if (!byYear.has(from) || !byYear.has(to)) return null;
	return { country: 'World', from, to, a: byYear.get(from), b: byYear.get(to) };
}

/** A survey counts on the map for this many years after it was run */
export const MAX_AGE = 10;

/**
 * Every country's surveys, for the map: ISO3 code → name and [year, value] pairs (ascending).
 * @param {string} text
 * @returns {Map<string, {name: string, surveys: [number, number][]}>}
 */
export function parseSurveys(text) {
	const by = new Map();
	for (const r of csvParse(text)) {
		if (!r[REGION] || r[VALUE] === '') continue;
		if (!by.has(r.Code)) by.set(r.Code, { name: r.Entity, surveys: [] });
		by.get(r.Code).surveys.push([Number(r.Year), Number(r[VALUE])]);
	}
	for (const c of by.values()) c.surveys.sort((a, b) => a[0] - b[0]);
	return by;
}

/**
 * A country's latest survey up to `year`, if it's at most MAX_AGE years old, with the
 * earlier survey it's compared to (same pairing as the slopes: closest to TARGET_GAP years
 * before), or null when it's the country's first survey.
 * @param {{surveys: [number, number][]} | undefined} country
 * @returns {{year: number, value: number, prev: {year: number, value: number} | null} | null}
 */
export function surveyAt(country, year) {
	if (!country) return null;
	const upTo = country.surveys.filter(([y]) => y <= year);
	if (!upTo.length) return null;
	const [fy, fv] = upTo.at(-1);
	if (year - fy > MAX_AGE) return null;
	const earlier = upTo.slice(0, -1);
	if (!earlier.length) return { year: fy, value: fv, prev: null };
	const py = pairedYear(
		earlier.map(([y]) => y),
		fy
	);
	return { year: fy, value: fv, prev: { year: py, value: earlier.find(([y]) => y === py)[1] } };
}

export const fmt = (v) => `${v.toFixed(1)}%`;
