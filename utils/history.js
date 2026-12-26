import { createHmac, timingSafeEqual } from 'node:crypto';
import { offers } from './offers.js';
import { stripe } from './stripe.js';

const HOUR = 60 * 60;

function sign(body) {
	if (!process.env.LINK_SECRET) throw new Error('LINK_SECRET is not set');
	return createHmac('sha256', process.env.LINK_SECRET).update(`history:${body}`).digest();
}

export function readEmail(value) {
	const email = typeof value === 'string' ? value.trim() : '';
	return email.length <= 254 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email) ? email : null;
}

export function createToken(email, now = Date.now()) {
	const body = Buffer.from(JSON.stringify([email, Math.floor(now / 1000) + HOUR])).toString('base64url');
	return `${body}.${sign(body).toString('base64url')}`;
}

// Returns the email the link was sent to, or null. Some mail apps add the full stop after the link to it.
export function readToken(token, now = Date.now()) {
	const [, body, mac] = /^([\w-]+)\.([\w-]+)\.?$/.exec(token) ?? [];
	if (!body) return null;
	const given = Buffer.from(mac, 'base64url');
	const wanted = sign(body);
	if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
	const [email, expires] = JSON.parse(Buffer.from(body, 'base64url'));
	return expires * 1000 > now ? email : null;
}

// Guests have no Stripe customer, so their payments are found through Checkout sessions.
// Customers are read too, because renewals create charges but no new session.
export async function findPurchases(email) {
	const wanted = email.toLowerCase();
	const customers = new Map();
	const orders = new Map();
	let stored = null;
	const add = (charge, title) => {
		if (charge.status !== 'succeeded') return;
		orders.set(charge.id, {
			amount: charge.amount,
			currency: charge.currency,
			id: charge.id,
			name: title || charge.description || 'Shop order',
			receipt: charge.receipt_url || null,
			refund: charge.amount_refunded,
			timestamp: charge.created * 1000
		});
	};
	// Stripe matches customer emails by case.
	for (const typed of new Set([email, wanted])) {
		const filter = { customer_details: { email: typed }, expand: ['data.payment_intent.latest_charge', 'data.subscription'], limit: 100 };
		for await (const session of stripe.checkout.sessions.list(filter)) {
			// Never rely on the filter alone to keep buyers apart.
			const buyer = session.customer_details?.email;
			if (buyer?.toLowerCase() !== wanted) continue;
			const charge = session.payment_intent?.latest_charge;
			if (session.customer) customers.set(session.customer, offers[session.subscription?.metadata.plan]?.title);
			else if (charge) add(charge, offers[charge.metadata.plan]?.title);
			else continue;
			stored ??= buyer;
		}
		for await (const customer of stripe.customers.list({ email: typed, limit: 100 })) {
			if (customer.email?.toLowerCase() !== wanted) continue;
			if (!customers.has(customer.id)) customers.set(customer.id);
			stored ??= customer.email;
		}
	}
	for (const [customer, title] of customers) {
		for await (const charge of stripe.charges.list({ customer, limit: 100 })) add(charge, title);
	}
	return { email: stored, orders: [...orders.values()].sort((a, b) => b.timestamp - a.timestamp) };
}
