import { findPlayer } from '../../../../utils/minecraft.js';

export default async (req, res) => {
	try {
		const player = await findPlayer(req.query.name);
		if (!player) return res.status(404).json({ error: 'No Java account with that name.' });
		res.setHeader('Cache-Control', 'max-age=3600, public');
		return res.json(player);
	} catch (error) {
		console.error('Could not look up a player', error);
		return res.status(502).json({ error: 'Could not check that name. Try again.' });
	}
};
