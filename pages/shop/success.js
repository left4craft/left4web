import { ButtonLink } from '@left4craft/ui';
import { PhotoHero } from '../../components/photo_hero';
import { refresh } from '../../utils/patrons';
import { stripe } from '../../utils/stripe';

const PROCESSING = 'Payment received. Your rank will show up in a minute.';

export default function ShopFinished({ name, status }) {
	return (
		<PhotoHero photo="shop-success" title={name ? `${name} is a Patron` : 'Patron'}>
			<p>{status}</p>
			<div className="flex flex-wrap justify-center gap-2">
				<ButtonLink href="/shop/history" size="small">
					Purchase history
				</ButtonLink>
				<ButtonLink href="/shop" size="small">
					Back to shop
				</ButtonLink>
			</div>
		</PhotoHero>
	);
}

export async function getServerSideProps({ query }) {
	const shop = { redirect: { destination: '/shop', permanent: false } };
	if (!/^cs_\w+$/.test(query.session_id)) return shop;
	let checkout;
	try {
		checkout = await stripe.checkout.sessions.retrieve(query.session_id, { expand: ['payment_intent', 'subscription'] });
	} catch (error) {
		if (error.statusCode === 404) return shop;
		console.error('Could not read a checkout session', error);
		return { props: { status: PROCESSING } };
	}
	const { mc_name: name, mc_uuid: uuid } = (checkout.subscription ?? checkout.payment_intent)?.metadata ?? {};
	const recent = checkout.created > Date.now() / 1000 - 2 * 86400;
	if (!name || checkout.status !== 'complete' || !recent) return shop;
	if (checkout.payment_status === 'unpaid') return { props: { status: PROCESSING } };
	let patron;
	try {
		patron = (await refresh()).find((row) => row.uuid === uuid);
	} catch (error) {
		console.error('Could not refresh patrons', error);
	}
	if (!patron) return { props: { name, status: PROCESSING } };
	if (patron.until === null) return { props: { name, status: 'Forever.' } };
	// Refunded or cancelled since.
	if (!patron.renews) return shop;
	const renewal = new Date(patron.paidUntil * 1000);
	return { props: { name, status: `Renews ${renewal.toLocaleDateString('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' })}.` } };
}
