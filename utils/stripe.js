import Stripe from 'stripe';

// Worker secrets are available at request time.
let client = null;

function instance() {
	if (!client) {
		client = new Stripe(process.env.STRIPE_SECRET_KEY, {
			appInfo: {
				name: 'Left4Craft Store',
				version: '0.2'
			}
		});
	}
	return client;
}

export const stripe = new Proxy({}, { get: (_target, prop) => instance()[prop] });
