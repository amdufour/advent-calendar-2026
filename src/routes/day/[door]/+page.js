import { error } from '@sveltejs/kit';
import { getDoor } from '#lib/data/doors.js';

export function load({ params }) {
	const door = getDoor(params.door);
	if (!door) throw error(404, 'No such door');
	return { door };
}
