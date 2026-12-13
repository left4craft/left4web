import { getServerSession } from '../../../utils/auth';
import { siteUrl } from '../../../utils/links';
import { stripe } from '../../../utils/stripe';
import { getOrCreateStripeCustomerId } from '../../../utils/stripe_customer';

export default async (req, res) => {
	const session = await getServerSession(req);
	if (!session) return res.json({ error: 'Unauthorized', success: false });

	const { user, uuid } = req.query;
	let items;
	try {
		items = Object.entries(JSON.parse(req.cookies.cart)).map(([price, product]) => ({
			...(!product.limit_one && { adjustable_quantity: { enabled: true, maximum: product.unlimited_quantity ? 999 : 99 } }),
			price,
			quantity: product.quantity
		}));
	} catch {
		return res.json({ error: 'Invalid cart', success: false });
	}

	try {
		const customer = await getOrCreateStripeCustomerId(session.user.email);
		const checkout = await stripe.checkout.sessions.create({
			allow_promotion_codes: true,
			cancel_url: `${siteUrl()}/shop/products/checkout`,
			customer,
			line_items: items,
			metadata: { mc_username: user, mc_uuid: uuid },
			mode: 'payment',
			payment_method_types: ['card'],
			success_url: `${siteUrl()}/shop/success?session_id={CHECKOUT_SESSION_ID}`
		});
		return res.json({ session_id: checkout.id, success: true, url: checkout.url });
	} catch (error) {
		console.error(error);
		return res.json({ error: 'Internal server error', success: false });
	}
};
