import { Button, ButtonLink, Feedback, PageHero, Panel } from '@left4craft/ui';
import { history } from '@left4craft/ui/scenes/history';
import History from '../../components/history';
import { ShopActions } from '../../components/profile';
import { getServerSession } from '../../utils/auth';
import { signIn, useSession } from '../../utils/auth-client';
import { stripe } from '../../utils/stripe';
import { getStripeCustomerId } from '../../utils/stripe_customer';

export default function HistoryPage({ orders, userId, failed }) {
	const { data: session, isPending, error } = useSession();
	return (
		<>
			<PageHero scene={history} title="Purchase history">
				<ShopActions>
					<ButtonLink href="/shop" size="small">
						Back to shop
					</ButtonLink>
				</ShopActions>
			</PageHero>
			<Panel className="shop-history grid min-w-0 gap-5">
				{isPending ? (
					<>
						<div className="requires-js">
							<Feedback state="loading" title="Loading purchases…" />
						</div>
						<p className="static-only">Enable JavaScript to view your receipts.</p>
					</>
				) : failed || (error && error.status !== 401) || (session && session.user.id !== userId) ? (
					<Feedback state="error" title="Could not load purchases" retry={() => window.location.reload()} />
				) : !session ? (
					<div className="flex justify-center">
						<Button onClick={signIn}>Log in to see your receipts</Button>
					</div>
				) : (
					<History orders={orders} />
				)}
			</Panel>
		</>
	);
}

export async function getServerSideProps({ req }) {
	try {
		const session = await getServerSession(req);
		if (!session) return { props: { orders: [] } };

		const customer = await getStripeCustomerId(session.user.email);
		if (!customer) return { props: { orders: [], userId: session.user.id } };
		const charges = await stripe.charges.list({ customer, limit: 100 });

		const orders = charges.data
			.filter((charge) => charge.status === 'succeeded' && charge.paid)
			.map((charge) => ({
				amount: charge.amount,
				currency: charge.currency,
				id: charge.id,
				name: charge.description || charge.receipt_number || 'Shop order',
				receipt: charge.receipt_url || null,
				refund: charge.amount_refunded,
				timestamp: charge.created * 1000
			}));
		return { props: { orders, userId: session.user.id } };
	} catch (error) {
		console.error('Could not load purchase history', error);
		return { props: { failed: true } };
	}
}
