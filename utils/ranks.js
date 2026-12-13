import { stripe } from './stripe';

// Stripe lists newest first, so keep the first price per interval.
export async function getRanks() {
	try {
		const byProduct = new Map();
		const prices = stripe.prices.list({ active: true, expand: ['data.product'], limit: 100, type: 'recurring' });
		for await (const price of prices) {
			const { product, recurring, unit_amount } = price;
			if (!product.active || !product.metadata.perks_enabled || unit_amount === null || recurring.interval_count !== 1) continue;
			const rank = byProduct.get(product.id) ?? { product };
			rank[recurring.interval] ??= price;
			byProduct.set(product.id, rank);
		}
		const ranks = [];
		for (const { product, month, year } of byProduct.values()) {
			if (!month || !year) continue;
			try {
				const enabled = JSON.parse(product.metadata.perks_enabled);
				const disabled = JSON.parse(product.metadata.perks_disabled || '[]');
				if (![enabled, disabled].every((list) => Array.isArray(list) && list.every((perk) => typeof perk === 'string'))) continue;
				ranks.push({
					name: product.name,
					perks_disabled: disabled,
					perks_enabled: enabled,
					price: [month.unit_amount, year.unit_amount],
					price_id: [month.id, year.id]
				});
			} catch {
				// Missing or malformed perks shouldn't prevent other ranks from loading.
			}
		}
		ranks.sort((a, b) => a.price[0] - b.price[0]);
		return { props: { ranks }, revalidate: ranks.length ? 3600 : 60 };
	} catch (error) {
		console.error('Could not load ranks', error.message);
		return { props: { ranks: [] }, revalidate: 60 };
	}
}
