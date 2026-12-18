import { ButtonLink, Feedback, PageHero } from '@left4craft/ui';
import { subscription } from '@left4craft/ui/scenes/subscription';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Checkout, { CheckoutLoading } from '../../../components/checkout';
import { ShopActions } from '../../../components/profile';

import { getRanks } from '../../../utils/ranks';
import { toReadablePrice } from '../../../utils/readable_price';

export const getStaticProps = getRanks;

export default function SubscriptionCheckout({ ranks }) {
	const { isReady, query } = useRouter();
	const [ready, setReady] = useState(false);
	useEffect(() => setReady(isReady), [isReady]);

	const priceId = query.price_id;
	const rank = ranks.find((item) => item.price_id.includes(priceId));
	const index = rank?.price_id.indexOf(priceId);

	return (
		<>
			<PageHero scene={subscription} title="Rank subscription">
				<ShopActions>
					{ready && rank && (
						<ButtonLink href="/shop" size="small">
							Compare ranks
						</ButtonLink>
					)}
				</ShopActions>
			</PageHero>
			{!ready ? (
				<CheckoutLoading title="Loading subscription…" />
			) : !rank ? (
				<Feedback state="empty" title={ranks.length ? 'Subscription not found' : 'Ranks are temporarily unavailable'}>
					<ButtonLink href="/shop">Compare ranks</ButtonLink>
				</Feedback>
			) : (
				<Checkout key={priceId} endpoint={`/api/subscribe/${encodeURIComponent(priceId)}`}>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h2>{rank.name}</h2>
						<span className="text-xl font-extrabold text-ember">
							{toReadablePrice(rank.price[index])} / {index === 1 ? 'year' : 'month'}
						</span>
					</div>
					<p>
						Each Minecraft account gets 30 days free on its first subscription. Your rank renews automatically. Cancel anytime, including during the
						trial.
					</p>
				</Checkout>
			)}
		</>
	);
}
