// SERVER ONLY (src/lib/server is never bundled for the browser): each door's story.
// Kept apart from #lib/data/doors.js, which the browser loads, so locked doors can't be
// read early in the site's JavaScript. Pages get a story through their server load,
// and only once the door is released (see isReleased in doors.js).
// Source: "Good News 2026 Advent Calendar.xlsx".
// `source` ({ label, url }, or a list of them) is shown at the bottom of the door's page.
// In `headline`, [words](--css-colour-variable) show as a pill in that colour, to match the
// chart, e.g. [renewables](--color-pistachio). Text is dark unless a second variable sets it:
// [coal](--color-mauve-dark --ink). A blank line (\n\n) starts a new paragraph.

import { DOORS, isReleased } from '#lib/data/doors.js';

/** @type {Record<number, {subject: string, headline: string, caution?: string, changePeriod?: string, goal?: string, sourceType: string, cluster?: string, source?: {label: string, url: string} | {label: string, url: string}[]}>} */
export const STORIES = {
	1: {
		subject: 'Renewables overtake coal',
		headline:
			'For the first time, the world gets more electricity from [renewables](--color-pistachio) than from [coal](--color-mauve-dark --ink).',
		caution: 'Strong candidate for Dec 1 or Dec 24.',
		changePeriod: '2000 → 2025',
		goal: 'Triple renewable capacity to 11.2 TW by 2030 (COP28)',
		sourceType: 'Research / NGO',
		cluster: 'Clean power',
		source: {
			label: 'Ember Global Electricity Review 2026',
			url: 'https://ember-energy.org/data/electricity-data-explorer/'
		}
	},
	2: {
		subject: 'Child marriage keeps falling',
		headline: 'The percentage of women married before 18 fell from 22% (2015) to 18.5% (2025).',
		caution: 'The 2025 value comes from a UNICEF press release; confirm the underlying survey.',
		changePeriod: '2016 → 2025',
		goal: 'End child marriage by 2030 (SDG 5.3)',
		sourceType: 'UN / intergovernmental',
		cluster: 'Women & girls',
		source: [
			{
				label: 'Our World in Data',
				url: 'https://ourworldindata.org/grapher/women-married-by-age-18?tab=line&tableFilter=all'
			},
			{
				label: 'UN SDG Global Database (UNICEF estimates, world)',
				url: 'https://unstats.un.org/sdgs/dataportal/database'
			},
			{
				label: 'UNICEF Ethiopia (2025 figure)',
				url: 'https://www.unicef.org/ethiopia/press-releases/ethiopia-advances-efforts-end-child-marriage'
			},
			{
				label: 'UNICEF Nepal (MICS 2024–25)',
				url: 'https://www.unicef.org/nepal/press-releases/nepal-makes-significant-progress-reducing-child-marriage-girls-poorest-households'
			},
			{
				label: 'OneIndia (India NFHS-6, 2023–24)',
				url: 'https://www.oneindia.com/india/child-marriage-rate-drops-in-india-national-family-health-survey-8103343.html'
			}
		]
	},
	3: {
		subject: 'Trachoma eliminated in more and more countries',
		headline:
			'Trachoma, a contagious bacterial eye infection, is the leading infectious cause of blindness worldwide. Thanks to coordinated efforts, WHO reports accelerated progress toward the 2030 target to eliminate trachoma as a public health problem.\n\n' +
			'[33 countries](--color-pistachio) are now validated as having eliminated trachoma as a public health problem, up from 3 in 2017.',
		changePeriod: 'Apr 2025 → Mar 2026',
		goal: 'Eliminate as a public health problem',
		sourceType: 'UN / intergovernmental',
		cluster: 'Disease elimination',
		source: [
			{
				label: 'WHO Weekly Epidemiological Record (2017, 2019, 2020, 2021, 2022)',
				url: 'https://www.who.int/publications/i/item/who-wer9731-353-364'
			},
			{
				label: 'Our World in Data (2024)',
				url: 'https://archive.ourworldindata.org/20250903-083611/grapher/status-of-trachoma-as-a-public-health-problem.html'
			},
			{
				label: 'GET2020 Alliance (2025)',
				url: 'https://a.storyblok.com/f/274450/x/1c713c4c47/get2020_2025_global_vf.pdf'
			},
			{
				label: 'Trachoma Coalition (2026)',
				url: 'https://www.trachomacoalition.org/news-blogs/global-progress-towards-trachoma-elimination-continues-who-reports'
			},
			{
				label: 'WHO validation announcements',
				url: 'https://www.who.int/data/gho/data/indicators/indicator-details/GHO/status-of-elimination-of-trachoma-as-a-public-health-problem'
			}
		]
	},
	4: {
		subject: 'We keep protecting our waters more',
		caution: 'Aichi target was 10% by 2020: six years late.',
		changePeriod: '2024 → Apr 2026',
		goal: '30% of ocean by 2030 (30x30)',
		sourceType: 'UN / intergovernmental',
		cluster: 'Ocean',
		source: [
			{
				label: 'Our World in Data, from the World Bank and UNEP-WCMC (2025)',
				url: 'https://ourworldindata.org/grapher/marine-protected-areas'
			},
			{
				label: 'Marine Regions, Maritime Boundaries v12 (waters area)',
				url: 'https://www.marineregions.org/eez.php'
			},
			{
				label: 'Natural Earth (maps)',
				url: 'https://www.naturalearthdata.com/'
			}
		]
	},
	5: {
		subject: 'Electric cars go mainstream',
		headline: '[20M+](--color-cream) EVs were sold in 2025, 1 in 4 new cars',
		caution: 'Sales dipped in China and US early 2026.',
		changePeriod: '2024 → 2025',
		sourceType: 'UN / intergovernmental',
		cluster: 'Clean power',
		source: [
			{
				label: 'IEA, Global EV Data Explorer (electric car sales, 2025)',
				url: 'https://www.iea.org/data-and-statistics/data-tools/global-ev-data-explorer'
			},
			{
				label: 'Our World in Data, from the IEA (share of new cars that are electric)',
				url: 'https://ourworldindata.org/grapher/electric-car-sales-share'
			}
		]
	},
	6: {
		subject: 'Bans on corporal punishment of children',
		headline: '[70 countries](--color-lilac) now fully prohibit corporal punishment of children',
		caution:
			"Small 2026 change (+1 country). Only 15% of the world's children are fully protected in law; 25 more states committed to reform.",
		goal: 'Universal prohibition by 2030 (SDG 16.2)',
		sourceType: 'Research / NGO',
		cluster: "Children's rights",
		source: {
			label: 'End Corporal Punishment, countdown to universal prohibition',
			url: 'https://endcorporalpunishment.org/'
		}
	},
	7: {
		subject: 'Wild tigers population nearly doubled',
		headline:
			'After a sharp decline in the 20th century, wild tigers are now [~5,700](--color-caramel) (2025), up from ~3,200 in 2010.',
		caution:
			'Exception, not the trend: Living Planet Index shows monitored wildlife populations down 73% since 1970. Part of the rise is better counting (India camera-trap surveys). Check latest country estimates.',
		changePeriod: '2010 → 2025',
		goal: 'Double wild tigers by 2022 (TX2 goal, 2010 St Petersburg summit) ≈ 6,400',
		sourceType: 'Research / NGO',
		cluster: 'Wildlife',
		source: [
			{
				label: 'Britannica (1900 and 1999 estimates)',
				url: 'https://www.britannica.com/explore/savingearth/?p=6756'
			},
			{
				label: 'Statista (2016 estimate)',
				url: 'https://statista.com/chart/10462/the-wild-tigers-are-roaring-again'
			},
			{
				label: 'WWF, Global Tiger Forum estimate (2023)',
				url: 'https://www.worldwildlife.org/news/stories/new-tiger-population-estimate-of-5574-wild-tigers-announced-by-global-tiger-forum'
			},
			{
				label: 'Southeast Asia Globe (by country)',
				url: 'https://seasia.co/2025/05/25/how-many-tigers-are-left-in-the-world-heres-the-latest-data'
			},
			{
				label: 'The Himalayan Times (Nepal, 2026)',
				url: 'https://thehimalayantimes.com/nepal/nepals-tiger-population-climbs-to-429-nearly-quadrupling-since-2010'
			},
			{
				label: 'WWF Living Planet Report 2026',
				url: 'https://wwflpr.awsassets.panda.org/downloads/living-planet-report-2026-english.pdf'
			}
		]
	},
	8: {
		subject: 'Record women in parliaments',
		headline:
			'We’re still far from parity, but the global average share of women in lower chambers of parliament rose to 27.5% in 2026. This chart shows women’s share of seats in the lower (or only) chamber, divided by their share of the adult population. At 0.5, women hold half the seats they would at parity.',
		caution: 'Global average barely moved (27.2% → 27.5%).',
		changePeriod: '2025 → 2026 (global average)',
		goal: 'Parity (50% women)',
		sourceType: 'UN / intergovernmental',
		cluster: 'Women & girls',
		source: {
			label: 'Our World in Data (from UN data)',
			url: 'https://ourworldindata.org/grapher/representation-of-women-in-lower-chamber-of-parliament'
		}
	},
	9: {
		subject: 'EU keeps getting greener',
		headline:
			'Since overtaking fossil fuels, the share of the EU’s renewable electricity generation has increased each year.',
		caution: 'Gas generation rose in 2025.',
		changePeriod: '2020 → 2025',
		sourceType: 'Research / NGO',
		cluster: 'Clean power',
		source: {
			label: 'Ember, Electricity Data Explorer (EU)',
			url: 'https://ember-energy.org/data/electricity-data-explorer/'
		}
	},
	10: {
		subject: 'From 0 to 39 countries for marriage equality',
		headline:
			'There are now 39 countries where same-sex marriage is legal, up from 0 in 2000. In Nepal, same-sex couples have been able to register their marriages since 2024, and in June 2026 the Supreme Court ordered the government to amend the civil code to recognize them.',
		caution: 'Legal milestone, not a measured change; government must still implement.',
		changePeriod: '2000 → 2025',
		sourceType: 'Court / legal',
		source: [
			{
				label: 'Our World in Data (from Pew Research Center)',
				url: 'https://ourworldindata.org/grapher/same-sex-marriage-country-count'
			},
			{
				label: 'Pew Research Center, Same-sex marriage around the world (2025)',
				url: 'https://www.pewresearch.org/religion/fact-sheet/same-sex-marriage-around-the-world/'
			},
			{
				label: 'World Bank income groups (via Our World in Data)',
				url: 'https://ourworldindata.org/grapher/world-bank-income-groups'
			}
		]
	},
	11: {
		subject: '63 countries free of at least one tropical disease',
		headline:
			"By June 2026, 63 countries had eliminated at least one neglected tropical disease, up from 42 at the end of 2020. WHO's goal is 100 countries by 2030.",
		caution: 'Link the WHO Global NTD Report 2026 directly before publishing.',
		changePeriod: 'end 2020 → Jun 2026',
		goal: '100 countries by 2030 (WHO NTD road map)',
		sourceType: 'UN / intergovernmental',
		cluster: 'Disease elimination',
		source: {
			label: 'WHO, Global report on neglected tropical diseases 2026',
			url: 'https://www.who.int/publications/i/item/9789240126220'
		}
	},
	12: {
		subject: 'Who’s in the High Seas Treaty?',
		headline:
			'The High Seas Treaty came into force in early 2026 and has been joined by 122 members. It aims to protect marine life beyond national waters. In addition to creating marine protected areas, members must assess the environmental impact of new activities and share the benefits of any genetic resources they find.',
		changePeriod: '2023 → 2026',
		sourceType: 'UN / intergovernmental',
		cluster: 'Ocean',
		source: [
			{
				label: 'UN Treaty Collection',
				url: 'https://treaties.un.org/Pages/ViewDetails.aspx?src=TREATY&mtdsg_no=XXI-10&chapter=21&clang=_en'
			},
			{ label: 'Global Fishing Watch', url: 'https://globalfishingwatch.org' },
			{ label: 'Marine Regions', url: 'https://www.marineregions.org/' },
			{
				label: 'International Seabed Authority',
				url: 'https://isa.org.jm/wp-content/uploads/2026/02/2601566E.pdf'
			},
			{
				label: 'Blasiak et al. 2018',
				url: 'https://www.aaas.org/news/one-corporation-holds-most-oceans-genetic-patents'
			}
		]
	},
	13: {
		subject:
			'Lebanon is the first country in the Middle East and North Africa to abolish death penalty',
		headline:
			'Lebanon becomes the 114th country to abolish death penalty for all crimes (Aug 2026)',
		caution:
			"Executions in 2025 were the highest Amnesty has recorded since 1981 (2,707 in 17 countries): more countries stop, a few execute more. Law still needed presidential signature and publication: check it is in force. Same 'law count' format as #6, vary the house.",
		changePeriod: '1863 → 2026',
		goal: 'Universal abolition (UN moratorium resolutions)',
		sourceType: 'Research / NGO',
		cluster: 'Rights & justice',
		source: [
			{
				label: 'Amnesty International, Death Sentences and Executions 2025',
				url: 'https://www.amnesty.org/en/documents/ACT50/0778/2026/en/'
			},
			{
				label: 'Amnesty International, Abolitionist and retentionist countries (2022)',
				url: 'https://www.amnesty.org/en/wp-content/uploads/2023/05/ACT5065912023ENGLISH.pdf'
			},
			{
				label: 'Amnesty International, The death penalty worldwide: developments in 2006',
				url: 'https://www.amnesty.org/en/wp-content/uploads/2021/07/act500052007en.pdf'
			},
			{
				label: 'Amnesty International, annual death penalty reports 2008–2024',
				url: 'https://www.amnesty.org/en/what-we-do/death-penalty/'
			},
			{
				label: 'Death Penalty Information Center',
				url: 'https://deathpenaltyinfo.org/policy-issues/international/executions-around-the-world'
			}
		]
	},
	14: {
		subject: 'Healthy diets are more affordable',
		headline:
			'The share of people priced out of a healthy diet fell from 41% in 2017 to 33% in 2025. That’s still 2.69 billion people, a third of the world.',
		caution: 'Still a third of humanity.',
		changePeriod: '2021 → 2025',
		sourceType: 'UN / intergovernmental',
		cluster: 'Food',
		source: {
			label:
				'FAO, IFAD, UNICEF, WFP and WHO, The State of Food Security and Nutrition in the World 2026',
			url: 'https://data.unicef.org/resources/sofi-2026/'
		}
	},
	15: {
		subject: "Bangladesh's girls stay in school",
		headline:
			'Only 4% of lower-secondary-age girls were out of school in 2024, compared with 26% in 2000.',
		caution:
			"Gap has reversed: boys now left behind (factory jobs pull them out). Confirm figures in UNESCO's own Bangladesh report. Globally, out-of-school numbers rose for a 7th year (273M).",
		changePeriod: '2000 → 2024',
		goal: 'All children complete secondary school by 2030 (SDG 4.1)',
		sourceType: 'UN / intergovernmental',
		cluster: 'Women & girls',
		source: {
			label: 'UNESCO Institute for Statistics and GEM Report, VIEW (out-of-school estimates)',
			url: 'https://education-estimates.org/out-of-school/'
		}
	},
	16: {
		subject: "China's CO2 emissions have stopped rising",
		caution: 'Partly driven by the Hormuz oil shock, not only policy.',
		changePeriod: '2024 peak → Sep 2026',
		goal: 'Peak before 2030, neutrality by 2060',
		sourceType: 'Research / NGO',
		cluster: 'Emissions',
		source: [
			{
				label: 'Carbon Brief, analysis by CREA: China’s quarterly CO2 emissions (Nov 2026)',
				url: 'https://www.carbonbrief.org/wp-content/uploads/2026/11/chinas-quarterly-co2-8-2500x1516.png'
			},
			{
				label: 'Ember, Yearly electricity data',
				url: 'https://ember-energy.org/data/yearly-electricity-data/'
			}
		]
	},
	17: {
		subject: 'Terrorism deaths fall to their lowest since 2007',
		headline:
			'Terrorism killed 5,582 people in 2025, 28% fewer than in 2024 and half as many as in 2015. In Iraq, deaths fell from 4,514 in 2016 to 5.',
		caution: 'Deaths in the West rose 280% (to 57).',
		changePeriod: '2024 → 2025',
		sourceType: 'Research / NGO',
		source: [
			{
				label: 'Institute for Economics & Peace, Global Terrorism Index 2026',
				url: 'https://www.visionofhumanity.org/maps/global-terrorism-index/'
			},
			{
				label: 'IEP, Global Terrorism Index 2026 report (March 2026)',
				url: 'https://www.visionofhumanity.org/resources/'
			}
		]
	},
	18: {
		subject: 'Cerrado clearing falls to a record low',
		headline: 'Deforestation of the Brazilian Cerrado region fell to a record low in 2026',
		changePeriod: '1 year (Aug → Jul)',
		sourceType: 'Government',
		cluster: 'Forests',
		source: {
			label: 'INPE, PRODES Cerrado, via TerraBrasilis (December 2026)',
			url: 'https://terrabrasilis.dpi.inpe.br/app/dashboard/deforestation/biomes/cerrado/increments'
		}
	},
	19: {
		subject: 'Gavi beats its goal for the HPV vaccine',
		headline:
			'By the end of 2025, Gavi had helped vaccinate 95 million girls against HPV, the main cause of cervical cancer: 7 times as many as in 2022, and past its goal of 86 million.',
		caution: 'Only ~1/3 of eligible girls got a dose in 2025.',
		changePeriod: 'End 2022 → end 2025',
		goal: '90% of girls vaccinated by age 15 by 2030 (WHO)',
		sourceType: 'UN / intergovernmental',
		source: [
			{
				label: 'Gavi, press release, 15 July 2026',
				url: 'https://www.gavi.org/news/media-room/strong-progress-lower-income-countries-underscores-need-sustained-investment'
			},
			{
				label: 'Gavi, HPV programme page',
				url: 'https://www.gavi.org/programmes-and-impact/types-support/vaccine-support/hpv'
			},
			{
				label: 'Gavi Board paper, HPV revitalisation update (October 2024)',
				url: 'https://www.gavi.org/news/document-library/03b-annex-b-hpv-revitalisation-update-pdf'
			}
		]
	},
	20: {
		subject: 'The biggest fossil power users turn to cleaner sources',
		headline:
			'9 of the 10 countries that made the most electricity from fossil fuels in 2000 use cleaner sources today.',
		caution: 'Fossil generation still grew 86% worldwide since 2000, mostly in China and India.',
		changePeriod: '2000 → 2025',
		sourceType: 'Research / NGO',
		cluster: 'Emissions',
		source: {
			label: 'Ember, Yearly electricity data (2026)',
			url: 'https://ember-energy.org/data/yearly-electricity-data/'
		}
	},
	21: {
		subject: 'TB deaths more than halved since 2000',
		headline:
			'Tuberculosis killed 1.2 million people in 2024, down from 2.9 million in 2000. Treatment averted an estimated [86 million deaths](--color-teal) between 2000 and 2025: about 1.7 lives saved for every person who died.',
		caution: 'Deaths rose again in upper-middle-income countries in 2020–22.',
		changePeriod: '2000 → 2024',
		goal: '−90% TB deaths by 2030 vs 2015 (End TB)',
		sourceType: 'UN / intergovernmental',
		source: [
			{
				label: 'WHO, tuberculosis deaths, via Our World in Data',
				url: 'https://ourworldindata.org/grapher/tuberculosis-deaths-who'
			},
			{
				label: 'WHO, Global Tuberculosis Report 2026: information sheet',
				url: 'https://cdn.who.int/media/docs/default-source/hq-tuberculosis/global-tb-report-2026_information-sheet.pdf'
			}
		]
	},
	22: {
		subject: 'Battery storage sets a new record',
		headline:
			'The world added a record 108 GW of battery storage in 2025, 40% more than in 2024 and 2.5 times as much as in 2023.',
		caution: 'Figures vary by source: BNEF reports 112 GW (+48%).',
		changePeriod: '2024 → 2025',
		sourceType: 'UN / intergovernmental',
		cluster: 'Clean power',
		source: {
			label: 'IEA, Global Energy Review 2026: Battery storage',
			url: 'https://www.iea.org/reports/global-energy-review-2026/technology-battery-storage'
		}
	},
	23: {
		subject: '84 million fewer hungry people in South Asia',
		headline:
			'In Southern Asia, 195 million people were undernourished in 2025, [84 million fewer](--color-teal) than in 2021: a 30% drop in four years. The share of the region’s population going hungry fell from 13.9% to 9.3%, lower than before COVID.\n\nWorldwide, the number of hungry people fell by 42 million over the same years. Hunger also fell in Latin America and South-eastern Asia, but [kept rising](--color-grapefruit) in Africa, by 43 million.',
		caution: 'Hunger is still rising in Africa: +43 million since 2021.',
		changePeriod: '2021 → 2025',
		goal: 'Zero hunger by 2030 (SDG 2)',
		sourceType: 'UN / intergovernmental',
		cluster: 'Food',
		source: {
			label:
				'FAO, IFAD, UNICEF, WFP and WHO, The State of Food Security and Nutrition in the World 2026',
			url: 'https://doi.org/10.4060/cd8306en'
		}
	},
	24: {
		subject: 'Amazon deforestation record low',
		headline: '3,335 km² (Aug 2025–Jul 2026), −41.8%, lowest since 1988',
		caution: 'Strong candidate for Dec 1 or Dec 24.',
		changePeriod: '1 year (Aug → Jul)',
		goal: 'Zero deforestation by 2030 (Brazil pledge)',
		sourceType: 'Government',
		cluster: 'Forests'
	}
};

/** Reserve doors (R1, R2): kept for later, not in the village. */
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

/** Subjects of the doors released so far, by day (for the village's house labels). */
export function releasedSubjects(url) {
	return Object.fromEntries(
		DOORS.filter((d) => isReleased(d, url)).map((d) => [d.day, STORIES[d.day].subject])
	);
}

/** A door with its story, for a page that may show it. */
export function withStory(door) {
	return { ...door, ...STORIES[door.day] };
}
