import { useEffect, useState } from 'react';

function limit(product) {
	return product.limit_one ? 1 : product.unlimited_quantity ? 999 : 99;
}

// Keep cart cookies small by excluding descriptions and images.
function line(product, quantity) {
	return {
		...(product.limit_one && { limit_one: true }),
		...(product.unlimited_quantity && { unlimited_quantity: true }),
		name: product.name,
		price: product.price,
		quantity: Math.min(limit(product), quantity)
	};
}

function readCart() {
	try {
		const value = document.cookie.split('; ').find((entry) => entry.startsWith('cart='));
		if (!value) return {};
		const entries = Object.entries(JSON.parse(decodeURIComponent(value.slice(5))));
		return Object.fromEntries(
			entries
				.filter(
					([id, item]) =>
						id.startsWith('price_') &&
						typeof item?.name === 'string' &&
						Number.isInteger(item.price) &&
						Number.isInteger(item.quantity) &&
						item.quantity > 0
				)
				.map(([id, item]) => [id, line(item, item.quantity)])
		);
	} catch {
		return {};
	}
}

function saveCart(cart) {
	const value = Object.keys(cart).length ? encodeURIComponent(JSON.stringify(cart)) : '; Max-Age=0';
	// biome-ignore lint/suspicious/noDocumentCookie: the Pages API reads this cart on checkout, including in browsers without CookieStore.
	document.cookie = `cart=${value}; Path=/; SameSite=Lax`;
}

export function rememberCheckout(id) {
	try {
		sessionStorage.setItem('checkout', JSON.stringify([id, readCart()]));
	} catch {
		// Checkout still works without storage.
	}
}

// Clear only the cart submitted for this order.
export function finishCheckout(id) {
	try {
		if (sessionStorage.getItem('checkout') !== JSON.stringify([id, readCart()])) return;
		sessionStorage.removeItem('checkout');
		saveCart({});
	} catch {
		return;
	}
}

export function useCart() {
	const [cart, setCart] = useState(null);
	useEffect(() => {
		setCart(readCart());
	}, []);
	useEffect(() => {
		if (cart !== null) saveCart(cart);
	}, [cart]);

	function add(product) {
		setCart((current) => ({
			...current,
			[product.id]: line(product, (current?.[product.id]?.quantity || 0) + 1)
		}));
	}

	function setQuantity(id, quantity) {
		setCart((current) => {
			if (!current?.[id] || !Number.isInteger(quantity)) return current;
			const next = { ...current };
			if (quantity <= 0) delete next[id];
			else next[id] = line(current[id], quantity);
			return next;
		});
	}

	const items = Object.entries(cart ?? {}).map(([id, item]) => ({
		id,
		max: limit(item),
		name: item.name,
		quantity: item.quantity,
		unitAmount: item.price
	}));
	return { add, items, ready: cart !== null, setQuantity };
}
