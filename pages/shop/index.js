import { ButtonLink, Disclosure, Feedback, PageHero, SegmentedControl } from '@left4craft/ui';
import { ranks } from '@left4craft/ui/scenes/ranks';
import Link from 'next/link';
import { useState } from 'react';
import { ShopActions } from '../../components/profile';
import { SubscriptionCard } from '../../components/subscription_card';
import { OnlineTime } from '../../components/time_online';
import { discord } from '../../utils/links';
import { getRanks } from '../../utils/ranks';

const billingOptions = [
	{ label: 'Monthly', value: 'month' },
	{ label: 'Annual', value: 'year' }
];

export default function Shop({ ranks: subscriptions }) {
	const [billing, setBilling] = useState('month');

	return (
		<>
			<PageHero scene={ranks} title="Server shop">
				<p>Left4Craft is free to play. Your rank helps cover hosting.</p>
				<ShopActions showLogin>
					<ButtonLink href="/shop/products" size="small">
						Lifetime ranks &amp; cosmetics
					</ButtonLink>
				</ShopActions>
			</PageHero>
			{subscriptions.length ? (
				<section className="catalog-section">
					<div className="catalog-toolbar">
						<div>
							<h2>Rank subscriptions</h2>
							<p>First 30 days free per Minecraft account. Subscriptions renew automatically. Cancel anytime.</p>
							<p className="static-only">Enable JavaScript to subscribe.</p>
						</div>
						<div className="requires-js">
							<SegmentedControl label="Billing interval" options={billingOptions} value={billing} onChange={setBilling} />
						</div>
					</div>
					<div className="catalog-ranks">
						{subscriptions.map((rank) => (
							<SubscriptionCard key={rank.price_id[0]} rank={rank} annual={billing === 'year'} />
						))}
					</div>
				</section>
			) : (
				<Feedback state="empty" title="Ranks are temporarily unavailable">
					Please try again later.
				</Feedback>
			)}
			<section className="catalog-faq">
				<h2>Frequently asked questions</h2>
				<Disclosure summary="What does my rank support?">
					Rank subscriptions pay for the game servers, website and domain registration. They help keep Left4Craft free for everyone.
				</Disclosure>
				<Disclosure summary="How does the free trial work?">
					The first subscription on each Minecraft account includes a 30-day trial. Billing starts when the trial ends. You can cancel during the
					trial or before any renewal. See the <Link href="/tos">Terms of Service</Link> for details.
				</Disclosure>
				<Disclosure summary="Can I buy a rank for someone else?">
					Yes. Enter their Minecraft username at checkout. You can manage several active subscriptions at once.
				</Disclosure>
				<Disclosure summary="How do I use cosmetic coins and keys?">
					<p>
						Use coins to unlock balloons, pets and gadgets. Type <code>/cosmetics</code> in the Hub, Survival or Creative to open the menu.
					</p>
					<p>To use a key, right-click the “Open Treasure” chest by the Party Games portal in the Hub, or at Survival or Creative spawn.</p>
				</Disclosure>
				<Disclosure summary="Where can I get help with my order?">
					Ask on <a href={discord}>Discord</a> or email <a href="mailto:support@left4craft.org">support@left4craft.org</a>.
				</Disclosure>
			</section>
			<OnlineTime />
		</>
	);
}

export const getStaticProps = getRanks;
