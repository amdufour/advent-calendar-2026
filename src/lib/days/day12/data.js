// Dec 12 · Who uses the high seas, and are they in the High Seas Treaty (BBNJ Agreement)?
// Fishing: Global Fishing Watch apparent fishing hours in 2025, by flag, on the high seas only
// (cells outside every exclusive economic zone, from the Marine Regions high-seas layer).
// Mining: the International Seabed Authority's 31 exploration contracts, by sponsoring state.
// Treaty status: UN Treaty Collection, as at 9 Dec 2026 (122 parties, 145 signatories).
import { csvParse } from 'd3-dsv';

export const FILES = {
	fishing: 'data/12/high-seas-fishing-2025.csv',
	hexes: 'data/12/hexes.json',
	mining: 'data/12/High Seas Activity vs Treaty Status - Mining contracts.csv',
	treaty: 'data/12/High Seas Activity vs Treaty Status - Treaty status.csv'
};
export const YEAR = 2025;
export const PARTIES = 122;
export const SIGNATORIES = 145;
export const IN_FORCE = 'January 17, 2026';

/**
 * Treaty status, in the order the map groups them. `fill` is how a hexagon (or a nodule) is
 * drawn: solid for parties, hatched for signed only, an open outline for not signed, grey for
 * flags that can't join.
 */
export const STATUSES = [
	{ key: 'Ratified', name: 'Member of the treaty', short: 'member', fill: 'solid' },
	{ key: 'Signed', name: 'Signed, not ratified', short: 'signed only', fill: 'hatch' },
	{ key: 'Not signed', name: 'Not signed', short: 'not signed', fill: 'open' },
	{ key: 'Not eligible', name: 'Can’t join (not a UN member)', short: 'can’t join', fill: 'grey' },
	{
		key: 'Not covered',
		name: 'Not covered (Danish territories outside Denmark’s ratification)',
		short: 'not covered',
		fill: 'dashed'
	},
	{ key: 'Unknown', name: 'No flag identified', short: 'no flag identified', fill: 'dashed' }
];
export const statusOf = (/** @type {string} */ key) =>
	STATUSES.find((s) => s.key === key) ?? STATUSES[STATUSES.length - 1];

/** Shorter, everyday names */
const SHORT = {
	'Republic of Korea': 'South Korea',
	'Russian Federation': 'Russia',
	'United Kingdom': 'UK',
	'United States': 'US',
	'Unknown flag': 'No flag identified'
};
export const short = (/** @type {string} */ name) => SHORT[name] ?? name;

/**
 * @typedef {{flag: string, name: string, status: string, hours: number, share: number}} Flag
 * @typedef {{
 *   key: string, name: string, status: string, share: number, hours: number,
 *   members: Flag[], pooled: boolean, n: number
 * }} Unit
 */

/** @param {string} csv @returns {Flag[]} */
export function parseFishing(csv) {
	return csvParse(csv.replace(/^\uFEFF/, '')).map((r) => ({
		flag: r.Flag,
		name: r.Country,
		status: r['Treaty status'],
		hours: +r['High-seas fishing hours'],
		share: +r['% of high-seas fishing hours']
	}));
}

/**
 * The hexagons' owners: every flag with at least `min` % on its own, the rest together by
 * treaty status ("other parties", …). Each gets a whole number of the `total` hexagons
 * (largest remainder), in the map's order: biggest first (the fills show the status), the
 * flags with no flag identified and the pooled ones last.
 * @param {Flag[]} flags @param {number} total @param {number} [min]
 * @returns {Unit[]}
 */
export function allocate(flags, total, min = 0.5) {
	/** @type {Unit[]} */
	const units = [];
	for (const st of STATUSES) {
		const mine = flags.filter((f) => f.status === st.key).sort((a, b) => b.share - a.share);
		const own = mine.filter((f) => f.share >= min);
		const rest = mine.filter((f) => f.share < min);
		for (const f of own)
			units.push({
				key: f.flag,
				name: short(f.name),
				status: st.key,
				share: f.share,
				hours: f.hours,
				members: [f],
				pooled: false,
				n: 0
			});
		if (rest.length)
			units.push({
				key: `other-${st.key}`,
				// a few: named; more: counted
				name:
					rest.length <= 3
						? list(rest.map((f) => short(f.name)))
						: `${rest.length} other ${st.key === 'Ratified' ? 'members' : `flags (${st.short})`}`,
				status: st.key,
				share: rest.reduce((s, f) => s + f.share, 0),
				hours: rest.reduce((s, f) => s + f.hours, 0),
				members: rest,
				pooled: rest.length > 1,
				n: 0
			});
	}
	const last = (/** @type {Unit} */ u) => u.pooled || u.key === 'UNKNOWN';
	units.sort((a, b) => Number(last(a)) - Number(last(b)) || b.share - a.share);
	const sum = units.reduce((s, u) => s + u.share, 0);
	const exact = units.map((u) => (u.share / sum) * total);
	units.forEach((u, i) => (u.n = Math.floor(exact[i])));
	let left = total - units.reduce((s, u) => s + u.n, 0);
	const byRemainder = units.map((u, i) => ({ i, r: exact[i] - u.n })).sort((a, b) => b.r - a.r);
	for (const { i } of byRemainder) {
		if (left-- <= 0) break;
		units[i].n++;
	}
	return units;
}

/**
 * @typedef {{no: number, contractor: string, sponsors: string[], resource: string, location: string}} Contract
 * @param {string} csv @returns {Contract[]}
 */
export function parseMining(csv) {
	return csvParse(csv.replace(/^\uFEFF/, '')).map((r) => ({
		no: +r['No.'],
		contractor: r.Contractor,
		sponsors: r['Sponsoring state(s)'].split(',').map((s) => s.trim()),
		resource: r.Resource,
		location: r.Location
	}));
}

/** @param {string} csv @returns {Map<string, string>} country → treaty status */
export function parseTreaty(csv) {
	return new Map(csvParse(csv.replace(/^\uFEFF/, '')).map((r) => [r.Country, r['Treaty status']]));
}

/**
 * Contracts by sponsoring state, most first; a contract shared by several states (the
 * Interoceanmetal consortium) counts for each of them, marked `shared`.
 * @param {Contract[]} contracts @param {Map<string, string>} treaty
 */
export function sponsors(contracts, treaty) {
	/** @type {Map<string, {name: string, status: string, contracts: {contract: Contract, shared: boolean}[]}>} */
	const by = new Map();
	for (const c of contracts)
		for (const s of c.sponsors) {
			if (!by.has(s))
				by.set(s, { name: short(s), status: treaty.get(s) ?? 'Unknown', contracts: [] });
			by.get(s)?.contracts.push({ contract: c, shared: c.sponsors.length > 1 });
		}
	return [...by.values()].sort(
		(a, b) =>
			b.contracts.filter((c) => !c.shared).length - a.contracts.filter((c) => !c.shared).length ||
			b.contracts.length - a.contracts.length ||
			a.name.localeCompare(b.name)
	);
}

/** "a", "a and b", "a, b and c" */
export const list = (/** @type {string[]} */ c) =>
	c.length < 2 ? c.join('') : `${c.slice(0, -1).join(', ')} and ${c.at(-1)}`;

/** 26.9 → "27%", 0.75 → "0.8%", 0.04 → "<0.1%" */
export const pct = (/** @type {number} */ v) =>
	v >= 9.95 ? `${Math.round(v)}%` : v >= 0.05 ? `${v.toFixed(1)}%` : '<0.1%';
