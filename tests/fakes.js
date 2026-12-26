import { mock } from 'node:test';
import pg from 'pg';

process.env.DATABASE_URL = 'postgres://test:test@localhost:1/test';
process.env.LINK_SECRET = 'link-secret';
process.env.PATRON_SYNC_SECRET = 'sync-secret';
process.env.STRIPE_SECRET_KEY = 'sk_test_fake';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_fake';

const { stripe } = await import('../utils/stripe.js');

export const DAY = 86400;
export const T = 1800000000;
export const uuid = '069a79f4-44e9-4726-a5be-fca90e38aaf5';

export function charge(extra) {
	const metadata = { mc_name: 'Notch', mc_uuid: uuid, plan: 'forever' };
	return {
		amount: 2999,
		amount_refunded: 0,
		created: T,
		currency: 'usd',
		disputed: false,
		id: 'ch_1',
		metadata,
		refunded: false,
		status: 'succeeded',
		...extra
	};
}

export function sub(extra) {
	return {
		cancel_at: null,
		cancel_at_period_end: false,
		created: T,
		ended_at: null,
		id: 'sub_1',
		items: { data: [{ current_period_end: T + 30 * DAY, current_period_start: T }] },
		metadata: { mc_name: 'Notch', mc_uuid: uuid, plan: 'monthly' },
		status: 'active',
		...extra
	};
}

// Tests set what Stripe and Postgres answer, and read what was sent to them.
export const fake = {};
export function reset() {
	Object.assign(fake, {
		cancelled: [],
		charges: [],
		created: [],
		customers: [],
		queries: [],
		rows: [],
		sessions: [],
		subscriptions: [],
		updates: []
	});
}
reset();

async function* list(items) {
	yield* items;
}
async function query(text, params) {
	fake.queries.push([text, params]);
	return { rows: fake.rows };
}
mock.method(pg.Pool.prototype, 'query', query);
mock.method(pg.Pool.prototype, 'connect', async () => ({ query, release() {} }));
mock.method(stripe.subscriptions, 'list', () => list(fake.subscriptions));
mock.method(stripe.subscriptions, 'update', async (...args) => fake.updates.push(args));
mock.method(stripe.subscriptions, 'cancel', async (id) => fake.cancelled.push(id));
mock.method(stripe.charges, 'list', ({ customer }) => list(fake.charges.filter((item) => !customer || item.customer === customer)));
mock.method(stripe.customers, 'list', ({ email }) => list(fake.customers.filter((item) => item.email === email)));
mock.method(stripe.checkout.sessions, 'list', () => list(fake.sessions));
mock.method(stripe.checkout.sessions, 'create', async (params) => {
	fake.created.push(params);
	return { url: 'https://checkout.stripe.test/' };
});
mock.method(console, 'error', () => {});

export async function send(handler, req) {
	const res = { headers: {}, statusCode: 200 };
	Object.assign(res, {
		end: () => res,
		json: (body) => Object.assign(res, { body }),
		setHeader: (name, value) => Object.assign(res.headers, { [name]: value }),
		status: (statusCode) => Object.assign(res, { statusCode })
	});
	await handler({ headers: {}, method: 'GET', ...req }, res);
	return res;
}
