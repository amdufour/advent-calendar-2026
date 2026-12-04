// Data → house feature mappings (see "Advent Calendar House Encoding").

// Colour ← Theme (one Cinque Terre colour per theme)
export const THEME_COLORS = {
	Climate: '#21BDC2', // teal
	Nature: '#CACF85', // light green
	Health: '#F87575', // coral red
	'Women & girls': '#FFB7C3', // pink
	Food: '#E6AA68', // ochre
	Peace: '#7C6C77', // mauve grey
	'LGBTQ+': '#485696', // violet
	"Children's rights": '#C3ACCE' // lilac
};

// Width ← Scope (wider house = bigger reach)
export const SCOPE_WIDTH = { Global: 96, Regional: 82, Country: 70 };

// Floors above ground ← Series start (longer series = taller house)
export function upperFloors(seriesStart) {
	if (!seriesStart) return 1;
	if (seriesStart < 2000) return 3;
	if (seriesStart < 2015) return 2;
	return 1;
}

// Roof ← Kind of win
export const ROOF = {
	'Record / first': { shape: 'pointy', h: 26 },
	'Improving trend': { shape: 'flat', h: 8 },
	'Law / treaty': { shape: 'arch', h: 20 }
};

// Flower boxes ← |Change|, binned because Guinea worm (−100%) dwarfs the rest
export function flowerLevel(change) {
	if (change == null) return 0;
	const a = Math.abs(change);
	if (a < 15) return 1; // small
	if (a < 40) return 2; // medium
	return 3; // large
}

// Window shape ← Measure type
export const WINDOW = {
	Count: 'square',
	Amount: 'tall',
	Share: 'arched',
	'Legal status': 'round'
};

// Wall texture ← Certainty
export const WALL = {
	'Direct count': null, // smooth plaster
	'Official record': 'courses',
	Satellite: 'dots',
	Survey: 'hatch',
	'Modelled estimate': 'stipple'
};

// Geometry (viewBox units)
export const G = {
	ground: 50,
	floor: 34
};

export function houseGeometry(d) {
	const w = SCOPE_WIDTH[d.scope] ?? 82;
	const floors = upperFloors(d.seriesStart);
	const wallH = G.ground + floors * G.floor;
	const roof = ROOF[d.kind] ?? ROOF['Improving trend'];
	return { w, floors, wallH, roof, totalH: wallH + roof.h };
}
