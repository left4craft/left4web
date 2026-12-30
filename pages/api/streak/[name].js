import { findStreak } from '../../../utils/streaks.js';

export default async (req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	try {
		const player = await findStreak(req.query.name);
		return player ? res.json(player) : res.status(404).json({ error: 'No Java account with that name.' });
	} catch (error) {
		console.error('Could not look up a streak', error);
		return res.status(502).json({ error: 'Could not check that name. Try again.' });
	}
};
