import { ButtonLink, Feedback, PageHero, SegmentedControl } from '@left4craft/ui';
import { market } from '@left4craft/ui/scenes/market';
import Head from 'next/head';
import { useState } from 'react';
import Cart from '../../../components/cart';
import ProductCard from '../../../components/product_card';
import { ShopActions } from '../../../components/profile';
import { useCart } from '../../../utils/cart';
import { catalogJsonLd } from '../../../utils/catalog_schema';
import { stripe } from '../../../utils/stripe';

const categoryNotes = {
	'Cosmetic Chest Keys': 'Use keys at the Open Treasure chest in the Hub or at Survival or Creative spawn.',
	'Cosmetic Coins': 'Spend coins on balloons, pets and gadgets with /cosmetics.',
	'Lifetime Ranks': 'Lifetime ranks include one year of cosmetics.'
};

export default function ProductPage({ catalog }) {
	const categories = Object.keys(catalog);
	const jsonLd = catalogJsonLd(catalog);
	const [category, setCategory] = useState(categories[0]);
	const { items, ready, add, setQuantity } = useCart();
	const count = items.reduce((total, item) => total + item.quantity, 0);

	return (
		<>
			{jsonLd && (
				<Head>
					<script type="application/ld+json">{jsonLd}</script>
				</Head>
			)}
			<PageHero scene={market} title="One-time purchases">
				<ShopActions showLogin>
					<ButtonLink href="/shop" size="small">
						Rank subscriptions
					</ButtonLink>
				</ShopActions>
			</PageHero>
			{categories.length ? (
				<div className="catalog-section">
					<p className="static-only">Enable JavaScript to add items to your cart and check out.</p>
					<div className="catalog-toolbar requires-js">
						<SegmentedControl
							label="Product category"
							options={categories.map((value) => ({ label: value, value }))}
							value={category}
							onChange={setCategory}
						/>
						<span aria-live="polite" className="sr-only">
							{count} items in cart
						</span>
						{count > 0 && (
							<ButtonLink href="#cart" size="small">
								Cart ({count})
							</ButtonLink>
						)}
					</div>
					{categories.map((name) => (
						<section className="catalog-category" key={name} data-selected={category === name}>
							<h2>{name}</h2>
							{categoryNotes[name] && <p>{categoryNotes[name]}</p>}
							<div className="catalog-products">
								{catalog[name].map((product) => (
									<ProductCard key={product.id} product={product} item={items.find((item) => item.id === product.id)} add={add} ready={ready} />
								))}
							</div>
						</section>
					))}
				</div>
			) : (
				<Feedback state="empty" title="Products are temporarily unavailable">
					Please try again later.
				</Feedback>
			)}
			{items.length > 0 && <Cart items={items} setQuantity={setQuantity} />}
		</>
	);
}

export async function getStaticProps() {
	const catalog = {};
	try {
		const products = stripe.products.list({ active: true, expand: ['data.default_price'], limit: 100 });
		for await (const product of products) {
			const { default_price: price, metadata } = product;
			if (!metadata.category || !price?.active || price.recurring || price.unit_amount === null) continue;

			catalog[metadata.category] ??= [];
			catalog[metadata.category].push({
				description: product.description,
				id: price.id,
				image: product.images[0] ?? '/images/logo.png',
				limit_one: !!metadata.limit_one,
				name: product.name,
				price: price.unit_amount,
				unlimited_quantity: !!metadata.unlimited_quantity
			});
		}
		return { props: { catalog }, revalidate: 3600 };
	} catch (error) {
		console.error('Could not load products', error.message);
		return { props: { catalog: {} }, revalidate: 60 };
	}
}
