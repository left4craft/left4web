import { getServerSession } from '../../../utils/auth';
import { query } from '../../../utils/db';
import { siteUrl } from '../../../utils/links';
import { stripe } from '../../../utils/stripe';
import { getOrCreateStripeCustomerId } from '../../../utils/stripe_customer';

export default async (req, res) => {
	const session = await getServerSession(req);
	const { sub, user, uuid } = req.query;
	if (!session || !sub || !user || !uuid || !/^[0-9a-zA-Z_]{1,16}$/.test(user) || !/^[0-9a-zA-Z-]{36}$/.test(uuid)) {
		return res.json({ error: 'Unauthorized', success: false });
	}

	try {
		const trial = await query('SELECT mc_uuid FROM stripe_trials WHERE mc_uuid = $1', [uuid]);
		const customer = await getOrCreateStripeCustomerId(session.user.email);
		const checkout = await stripe.checkout.sessions.create({
			allow_promotion_codes: true,
			cancel_url: `${siteUrl()}/shop`,
			customer,
			line_items: [{ price: sub, quantity: 1 }],
			mode: 'subscription',
			payment_method_types: ['card'],
			subscription_data: {
				metadata: { mc_username: user, mc_uuid: uuid },
				...(trial.rows.length === 0 && { trial_period_days: 30 })
			},
			success_url: `${siteUrl()}/shop/success?session_id={CHECKOUT_SESSION_ID}`
		});
		return res.json({ session_id: checkout.id, success: true, url: checkout.url });
	} catch (error) {
		console.error(error);
		return res.json({ error: 'Internal server error', success: false });
	}
};
