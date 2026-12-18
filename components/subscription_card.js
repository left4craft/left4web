import { ButtonLink, ProductCard } from '@left4craft/ui';
import Image from 'next/image';
import { toReadablePrice } from '../utils/readable_price';
import { rankArt } from './rank_art';

export function SubscriptionCard({ rank, annual }) {
	const index = annual ? 1 : 0;
	const price = toReadablePrice(rank.price[index]);
	const savings = rank.price[0] * 12 - rank.price[1];
	const query = new URLSearchParams({ price_id: rank.price_id[index] });
	return (
		<ProductCard
			art={<Image draggable={false} alt="" src={rankArt[rank.name] ?? rankArt['User+ Rank']} width={64} height={64} />}
			name={rank.name}
			price={
				<>
					{price} <small>/ {annual ? 'year' : 'month'}</small>
					<span className="static-only">
						<br />
						{toReadablePrice(rank.price[1])} <small>/ year</small>
					</span>
				</>
			}
			description={annual && savings > 0 ? `Save ${toReadablePrice(savings)} per year` : undefined}
			perks={rank.perks_enabled}
		>
			{rank.perks_disabled?.length > 0 && (
				<ul className="catalog-excluded">
					{rank.perks_disabled.map((perk) => (
						<li key={perk}>No {perk.charAt(0).toLowerCase() + perk.slice(1)}</li>
					))}
				</ul>
			)}
			<ButtonLink className="requires-js" href={`/shop/subscription/checkout?${query}`} variant="primary" aria-label={`Subscribe to ${rank.name}`}>
				Subscribe
			</ButtonLink>
		</ProductCard>
	);
}
