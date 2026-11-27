import { error } from '@sveltejs/kit';
import { LANGUAGES } from '#lib/config/i18n.js';
import { getDoor } from '#lib/data/doors.js';

export function load({ params }) {
	if (!LANGUAGES.includes(params.lang)) throw error(404, 'Not found');
	const door = getDoor(params.door);
	if (!door) throw error(404, 'No such door');
	return { lang: params.lang, door };
}
