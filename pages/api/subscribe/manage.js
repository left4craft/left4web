import { getServerSession } from '../../../utils/auth';
import { siteUrl } from '../../../utils/links';
import { stripe } from '../../../utils/stripe';
import { getOrCreateStripeCustomerId } from '../../../utils/stripe_customer';

export default async (req, res) => {
	const session = await getServerSession(req);
	if (!session) return res.json({ error: 'Unauthorized', success: false });

	try {
		const customer = await getOrCreateStripeCustomerId(session.user.email);
		const portal = await stripe.billingPortal.sessions.create({ customer, return_url: `${siteUrl()}/shop` });
		return res.redirect(portal.url);
	} catch (error) {
		console.error(error);
		return res.json({ error: 'Internal server error', success: false });
	}
};
