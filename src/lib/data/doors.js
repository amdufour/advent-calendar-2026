// One row per advent door: dates, and what the village encodes in each house.
// The browser loads this file, so it holds NO story text (subject, headline, caution,
// source): those live server-side in #lib/server/stories.js until a door is released.
// `change` is a signed percentage (null when not applicable).

export const YEAR = 2026;

/** @type {Array<{door: number, day: number, moment?: string, theme: string, kind: string, change: number | null, scope: string, seriesStart: number | null, measure: string, certainty: string}>} */
export const DOORS = [
	{
		door: 1,
		day: 1,
		moment: 'Opener',
		theme: 'Climate',
		kind: 'Record / first',
		change: 33.71,
		scope: 'Global',
		seriesStart: 2000,
		measure: 'Share',
		certainty: 'Direct count'
	},
	{
		door: 2,
		day: 2,
		theme: 'Women & girls',
		kind: 'Improving trend',
		change: -20,
		scope: 'Country',
		seriesStart: 1991,
		measure: 'Share',
		certainty: 'Survey'
	},
	{
		door: 3,
		day: 3,
		theme: 'Health',
		kind: 'Improving trend',
		change: -10.7,
		scope: 'Global',
		seriesStart: 2002,
		measure: 'Count',
		certainty: 'Modelled estimate'
	},
	{
		door: 4,
		day: 4,
		theme: 'Nature',
		kind: 'Record / first',
		change: 16.4,
		scope: 'Global',
		seriesStart: 2013,
		measure: 'Share',
		certainty: 'Official record'
	},
	{
		door: 5,
		day: 5,
		theme: 'Climate',
		kind: 'Improving trend',
		change: 20,
		scope: 'Global',
		seriesStart: 2010,
		measure: 'Share',
		certainty: 'Direct count'
	},
	{
		door: 6,
		day: 6,
		moment: 'St Nicholas Day',
		theme: 'Rights & justice',
		kind: 'Improving trend',
		change: null,
		scope: 'Global',
		seriesStart: 1979,
		measure: 'Legal status',
		certainty: 'Official record'
	},
	{
		door: 7,
		day: 7,
		theme: 'Nature',
		kind: 'Improving trend',
		change: 78.1,
		scope: 'Global',
		seriesStart: 2010,
		measure: 'Count',
		certainty: 'Survey'
	},
	{
		door: 8,
		day: 8,
		theme: 'Women & girls',
		kind: 'Record / first',
		change: 1.1,
		scope: 'Global',
		seriesStart: 1997,
		measure: 'Share',
		certainty: 'Official record'
	},
	{
		door: 9,
		day: 9,
		theme: 'Climate',
		kind: 'Record / first',
		change: 50,
		scope: 'Regional',
		seriesStart: 2000,
		measure: 'Share',
		certainty: 'Direct count'
	},
	{
		door: 10,
		day: 10,
		moment: 'Human Rights Day',
		theme: 'Rights & justice',
		kind: 'Law / treaty',
		change: null,
		scope: 'Country',
		seriesStart: 2000,
		measure: 'Legal status',
		certainty: 'Official record'
	},
	{
		door: 11,
		day: 11,
		theme: 'Health',
		kind: 'Improving trend',
		change: 50,
		scope: 'Global',
		seriesStart: 2018,
		measure: 'Count',
		certainty: 'Official record'
	},
	{
		door: 12,
		day: 12,
		theme: 'Nature',
		kind: 'Law / treaty',
		change: null,
		scope: 'Global',
		seriesStart: 2023,
		measure: 'Legal status',
		certainty: 'Official record'
	},
	{
		door: 13,
		day: 13,
		theme: 'Rights & justice',
		kind: 'Law / treaty',
		change: 612.5,
		scope: 'Global',
		seriesStart: 1977,
		measure: 'Legal status',
		certainty: 'Official record'
	},
	{
		door: 14,
		day: 14,
		theme: 'Food',
		kind: 'Improving trend',
		change: -9.4,
		scope: 'Global',
		seriesStart: 2017,
		measure: 'Count',
		certainty: 'Modelled estimate'
	},
	{
		door: 15,
		day: 15,
		theme: 'Women & girls',
		kind: 'Improving trend',
		change: -85.8,
		scope: 'Country',
		seriesStart: 2000,
		measure: 'Share',
		certainty: 'Modelled estimate'
	},
	{
		door: 16,
		day: 16,
		theme: 'Climate',
		kind: 'Improving trend',
		change: -1.3,
		scope: 'Country',
		seriesStart: 2016,
		measure: 'Amount',
		certainty: 'Modelled estimate'
	},
	{
		door: 17,
		day: 17,
		theme: 'Peace',
		kind: 'Record / first',
		change: -28,
		scope: 'Global',
		seriesStart: 2007,
		measure: 'Count',
		certainty: 'Direct count'
	},
	{
		door: 18,
		day: 18,
		theme: 'Nature',
		kind: 'Record / first',
		change: -20,
		scope: 'Country',
		seriesStart: 2001,
		measure: 'Amount',
		certainty: 'Satellite'
	},
	{
		door: 19,
		day: 19,
		theme: 'Health',
		kind: 'Improving trend',
		change: null,
		scope: 'Global',
		seriesStart: 2010,
		measure: 'Count',
		certainty: 'Official record'
	},
	{
		door: 20,
		day: 20,
		theme: 'Climate',
		kind: 'Record / first',
		change: -3.3,
		scope: 'Regional',
		seriesStart: 2000,
		measure: 'Amount',
		certainty: 'Direct count'
	},
	{
		door: 21,
		day: 21,
		theme: 'Health',
		kind: 'Improving trend',
		change: -35,
		scope: 'Global',
		seriesStart: 2000,
		measure: 'Count',
		certainty: 'Modelled estimate'
	},
	{
		door: 22,
		day: 22,
		theme: 'Climate',
		kind: 'Record / first',
		change: 40,
		scope: 'Global',
		seriesStart: 2020,
		measure: 'Amount',
		certainty: 'Direct count'
	},
	{
		door: 23,
		day: 23,
		theme: 'Food',
		kind: 'Improving trend',
		change: -3.7,
		scope: 'Global',
		seriesStart: 2000,
		measure: 'Share',
		certainty: 'Modelled estimate'
	},
	{
		door: 24,
		day: 24,
		moment: 'Christmas Eve',
		theme: 'Nature',
		kind: 'Record / first',
		change: -41.8,
		scope: 'Country',
		seriesStart: 1988,
		measure: 'Amount',
		certainty: 'Satellite'
	}
];

