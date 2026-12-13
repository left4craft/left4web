import { ButtonLink, Cart, Panel } from '@left4craft/ui';
import { toReadablePrice } from '../utils/readable_price';

export default function ShopCart({ items, setQuantity }) {
	return (
		<Panel className="catalog-cart requires-js" id="cart" tabIndex={-1}>
			<h2>Cart</h2>

			<Cart items={items} format={toReadablePrice} onQuantity={setQuantity}>
				<ButtonLink href="/shop/products/checkout" variant="primary">
					Checkout
				</ButtonLink>
			</Cart>
		</Panel>
	);
}
