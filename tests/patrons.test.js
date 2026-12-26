import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { beforeEach, test } from 'node:test';
import { charge, DAY, fake, reset, send, sub, T, uuid } from './fakes.js';

const { default: patrons } = await import('../pages/api/patrons.js');
const { config, default: webhook } = await import('../pages/api/stripe/webhook.js');
const { patronRows, refresh } = await import('../utils/patrons.js');
const { stripe } = await import('../utils/stripe.js');

beforeEach(reset);

test('Patron ends when the status says so', () => {
	const cases = [
		[{}, T + 30 * DAY, T + 33 * DAY, true],
		[{ cancel_at_period_end: true }, T + 30 * DAY, T + 33 * DAY, false],
		[{ cancel_at: T + 30 * DAY }, T + 30 * DAY, T + 33 * DAY, false],
		[{ status: 'past_due' }, T, T + 7 * DAY, true],
		[{ ended_at: T + 12 * DAY, status: 'canceled' }, T + 12 * DAY, T + 12 * DAY, false],
		[{ status: 'unpaid' }, T, T, false]
	];
	for (const [extra, paidUntil, until, renews] of cases) {
		assert.deepEqual(patronRows([sub(extra)], []), [{ gift: false, name: 'Notch', paidUntil, renews, until, uuid }], JSON.stringify(extra));
	}
	assert.deepEqual(patronRows([sub({ status: 'incomplete_expired' })], []), []);
});

test('Forever lasts until a full refund or a dispute', () => {
	const until = (extra, subs = []) => patronRows(subs, [charge(extra)])[0]?.until;
	assert.equal(until({}), null);
	assert.equal(until({ amount_refunded: 500 }), null);
	assert.equal(until({ refunded: true }), 0);
	assert.equal(until({ disputed: true }), 0);
	assert.equal(until({ status: 'failed' }), undefined);
	assert.equal(until({ refunded: true }, [sub()]), T + 33 * DAY);
});

test('A player gets one row with the newest name and the latest end', () => {
	const old = sub({
		created: T - 90 * DAY,
		ended_at: T - 60 * DAY,
		metadata: { mc_name: 'OldName', mc_uuid: uuid, plan: 'monthly' },
		status: 'canceled'
	});
	assert.deepEqual(patronRows([sub(), old], []), [{ gift: false, name: 'Notch', paidUntil: T + 30 * DAY, renews: true, until: T + 33 * DAY, uuid }]);
});

test('Gift comes from the purchase that decides the end', () => {
	const gift = (item) => ({ ...item, metadata: { ...item.metadata, gift: '1' } });
	const ended = { ended_at: T - DAY, status: 'canceled' };
	assert.equal(patronRows([gift(sub())], [])[0].gift, true);
	assert.equal(patronRows([sub(), gift(sub(ended))], [])[0].gift, false);
	assert.equal(patronRows([sub()], [gift(charge())])[0].gift, true);
	assert.equal(patronRows([sub()], [gift(charge({ refunded: true }))])[0].gift, false);
});

test('Refresh writes under a lock, ignores other purchases and stops monthly after forever', async () => {
	fake.subscriptions = [sub(), sub({ id: 'sub_old', metadata: { mc_username: 'Old', mc_uuid: 'old' } })];
	fake.charges = [charge(), charge({ id: 'ch_old', metadata: {} })];
	assert.deepEqual(await refresh(), [{ gift: false, name: 'Notch', paidUntil: null, renews: false, until: null, uuid }]);
	const [begin, lock, insert, commit] = fake.queries;
	assert.equal(begin[0], 'BEGIN');
	assert.match(lock[0], /pg_advisory_xact_lock/);
	assert.deepEqual(insert[1], [[uuid], ['Notch'], [null], [null], [false], [false]]);
	assert.equal(commit[0], 'COMMIT');
	assert.deepEqual(fake.updates, [['sub_1', { cancel_at_period_end: true }]]);

	fake.updates = [];
	fake.subscriptions = [sub({ cancel_at_period_end: true })];
	await refresh();
	assert.deepEqual(fake.updates, []);

	// A failed renewal would be charged again.
	fake.subscriptions = [sub({ cancel_at_period_end: true, status: 'past_due' })];
	await refresh();
	assert.deepEqual(fake.cancelled, ['sub_1']);
	assert.deepEqual(fake.updates, []);
});

test('Refresh keeps one monthly payment per player', async () => {
	const other = sub({ created: T - DAY, id: 'sub_other', metadata: { mc_name: 'Alex', mc_uuid: 'alex', plan: 'monthly' } });
	fake.subscriptions = [sub({ created: T + 1, id: 'sub_2' }), sub(), other];
	await refresh();
	assert.deepEqual(fake.updates, [['sub_2', { cancel_at_period_end: true }]]);
	assert.deepEqual(fake.cancelled, []);

	fake.updates = [];
	fake.subscriptions = [sub({ status: 'past_due' }), sub({ created: T + 1, id: 'sub_2' })];
	await refresh();
	assert.deepEqual(fake.updates, []);
	assert.deepEqual(fake.cancelled, ['sub_1']);
});

async function deliver(secret) {
	const payload = JSON.stringify({ id: 'evt_1', object: 'event', type: 'charge.succeeded' });
	const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
	const req = Object.assign(Readable.from([Buffer.from(payload)]), { headers: { 'stripe-signature': signature }, method: 'POST' });
	const res = { end: () => res, status: (code) => Object.assign(res, { code }) };
	await webhook(req, res);
	return res.code;
}

test('The webhook answers 400 for a bad signature and 500 for our own failures', async (t) => {
	assert.equal(config.api.bodyParser, false);
	assert.equal(await deliver('whsec_wrong'), 400);
	assert.equal(fake.queries.length, 0);
	assert.equal(await deliver('whsec_fake'), 200);
	assert.equal(fake.queries.at(-1)[0], 'COMMIT');
	t.mock.method(stripe.subscriptions, 'list', () => {
		throw new Error('Stripe is down');
	});
	assert.equal(await deliver('whsec_fake'), 500);
	assert.equal(fake.queries.at(-1)[0], 'ROLLBACK');
});

test('The patrons list needs the secret', async () => {
	const get = (authorization) => send(patrons, { headers: { authorization } });
	const row = { gift: true, name: 'Notch', paid_until: null, renews: false, until: null, uuid };
	fake.rows = [{ ...row, now: new Date() }];
	assert.equal((await get(undefined)).statusCode, 401);
	assert.equal((await get('Bearer wrong')).statusCode, 401);
	assert.equal((await get('sync-secret')).statusCode, 401);
	const res = await get('Bearer sync-secret');
	assert.deepEqual(res.body, { patrons: [row] });
	assert.equal(res.headers['Cache-Control'], 'no-store');

	process.env.PATRON_SYNC_SECRET = '';
	assert.equal((await get('Bearer ')).statusCode, 401);
	process.env.PATRON_SYNC_SECRET = 'sync-secret';
});
