import { Button, ButtonLink, Feedback, Panel, TextField } from '@left4craft/ui';
import History from '../../components/history';
import { PhotoHero } from '../../components/photo_hero';
import { findPurchases, readToken } from '../../utils/history';
import { supportEmail } from '../../utils/links';

export default function HistoryPage({ expired, failed, orders, sent }) {
	return (
		<>
			<PhotoHero photo="shop-history" title="Purchase history">
				<ButtonLink href="/shop" size="small">
					Back to shop
				</ButtonLink>
			</PhotoHero>
			{orders ? (
				<Panel className="shop-history grid min-w-0 gap-5">
					<History orders={orders} />
				</Panel>
			) : failed ? (
				<Feedback state="error" title="Could not load purchases" retry={() => window.location.reload()} />
			) : (
				<Panel className="mx-auto grid w-full max-w-md gap-5">
					{sent ? (
						<p role="status">If that email has purchases, a link is on its way. Check your junk folder.</p>
					) : (
						<form method="post" action="/api/history" className="l4c-form">
							{expired && <p role="alert">That link expired. Get a new one.</p>}
							<TextField label="Email you paid with" name="email" type="email" autoComplete="email" maxLength={254} required />
							<Button type="submit">Send link</Button>
						</form>
					)}
					<p>
						Wrong email at checkout? <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
					</p>
				</Panel>
			)}
		</>
	);
}

export async function getServerSideProps({ query, req, res }) {
	res.setHeader('Cache-Control', 'private, no-store');
	res.setHeader('Referrer-Policy', 'no-referrer');
	try {
		if (query.token) {
			if (!readToken(query.token)) return { props: { expired: true } };
			// Take the token out of the address before any script or bookmark can keep it.
			res.setHeader('Set-Cookie', `history=${query.token}; HttpOnly; Secure; SameSite=Lax; Path=/shop/history; Max-Age=3600`);
			return { redirect: { destination: '/shop/history', permanent: false } };
		}
		if (query.sent) return { props: { sent: true } };
		const email = readToken(req.cookies.history);
		return { props: email ? { orders: (await findPurchases(email)).orders } : {} };
	} catch (error) {
		console.error('Could not load purchase history', error);
		return { props: { failed: true } };
	}
}
