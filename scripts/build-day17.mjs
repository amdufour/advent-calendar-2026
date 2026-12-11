// Dec 17 · Builds static/data/17/terrorism.json, the only file the page loads, from the Global
// Terrorism Index 2026 files kept private in data-raw/17/ (IEP's licence: the data file may not
// be passed on; charts with credit are the use to ask about). The JSON holds only what is drawn:
//   years      deaths, injuries and hostages a year, 2007–2025 (2007–2010: deaths only, read
//              off the report's Figure 2.1, ±100)
//   countries  deaths, injuries and hostages a year in the six countries where deaths fell most: down 80% or more from a peak reached
//              before 2021, ranked by the deaths fewer (a one-year spike since, like Israel's in
//              2023, isn't a trend yet)
// Run: node scripts/build-day17.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { csvParse } from 'd3-dsv';

const RAW = 'data-raw/17';
const OUT = 'static/data/17';
const read = (/** @type {string} */ f) =>
	csvParse(
		readFileSync(`${RAW}/Terrorism Deaths (GTI 2026) - ${f}.csv`, 'utf8').replace(/^\uFEFF/, '')
	);

// the victims, as the file counts them (incidents count attacks, not people: left out)
const KINDS = { deaths: 'Deaths', injuries: 'Injuries', hostages: 'Hostages' };
const num = (/** @type {string} */ v) => +v || 0;

/** @type {Map<string, {name: string, byYear: Map<number, Record<string, number>>}>} */
const byCountry = new Map();
for (const r of read('Country by year')) {
	const c = byCountry.get(r.ISO3) ?? { name: r.Country, byYear: new Map() };
	c.byYear.set(
		+r.Year,
		Object.fromEntries(Object.entries(KINDS).map(([k, col]) => [k, num(r[col])]))
	);
	byCountry.set(r.ISO3, c);
}

const years = read('Global by year').map((r) => ({
	year: +r.Year,
	deaths: num(r.Deaths),
	// none before 2011: the report's chart gives deaths only
	injuries: r.Injuries ? num(r.Injuries) : null,
	hostages: r.Hostages ? num(r.Hostages) : null,
	countries: r['Countries with ≥1 death'] ? num(r['Countries with ≥1 death']) : null
}));

const LAST = 2025;
const NAMES = { Turkiye: 'Türkiye' };
const countries = [...byCountry.entries()]
	.map(([iso, c]) => {
		const series = [...c.byYear.entries()].sort((a, b) => a[0] - b[0]);
		const [peakYear, top] = series.reduce((a, b) => (b[1].deaths > a[1].deaths ? b : a));
		const last = c.byYear.get(LAST)?.deaths ?? 0;
		return {
			iso,
			name: /** @type {Record<string, string>} */ (NAMES)[c.name] ?? c.name,
			peak: top.deaths,
			peakYear,
			last,
			...Object.fromEntries(Object.keys(KINDS).map((k) => [k, series.map(([, v]) => v[k])]))
		};
	})
	.filter((c) => c.peakYear < 2021 && c.last <= c.peak * 0.2)
	.sort((a, b) => b.peak - b.last - (a.peak - a.last))
	.slice(0, 6);

mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/terrorism.json`, JSON.stringify({ first: 2011, years, countries }) + '\n');
console.log(countries.map((c) => `${c.name} ${c.peak} (${c.peakYear}) → ${c.last}`).join('\n'));
