// What went into the project, and how much AI was involved in each step.
// level: 'none' | 'light' | 'heavy'
// DRAFT: check every row before publishing.
export const AI_STEPS = [
	{
		step: 'Concept and story selection',
		detail: 'Choosing the good-news topics and the advent village idea',
		level: 'none'
	},
	{
		step: 'Data research and sourcing',
		detail: 'Finding and checking the datasets behind each day',
		level: 'light'
	},
	{
		step: 'Data analysis',
		detail: 'Cleaning and shaping the data for each chart',
		level: 'light'
	},
	{
		step: 'Writing',
		detail: 'Titles, headlines and intro text',
		level: 'light'
	},
	{
		step: 'Visual design',
		detail: 'Look of the village, colours, chart forms',
		level: 'light'
	},
	{
		step: 'Village illustration code',
		detail: 'Houses, trees, weather and lights drawn in SVG',
		level: 'heavy'
	},
	{
		step: 'Easter egg animations',
		detail: 'Movie scenes hidden in the houses (ideas by me, code by AI)',
		level: 'heavy'
	},
	{
		step: 'Chart code',
		detail: 'Building the daily visualizations',
		level: 'heavy'
	},
	{
		step: 'Site setup',
		detail: 'SvelteKit skeleton, SEO, build and deployment',
		level: 'light'
	},
	{
		step: 'Fact-checking and final review',
		detail: 'Checking numbers, sources and wording',
		level: 'none'
	}
];

export const AI_LEVELS = {
	none: { label: 'Human made', note: 'No AI' },
	light: { label: 'AI-assisted', note: 'Light use' },
	heavy: { label: 'AI-made', note: 'Heavy use, human-directed' }
};
