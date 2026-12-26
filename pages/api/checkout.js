import { query } from '../../utils/db.js';
import { siteUrl } from '../../utils/links.js';
import { findPlayer } from '../../utils/minecraft.js';
import { offers } from '../../utils/offers.js';
import { stripe } from '../../utils/stripe.js';

export default async (req, res) => {
	if (req.method !== 'POST') return res.status(405).end();
	const { gift, name, plan } = req.body ?? {};
	const offer = Object.hasOwn(offers, plan) ? offers[plan] : null;
	if (!offer) return res.status(400).json({ error: 'Choose Monthly or Forever.' });

	try {
		const player = await findPlayer(name);
		if (!player) return res.status(404).json({ error: 'No Java account with that name.' });

		// now() also keeps Hyperdrive from answering out of its cache.
		const { rows } = await query('SELECT until IS NULL AS forever, until > now() AS monthly FROM patrons WHERE uuid = $1', [player.uuid]);
		if (rows[0]?.forever) return res.status(409).json({ error: `${player.name} already has Patron forever.` });
		if (rows[0]?.monthly && plan === 'monthly') return res.status(409).json({ error: `${player.name} is already a monthly Patron.` });

		const purchase = { metadata: { ...(gift === true && { gift: '1' }), mc_name: player.name, mc_uuid: player.uuid, plan } };
		const session = await stripe.checkout.sessions.create({
			cancel_url: `${siteUrl()}/shop`,
			// An open page could be paid after someone else buys. Stripe's minimum is 30 minutes.
			expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
			line_items: [
				{
					price_data: {
						currency: 'usd',
						product_data: { description: player.name, name: offer.title },
						recurring: offer.recurring,
						unit_amount: offer.cents
					},
					quantity: 1
				}
			],
			mode: offer.mode,
			success_url: `${siteUrl()}/shop/success?session_id={CHECKOUT_SESSION_ID}`,
			...(offer.mode === 'subscription' ? { subscription_data: purchase } : { payment_intent_data: purchase })
		});
		return res.json({ url: session.url });
	} catch (error) {
		console.error('Could not start checkout', error);
		return res.status(500).json({ error: 'Could not open checkout. Try again.' });
	}
};
