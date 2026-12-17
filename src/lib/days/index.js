// Content component for each door's page, loaded only when that page opens.
// Add a line here when a day's visualization is ready; other days show a placeholder.

/** @type {Record<number, () => Promise<{ default: import('svelte').Component }>>} */
export const DAYS = {
	1: () => import('./day1/Day1.svelte'),
	2: () => import('./day2/Day2.svelte'),
	3: () => import('./day3/Day3.svelte'),
	4: () => import('./day4/Day4.svelte'),
	5: () => import('./day5/Day5.svelte'),
	6: () => import('./day6/Day6.svelte'),
	7: () => import('./day7/Day7.svelte'),
	8: () => import('./day8/Day8.svelte'),
	9: () => import('./day9/Day9.svelte'),
	10: () => import('./day10/Day10.svelte'),
	11: () => import('./day11/Day11.svelte'),
	12: () => import('./day12/Day12.svelte'),
	13: () => import('./day13/Day13.svelte'),
	14: () => import('./day14/Day14.svelte'),
	15: () => import('./day15/Day15.svelte'),
	16: () => import('./day16/Day16.svelte'),
	17: () => import('./day17/Day17.svelte'),
	18: () => import('./day18/Day18.svelte'),
	19: () => import('./day19/Day19.svelte'),
	20: () => import('./day20/Day20.svelte'),
	21: () => import('./day21/Day21.svelte'),
	22: () => import('./day22/Day22.svelte'),
	23: () => import('./day23/Day23.svelte')
};
