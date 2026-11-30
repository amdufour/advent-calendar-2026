// One row per advent door. Source: "Good News 2026 Advent Calendar.xlsx".
// `change` is a signed percentage (null when not applicable).
// `source` ({ label, url }) is shown at the bottom of the door's page.
// Reserve rows (R1, R2) are kept for later but excluded from the village.

export const YEAR = 2026;

/** @type {Array<{door:number|string, day:number|null, moment?:string, theme:string, subject:string, headline:string, caution?:string, kind:string, change:number|null, changePeriod?:string, scope:string, seriesStart:number|null, goal?:string, measure:string, certainty:string, sourceType:string, cluster?:string, source?:{label:string, url:string}}>} */
export const DOORS = [
	{
		door: 1,
		day: 1,
		moment: 'Opener',
		theme: 'Climate',
		subject: 'Renewables overtake coal',
		headline: 'Renewables 33.8% vs coal 33.0% of global electricity (2025)',
		caution: 'Strong candidate for Dec 1 or Dec 24.',
		kind: 'Record / first',
		change: 33.71,
		changePeriod: '2000 → 2025',
		scope: 'Global',
		seriesStart: 2000,
		goal: 'Triple renewable capacity to 11.2 TW by 2030 (COP28)',
		measure: 'Share',
		certainty: 'Direct count',
		sourceType: 'Research / NGO',
		cluster: 'Clean power'
	},
	{
		door: 2,
		day: 2,
		theme: 'Women & girls',
		subject: 'Child marriage falling in Ethiopia',
		headline: 'Married before 18: 40% (2016) → 32% (2025)',
		caution: 'The 2025 value comes from a UNICEF press release; confirm the underlying survey.',
		kind: 'Improving trend',
		change: -20,
		changePeriod: '2016 → 2025',
		scope: 'Country',
		seriesStart: 1991,
		goal: 'End child marriage by 2030 (SDG 5.3)',
		measure: 'Share',
		certainty: 'Survey',
		sourceType: 'UN / intergovernmental',
		cluster: 'Women & girls'
	},
	{
		door: 3,
		day: 3,
		theme: 'Health',
		subject: 'Trachoma eliminated in more countries',
		headline: 'People needing treatment: 103M → 92M; 32 countries validated',
		kind: 'Improving trend',
		change: -10.7,
		changePeriod: 'Apr 2025 → Mar 2026',
		scope: 'Global',
		seriesStart: 2002,
		goal: 'Eliminate as a public health problem',
		measure: 'Count',
		certainty: 'Modelled estimate',
		sourceType: 'UN / intergovernmental',
		cluster: 'Disease elimination'
	},
	{
		door: 4,
		day: 4,
		theme: 'Nature',
		subject: '10% of the ocean protected',
		headline: '10.01% of ocean protected (Apr 2026), up from 8.6% in 2024',
		caution: 'Aichi target was 10% by 2020: six years late.',
		kind: 'Record / first',
		change: 16.4,
		changePeriod: '2024 → Apr 2026',
		scope: 'Global',
		seriesStart: 2013,
		goal: '30% of ocean by 2030 (30x30)',
		measure: 'Share',
		certainty: 'Official record',
		sourceType: 'UN / intergovernmental',
		cluster: 'Ocean'
	},
	{
		door: 5,
		day: 5,
		theme: 'Climate',
		subject: 'Electric cars go mainstream',
		headline: '20M+ EVs sold in 2025, 1 in 4 new cars',
		caution: 'Sales dipped in China and US early 2026.',
		kind: 'Improving trend',
		change: 20,
		changePeriod: '2024 → 2025',
		scope: 'Global',
		seriesStart: 2010,
		measure: 'Share',
		certainty: 'Direct count',
		sourceType: 'UN / intergovernmental',
		cluster: 'Clean power'
	},
	{
		door: 6,
		day: 6,
		moment: 'St Nicholas Day',
		theme: 'Health',
		subject: 'Wild polio cases falling',
		headline: '99 cases (2024) → 41 (2025); Pakistan: 3 so far in 2026',
		caution: 'GPEI budget cut ~30% in 2026.',
		kind: 'Improving trend',
		change: -58.6,
		changePeriod: '2024 → 2025',
		scope: 'Regional',
		seriesStart: 1980,
		goal: 'Eradication',
		measure: 'Count',
		certainty: 'Direct count',
		sourceType: 'UN / intergovernmental',
		cluster: 'Disease elimination'
	},
	{
		door: 7,
		day: 7,
		theme: 'Nature',
		subject: 'Tropical forest loss drops',
		headline: 'Primary rainforest loss: 6.7M ha (2024) → 4.3M ha (2025), −36%',
		caution: '2024 was a record high; still 46% above a decade ago.',
		kind: 'Improving trend',
		change: -35.8,
		changePeriod: '2024 → 2025',
		scope: 'Global',
		seriesStart: 2002,
		goal: 'End forest loss by 2030 (Glasgow pledge)',
		measure: 'Amount',
		certainty: 'Satellite',
		sourceType: 'Research / NGO',
		cluster: 'Forests'
	},
	{
		door: 8,
		day: 8,
		theme: 'Women & girls',
		subject: 'Record women in parliaments',
		headline: 'Australia 46% (record), Ecuador 45%',
		caution: 'Global average barely moved (27.2% → 27.5%).',
		kind: 'Record / first',
		change: 1.1,
		changePeriod: '2025 → 2026 (global average)',
		scope: 'Global',
		seriesStart: 1997,
		goal: 'Parity (50% women)',
		measure: 'Share',
		certainty: 'Official record',
		sourceType: 'UN / intergovernmental',
		cluster: 'Women & girls'
	},
	{
		door: 9,
		day: 9,
		theme: 'Climate',
		subject: 'EU wind and solar beat fossil fuels',
		headline: 'Wind+solar 30% vs fossil 29% (2025); coal at record low 9.2%',
		caution: 'Gas generation rose in 2025.',
		kind: 'Record / first',
		change: 50,
		changePeriod: '2020 → 2025',
		scope: 'Regional',
		seriesStart: 2000,
		measure: 'Share',
		certainty: 'Direct count',
		sourceType: 'Research / NGO',
		cluster: 'Clean power'
	},
	{
		door: 10,
		day: 10,
		moment: 'Human Rights Day',
		theme: 'LGBTQ+',
		subject: 'Nepal marriage equality',
		headline:
			'Supreme Court directive, Jun 18, 2026; 39 countries had legal same-sex marriage by 2025',
		caution: 'Legal milestone, not a measured change; government must still implement.',
		kind: 'Law / treaty',
		change: null,
		changePeriod: '2000 → 2025',
		scope: 'Country',
		seriesStart: 2000,
		measure: 'Legal status',
		certainty: 'Official record',
		sourceType: 'Court / legal'
	},
	{
		door: 11,
		day: 11,
		theme: 'Health',
		subject: 'Neglected tropical diseases eliminated',
		headline: '63 countries have eliminated ≥1 NTD (Jun 2026), up from 42 at end of 2020',
		caution: 'Link the WHO Global NTD Report 2026 directly before publishing.',
		kind: 'Improving trend',
		change: 50,
		changePeriod: 'end 2020 → Jun 2026',
		scope: 'Global',
		seriesStart: 2018,
		goal: '100 countries by 2030 (WHO NTD road map)',
		measure: 'Count',
		certainty: 'Official record',
		sourceType: 'UN / intergovernmental',
		cluster: 'Disease elimination'
	},
	{
		door: 12,
		day: 12,
		theme: 'Nature',
		subject: 'High Seas Treaty in force',
		headline: 'In force Jan 17, 2026; <1.5% of high seas protected today',
		kind: 'Law / treaty',
		change: null,
		changePeriod: '2023 → 2026',
		scope: 'Global',
		seriesStart: 2023,
		goal: '30% of ocean by 2030 (30x30)',
		measure: 'Legal status',
		certainty: 'Official record',
		sourceType: 'UN / intergovernmental',
		cluster: 'Ocean'
	},
	{
		door: 13,
		day: 13,
		theme: 'Climate',
		subject: 'Solar passes 10% of world power',
		headline: 'Solar share 8.9% (H1 2025) → just over 10% (H1 2026)',
		caution: '2026 data, not 2025.',
		kind: 'Record / first',
		change: 12.4,
		changePeriod: 'H1 2025 → H1 2026',
		scope: 'Global',
		seriesStart: 2000,
		measure: 'Share',
		certainty: 'Direct count',
		sourceType: 'Research / NGO',
		cluster: 'Clean power'
	},
	{
		door: 14,
		day: 14,
		theme: 'Food',
		subject: 'Healthy diets more affordable',
		headline: "Can't afford a healthy diet: 2.97B (2021) → 2.69B (2025)",
		caution: 'Still a third of humanity.',
		kind: 'Improving trend',
		change: -9.4,
		changePeriod: '2021 → 2025',
		scope: 'Global',
		seriesStart: 2017,
		measure: 'Count',
		certainty: 'Modelled estimate',
		sourceType: 'UN / intergovernmental',
		cluster: 'Food'
	},
	{
		door: 15,
		day: 15,
		theme: 'Health',
		subject: 'Guinea worm nearly eradicated',
		headline: '10 human cases in 2025 (record low), down from ~3.5M a year in 1986',
		caution: 'OWID series ends 2024; add 2025 from Carter Center.',
		kind: 'Record / first',
		change: -100,
		changePeriod: '1986 → 2025',
		scope: 'Global',
		seriesStart: 1986,
		goal: 'Eradication',
		measure: 'Count',
		certainty: 'Direct count',
		sourceType: 'Research / NGO',
		cluster: 'Disease elimination'
	},
	{
		door: 16,
		day: 16,
		theme: 'Climate',
		subject: "China's CO2 emissions falling",
		headline: '−3.1% in Q3 2026, biggest drop since Covid',
		caution: 'Partly driven by the Hormuz oil shock, not only policy.',
		kind: 'Record / first',
		change: -3.1,
		changePeriod: 'Q3 2025 → Q3 2026',
		scope: 'Country',
		seriesStart: 2016,
		goal: 'Peak before 2030, neutrality by 2060',
		measure: 'Amount',
		certainty: 'Modelled estimate',
		sourceType: 'Research / NGO',
		cluster: 'Emissions'
	},
	{
		door: 17,
		day: 17,
		theme: 'Peace',
		subject: 'Terrorism deaths lowest since 2007',
		headline: 'Deaths −28% to 5,582; incidents −22% to 2,944',
		caution: 'Deaths in the West rose 280% (to 57).',
		kind: 'Record / first',
		change: -28,
		changePeriod: '2024 → 2025',
		scope: 'Global',
		seriesStart: 2007,
		measure: 'Count',
		certainty: 'Direct count',
		sourceType: 'Research / NGO'
	},
	{
		door: 18,
		day: 18,
		theme: 'Nature',
		subject: 'Cerrado deforestation record low',
		headline: '>20% drop to a record low',
		kind: 'Record / first',
		change: -20,
		changePeriod: '1 year (Aug → Jul)',
		scope: 'Country',
		seriesStart: 2001,
		measure: 'Amount',
		certainty: 'Satellite',
		sourceType: 'Government',
		cluster: 'Forests'
	},
	{
		door: 19,
		day: 19,
		theme: 'Health',
		subject: 'HPV vaccine expanding',
		headline: '15 countries introduced HPV vaccine in 2025, incl. China',
		caution: 'Only ~1/3 of eligible girls got a dose in 2025.',
		kind: 'Improving trend',
		change: null,
		changePeriod: '2025',
		scope: 'Global',
		seriesStart: 2010,
		goal: '90% of girls vaccinated by age 15 by 2030 (WHO)',
		measure: 'Count',
		certainty: 'Official record',
		sourceType: 'UN / intergovernmental'
	},
	{
		door: 20,
		day: 20,
		theme: 'Climate',
		subject: 'China and India fossil power falls',
		headline: 'Fossil generation: China −0.9%, India −3.3% (2025)',
		caution: 'First fall this century outside 2020.',
		kind: 'Record / first',
		change: -3.3,
		changePeriod: '2024 → 2025 (India; China −0.9%)',
		scope: 'Regional',
		seriesStart: 2000,
		measure: 'Amount',
		certainty: 'Direct count',
		sourceType: 'Research / NGO',
		cluster: 'Emissions'
	},
	{
		door: 21,
		day: 21,
		theme: 'Health',
		subject: 'Tuberculosis deaths down',
		headline: 'TB deaths −35% since 2015; first End TB milestone reached',
		caution: 'Milestone reached five years late.',
		kind: 'Improving trend',
		change: -35,
		changePeriod: '2015 → 2025',
		scope: 'Global',
		seriesStart: 2000,
		goal: '−90% TB deaths by 2030 vs 2015 (End TB)',
		measure: 'Count',
		certainty: 'Modelled estimate',
		sourceType: 'UN / intergovernmental'
	},
	{
		door: 22,
		day: 22,
		theme: 'Climate',
		subject: 'Battery storage record',
		headline: 'Record 108 GW of battery storage added globally in 2025, up ~40% from 2024 (IEA)',
		caution: 'Figures vary by source: BNEF reports 112 GW (+48%).',
		kind: 'Record / first',
		change: 40,
		changePeriod: '2024 → 2025',
		scope: 'Global',
		seriesStart: 2020,
		measure: 'Amount',
		certainty: 'Direct count',
		sourceType: 'Commercial',
		cluster: 'Clean power'
	},
	{
		door: 23,
		day: 23,
		theme: 'Food',
		subject: 'Global hunger falls for 3rd year',
		headline: '645M people (7.8%) in 2025, down from 8.1% in 2024',
		caution: 'Africa now has the most hungry people.',
		kind: 'Improving trend',
		change: -3.7,
		changePeriod: '2024 → 2025',
		scope: 'Global',
		seriesStart: 2000,
		goal: 'Zero hunger by 2030 (SDG 2)',
		measure: 'Share',
		certainty: 'Modelled estimate',
		sourceType: 'UN / intergovernmental',
		cluster: 'Food'
	},
	{
		door: 24,
		day: 24,
		moment: 'Christmas Eve',
		theme: 'Nature',
		subject: 'Amazon deforestation record low',
		headline: '3,335 km² (Aug 2025–Jul 2026), −41.8%, lowest since 1988',
		caution: 'Strong candidate for Dec 1 or Dec 24.',
		kind: 'Record / first',
		change: -41.8,
		changePeriod: '1 year (Aug → Jul)',
		scope: 'Country',
		seriesStart: 1988,
		goal: 'Zero deforestation by 2030 (Brazil pledge)',
		measure: 'Amount',
		certainty: 'Satellite',
		sourceType: 'Government',
		cluster: 'Forests'
	}
];

export const RESERVES = [
	{
		door: 'R1',
		day: null,
		theme: 'Reserve',
		subject: 'Bans on corporal punishment of children',
		headline: '70 states now fully prohibit it',
		kind: 'Improving trend',
		change: null,
		scope: 'Global',
		seriesStart: 1979,
		measure: 'Legal status',
		certainty: 'Official record',
		sourceType: 'Research / NGO'
	},
	{
		door: 'R2',
		day: null,
		theme: 'Reserve',
		subject: "Brazil's primary forest loss",
		headline: '−42% vs 2024; lowest non-fire loss on record',
		kind: 'Record / first',
		change: -42,
		changePeriod: '2024 → 2025',
		scope: 'Country',
		seriesStart: 2002,
		measure: 'Amount',
		certainty: 'Satellite',
		sourceType: 'Research / NGO',
		cluster: 'Forests'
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
