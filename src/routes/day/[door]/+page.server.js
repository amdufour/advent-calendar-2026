import { error } from '@sveltejs/kit';
import { getDoor, isReleased } from '#lib/data/doors.js';

// Runs on the server for every request (direct URL or client-side navigation),
// so a door's content is never sent before it is released.
export function load({ params, url }) {
	const door = getDoor(params.door);
	if (!door) throw error(404, 'No such door');

	const { day, theme, moment } = door;
	return {
		door: { day, theme, moment },
		content: isReleased(door, url) ? door : null
	};
}
