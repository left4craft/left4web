import { refresh } from '../../../utils/patrons.js';
import { stripe } from '../../../utils/stripe.js';

export const config = { api: { bodyParser: false } };

export default async (req, res) => {
	if (req.method !== 'POST') return res.status(405).end();
	try {
		// Stripe verifies the signature against the original bytes.
		const chunks = [];
		for await (const chunk of req) chunks.push(chunk);
		await stripe.webhooks.constructEventAsync(Buffer.concat(chunks), req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
	} catch (error) {
		console.error('Rejected a Stripe event', error.message);
		return res.status(400).end();
	}
	try {
		await refresh();
	} catch (error) {
		console.error('Could not refresh patrons', error);
		// Stripe sends the event again.
		return res.status(500).end();
	}
	return res.status(200).end();
};
