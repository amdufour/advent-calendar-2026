// Dec 15 · Bangladesh's girls stay in school. UNESCO Institute for Statistics and GEM Report,
// VIEW (Visualizing Indicators of Education for the World): out-of-school rates by level and sex,
// 2000 to 2024, modelled estimates. The classroom shows the share of girls of lower-secondary
// school age who are in school: 100 less the out-of-school rate.
import { csvParse } from 'd3-dsv';

export const FILE = 'data/15/Bangladesh Girls Out of School (VIEW) - Bangladesh.csv';

/**
 * @typedef {{year: number, girls: number, boys: number}} Year  in school, % (100 less out of
 *   school), lower secondary
 */

/** @param {string} csv @returns {Year[]} */
export function parse(csv) {
	return csvParse(csv.replace(/^\uFEFF/, '')).map((r) => ({
		year: +r.Year,
		girls: 100 - +r['Lower secondary: girls (%)'],
		boys: 100 - +r['Lower secondary: boys (%)']
	}));
}

/** a seeded random number generator, so the classroom is the same on every visit */
export function random(seed = 7) {
	return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
