import { query } from './db';
import { stripe } from './stripe';

export async function getStripeCustomerId(email) {
	const saved = await query('SELECT stripe_customer_id FROM stripe_customers WHERE email = $1', [email]);
	return saved.rows[0]?.stripe_customer_id;
}

export async function getOrCreateStripeCustomerId(email) {
	const id = await getStripeCustomerId(email);
	if (id) return id;

	const customer = await stripe.customers.create({ email });
	await query(
		`INSERT INTO stripe_customers (email, stripe_customer_id)
		 VALUES ($1, $2)
		 ON CONFLICT (email) DO NOTHING`,
		[email, customer.id]
	);
	return customer.id;
}
