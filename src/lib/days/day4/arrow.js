// Dec 4 · The change arrow along a circle's rim, shared by the glyphs and the legend so they
// draw the same arrowhead: a swept-back dart with a notch cut into its back.

/** Arrowhead shape, as shares of its length: half-width, and how deep the back is cut in */
const HEAD_W = 0.5;
const NOTCH = 0.3;

/**
 * An arc from angle a0 to a1 (radians, clockwise from 12 o'clock) at radius R around
 * (cx, cy), ending in an arrowhead `head` px long. The arc stops inside the head's notch so
 * the tip stays sharp.
 * @param {{cx: number, cy: number, R: number, a0: number, a1: number, head: number}} o
 * @returns {{line: string, head: string, up: boolean}}
 */
export function changeArrow({ cx, cy, R, a0, a1, head }) {
	const pt = (/** @type {number} */ a, /** @type {number} */ rad) =>
		`${(cx + rad * Math.sin(a)).toFixed(2)},${(cy - rad * Math.cos(a)).toFixed(2)}`;
	const up = a1 > a0;
	const dir = up ? -1 : 1; // towards the arrow's tail, in angle
	const base = a1 + (dir * head) / R; // where the barbs sit
	const notch = a1 + (dir * head * (1 - NOTCH)) / R;
	const tri =
		`M${pt(a1, R)}L${pt(base, R - head * HEAD_W)}` +
		`L${pt(notch, R)}L${pt(base, R + head * HEAD_W)}Z`;
	const sweep = Math.abs(a1 - a0);
	const line =
		sweep > Math.abs(notch - a1)
			? `M${pt(a0, R)}A${R},${R} 0 ${Math.abs(notch - a0) > Math.PI ? 1 : 0} ${up ? 1 : 0} ${pt(notch, R)}`
			: '';
	return { line, head: tri, up };
}
