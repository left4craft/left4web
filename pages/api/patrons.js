import { createHash, timingSafeEqual } from 'node:crypto';
import { query } from '../../utils/db.js';

const digest = (value) => createHash('sha256').update(value).digest();

export default async (req, res) => {
	res.setHeader('Cache-Control', 'no-store');
	const secret = process.env.PATRON_SYNC_SECRET;
	if (!secret || !timingSafeEqual(digest(req.headers.authorization ?? ''), digest(`Bearer ${secret}`))) return res.status(401).end();
	// now() keeps Hyperdrive from answering out of its cache.
	const { rows } = await query('SELECT uuid, name, until, paid_until, renews, gift, now() FROM patrons');
	return res.json({ patrons: rows.map(({ now, ...patron }) => patron) });
};
