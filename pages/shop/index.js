import Link from 'next/link';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { Footer } from '../../components/footer';
import { Hero } from '../../components/hero';
import { discord } from '../../components/join';
import { Navbar } from '../../components/navbar';
import { Profile } from '../../components/profile';
import { SubscriptionCard } from '../../components/subscription_card';
import { OnlineTime } from '../../components/time_online';
import { signIn, signOut, useSession } from '../../utils/auth-client';
import { stripe } from '../../utils/stripe';

export default function Shop(props) {
	const { data: session, isPending: loading } = useSession();

	const [isAnnual, setAnnual] = useState(false);

	return (
		<div>
			<Navbar />
			<Profile loading={loading} session={session} signIn={signIn} signOut={signOut} />

			<Hero title="Shop" />

			<main className="craft-wrap pt-8">
				<div className="text-center text-white">
					<h2 className="text-3xl font-bold">Server ranks</h2>
					<p className="max-w-xl mx-auto mt-4 leading-relaxed text-gray-300">
						Left4Craft has been free to play since 2013. A rank helps pay for hosting and gives you extra perks.
					</p>
					<p className="mt-3 text-sm text-gray-300">
						First subscription on a Minecraft account? Get a 30-day free trial. Ranks renew automatically until you cancel.
					</p>
					<Link href="/shop/products" className="mt-4 inline-block text-white underline underline-offset-4">
						Lifetime ranks and cosmetics
					</Link>
				</div>

				{props.stripe_subscriptions.length ? (
					<>
						<div className="flex justify-center my-8">
							<div className="requires-js inline-flex gap-1 rounded-xl p-1 bg-light">
								{['Monthly', 'Annual'].map((label, i) => (
									<button
										type="button"
										key={label}
										aria-pressed={isAnnual === (i === 1)}
										onClick={() => setAnnual(i === 1)}
										className="py-3 px-6 text-sm font-bold text-white rounded-lg aria-pressed:bg-primary"
									>
										{label}
									</button>
								))}
							</div>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
							{props.stripe_subscriptions.map((rank) => (
								<SubscriptionCard key={rank.name} rank={rank} annual={isAnnual} />
							))}
						</div>
					</>
				) : (
					<p className="my-8 text-center text-gray-300">Ranks are temporarily unavailable. Please try again later.</p>
				)}
				<OnlineTime />
			</main>
			<div className="bg-primary bg-grass-pattern bg-repeat py-16 px-4 text-white">
				<div className="mx-auto max-w-6xl flex flex-col md:flex-row">
					<h2 className="mb-8 md:pr-8 w-full md:w-1/3 text-3xl font-extrabold leading-9">Frequently asked questions</h2>
					<dl className="w-full md:w-2/3">
						<dt className="mb-4">
							<h3 className="text-xl font-semibold">Why does Left4Craft need money?</h3>
						</dt>
						<dd className="mb-10 text-white leading-relaxed">
							<p>
								Rank subscriptions cover ongoing costs such as server hosting, the website and domain registration. They help keep the server free to
								join.
							</p>
						</dd>
						<dt className="mb-4">
							<h3 className="text-xl font-semibold">Is there a free trial? Can I cancel at any time?</h3>
						</dt>
						<dd className="mb-10 text-white leading-relaxed">
							<p>
								Each Minecraft account gets a 30-day trial on its first subscription. Billing starts at the end of the trial. You can cancel at any
								time, including during the trial. For details, see our{' '}
								<u>
									<Link href="/tos">Terms of Service</Link>
								</u>
								.
							</p>
						</dd>
						<dt className="mb-4">
							<h3 className="text-xl font-semibold">Can I buy a rank for someone else?</h3>
						</dt>
						<dd className="mb-10 text-white leading-relaxed">
							<p>Yes! Simply enter their Minecraft username during the checkout process. You can manage multiple active subscriptions at once.</p>
						</dd>
						<dt className="mb-4">
							<h3 className="text-xl font-semibold">What are cosmetic coins and keys used for? How do I use them?</h3>
						</dt>
						<dd className="mb-10 text-white leading-relaxed">
							<p>
								Cosmetic coins and keys can be used to obtain cosmetic items in-game such as balloons, pets, and gadgets. To open the cosmetics menu,
								go to hub, survival, or creative and use &quot;/cosmetics&quot;. To use a key, go to hub (by the party games portal), survival spawn,
								or creative spawn, and right click the chest that says &quot;Open Treasure.&quot;
							</p>
						</dd>
						<dt className="mb-4">
							<h3 className="text-xl font-semibold">Where can I get help with my order?</h3>
						</dt>
						<dd className="mb-10 text-white leading-relaxed">
							<p>
								Ask for help on{' '}
								<a className="underline" href={discord}>
									Discord
								</a>{' '}
								or email{' '}
								<a className="underline" href="mailto:support@left4craft.org">
									support@left4craft.org
								</a>
								.
							</p>
						</dd>
					</dl>
				</div>
			</div>
			<Footer />
		</div>
	);
}

Shop.propTypes = { stripe_subscriptions: PropTypes.array };

export async function getStaticProps() {
	// if Stripe is unreachable at build time, build an empty shop;
	// ISR retries shortly after deploy
	let products;
	try {
		products = await stripe.products.list({ limit: 99 });
	} catch (e) {
		console.error(e);
		return {
			props: { stripe_subscriptions: [] },
			revalidate: 60
		};
	}

	const stripe_subscriptions = [];
	for (const product of products.data) {
		// validate subscription metadata
		if (!product.metadata.perks_enabled) continue;
		try {
			JSON.parse(product.metadata.perks_enabled);
			product.metadata.perks_disabled && JSON.parse(product.metadata.perks_disabled);
		} catch {
			continue;
		}

		// get the price
		const prices = (await stripe.prices.search({ query: `active:"true" AND product:"${product.id}" AND type:"recurring"` })).data;
		// skip product if it's missing price data
		if (!prices || prices.length < 2) continue;

		const monthly_idx = prices[0].recurring.interval === 'month' ? 0 : 1;
		const yearly_idx = 1 - monthly_idx;

		stripe_subscriptions.push({
			name: product.name,
			perks_disabled: product.metadata.perks_disabled ? JSON.parse(product.metadata.perks_disabled) : null,
			perks_enabled: JSON.parse(product.metadata.perks_enabled),
			price: [prices[monthly_idx].unit_amount, prices[yearly_idx].unit_amount],
			price_id: [prices[monthly_idx].id, prices[yearly_idx].id]
		});
	}

	// sort subscriptions by price in ascending order
	stripe_subscriptions.sort((a, b) => a.price[0] - b.price[0]);

	// console.log(JSON.stringify(stripe_subscriptions, null, 2));

	return {
		props: { stripe_subscriptions: stripe_subscriptions },
		// note: this used to be nested inside props, so the shop never actually revalidated
		revalidate: 3600
	};
}