export function getDoor(n) {
	return DOORS.find((d) => String(d.door) === String(n));
}

/** Local-midnight date a door opens. */
export function openDate(door) {
	return new Date(YEAR, 11, door.day);
}

export function isUnlocked(door, today) {
	return today >= openDate(door);
}

export function isToday(door, today) {
	return today.getFullYear() === YEAR && today.getMonth() === 11 && today.getDate() === door.day;
}

/** In development only, a ?date=2026-12-09 override for previewing (local midnight), else null. */
function devDateOverride(url) {
	const override = import.meta.env.DEV ? url?.searchParams?.get('date') : null;
	if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) {
		const [y, m, d] = override.split('-').map(Number);
		return new Date(y, m - 1, d);
	}
	return null;
}

/** Today's date. In development only, overridable with ?date=2026-12-09 for previewing. */
export function resolveToday(url) {
	const override = devDateOverride(url);
	if (override) return override;
	const now = new Date();
	return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Server-side gate: may the server send this door's content yet?
 * The server doesn't know the visitor's time zone, so a door is released once its
 * day has started anywhere on Earth (UTC+14, Kiritimati). The page then still waits
 * for the visitor's own local date before showing it.
 */
export function isReleased(door, url) {
	const override = devDateOverride(url);
	if (override) return isUnlocked(door, override);
	return Date.now() >= Date.UTC(YEAR, 11, door.day) - 14 * 3600 * 1000;
}

/** How far through the calendar we are: 0 up to Dec 1, 1 from Dec 24 on. */
export function seasonProgress(today) {
	const start = new Date(YEAR, 11, 1);
	const days = (today - start) / 86400000;
	return Math.min(1, Math.max(0, days / 23));
}
