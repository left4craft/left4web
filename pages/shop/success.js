import { ButtonLink, PageHero } from '@left4craft/ui';
import { delivery } from '@left4craft/ui/scenes/delivery';
import { useEffect } from 'react';
import { ShopActions } from '../../components/profile';
import { getServerSession } from '../../utils/auth';
import { finishCheckout } from '../../utils/cart';
import { stripe } from '../../utils/stripe';
import { getStripeCustomerId } from '../../utils/stripe_customer';

export default function ShopFinished({ mode, orderId }) {
	useEffect(() => {
		if (mode === 'payment') finishCheckout(orderId);
	}, [mode, orderId]);

	const subscription = mode === 'subscription';
	const title = subscription ? 'Subscription started' : mode === 'payment' ? 'Order complete' : 'Order status';
	return (
		<PageHero scene={delivery} title={title}>
			{!mode && <p>Check your purchase history before placing another order.</p>}
			<ShopActions>
				<ButtonLink href={subscription ? '/api/subscribe/manage' : '/shop/history'} variant="primary">
					{subscription ? 'Manage subscriptions' : 'View purchase history'}
				</ButtonLink>
				<ButtonLink href="/shop">Back to shop</ButtonLink>
			</ShopActions>
		</PageHero>
	);
}

export async function getServerSideProps({ req, query }) {
	const id = query.session_id;
	const unknown = { props: {} };
	if (typeof id !== 'string' || !/^cs_[a-zA-Z0-9_]+$/.test(id)) return unknown;
	try {
		const session = await getServerSession(req);
		if (!session) return unknown;
		const customer = await getStripeCustomerId(session.user.email);
		if (!customer) return unknown;
		const checkout = await stripe.checkout.sessions.retrieve(id);
		if (checkout.customer !== customer || checkout.status !== 'complete' || checkout.payment_status === 'unpaid') return unknown;
		return { props: { mode: checkout.mode, orderId: id } };
	} catch {
		return unknown;
	}
}
