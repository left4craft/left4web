import Link from 'next/link';
import PropTypes from 'prop-types';
import { FiCheck, FiMinus } from 'react-icons/fi';
import { toReadablePrice } from '../utils/readable_price';

export function SubscriptionCard({ rank, annual }) {
	const index = annual ? 1 : 0;
	const price = toReadablePrice(rank.price[index]);
	const savings = rank.price[0] * 12 - rank.price[1];

	return (
		<article className="flex flex-col rounded-2xl shadow-lg bg-gradient-to-r from-primary to-secondary text-white p-6">
			<h3 className="text-3xl font-medium">{rank.name}</h3>
			<p className="mt-3">
				<strong className="text-3xl">{price}</strong> / {annual ? 'year' : 'month'}
			</p>
			{annual && savings > 0 && <p className="mt-2 text-sm text-white">Save {toReadablePrice(savings)} per year</p>}
			<ul className="space-y-3 text-sm my-6">
				{rank.perks_enabled.map((perk) => (
					<li key={perk} className="flex items-start gap-2">
						<FiCheck aria-hidden="true" className="flex-none mt-1 text-white" />
						{perk}
					</li>
				))}
				{rank.perks_disabled?.map((perk) => (
					<li key={perk} className="flex items-start gap-2 text-white/80">
						<FiMinus aria-hidden="true" className="flex-none mt-1" />
						<span className="sr-only">Excluded</span>
						{perk}
					</li>
				))}
			</ul>
			<Link
				href={{
					pathname: '/shop/subscription/checkout',
					query: { annual, name: rank.name, price, price_id: rank.price_id[index] }
				}}
				className="mt-auto px-3 py-3 text-sm shadow rounded-lg text-center text-white bg-dark hover:bg-light"
				style={{ width: '100%' }}
				aria-label={`Subscribe to ${rank.name}`}
			>
				Subscribe
			</Link>
		</article>
	);
}

SubscriptionCard.propTypes = {
	annual: PropTypes.bool,
	rank: PropTypes.object
};
