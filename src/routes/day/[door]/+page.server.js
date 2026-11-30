import { error } from '@sveltejs/kit';
import { getDoor, isReleased } from '#lib/data/doors.js';
import { withStory } from '#lib/server/stories.js';

// Runs on the server for every request (direct URL or client-side navigation),
// so a door's content is never sent before it is released.
export function load({ params, url }) {
	const door = getDoor(params.door);
	if (!door) throw error(404, 'No such door');

	// public: the date and what the village already shows (the house's look)
	// (doors.js holds only public fields; the story comes from the server-only stories.js)
	return {
		door,
		content: isReleased(door, url) ? withStory(door) : null
	};
}
