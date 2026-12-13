import { ButtonLink, Cart, Feedback, PageHero } from '@left4craft/ui';
import { checkout } from '@left4craft/ui/scenes/checkout';
import Checkout, { CheckoutLoading } from '../../../components/checkout';
import { useCart } from '../../../utils/cart';
import { toReadablePrice } from '../../../utils/readable_price';

export default function ProductCheckout() {
	const { items, ready, setQuantity } = useCart();
	return (
		<>
			<PageHero scene={checkout} title="Checkout">
				{items.length > 0 && (
					<ButtonLink href="/shop/products" size="small">
						Continue shopping
					</ButtonLink>
				)}
			</PageHero>
			{!ready ? (
				<CheckoutLoading title="Loading cart…" />
			) : !items.length ? (
				<Feedback state="empty" title="Your cart is empty">
					<ButtonLink href="/shop/products">Browse products</ButtonLink>
				</Feedback>
			) : (
				<Checkout endpoint="/api/stripe/checkout">
					<h2>Your cart</h2>
					<Cart items={items} onQuantity={setQuantity} format={toReadablePrice} />
				</Checkout>
			)}
		</>
	);
}
