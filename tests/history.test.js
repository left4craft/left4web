import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { charge, fake, reset, sub } from './fakes.js';

const { sendLink } = await import('../pages/api/history.js');
const { createToken, findPurchases, readEmail, readToken } = await import('../utils/history.js');

beforeEach(reset);

const guest = (email, item) => ({ customer: null, customer_details: { email }, payment_intent: { latest_charge: item }, subscription: null });

test('A link works for an hour and cannot be changed', () => {
	const now = Date.now();
	const token = createToken('mum@example.com', now);
	assert.equal(readToken(token, now + 59 * 60_000), 'mum@example.com');
	assert.equal(readToken(`${token}.`, now), 'mum@example.com');
	assert.equal(readToken(token, now + 61 * 60_000), null);
	const [, mac] = token.split('.');
	const body = Buffer.from(JSON.stringify(['dad@example.com', 9999999999])).toString('base64url');
	for (const bad of [`${body}.${mac}`, `${token}x`, `${token}; Path=/`, body, '', undefined, [token, token]]) assert.equal(readToken(bad), null);
	process.env.LINK_SECRET = '';
	assert.throws(() => createToken('mum@example.com'));
	process.env.LINK_SECRET = 'link-secret';
});

test('Only one plain address is accepted', () => {
	assert.equal(readEmail(' Mum@Example.com '), 'Mum@Example.com');
	for (const bad of ['mum', 'a@b.c,d@e.f', '<a@b.c>', 'a b@c.d', ['a@b.c'], undefined]) assert.equal(readEmail(bad), null);
});

test('Purchases include renewals and never another buyer', async () => {
	const renewal = { customer: 'cus_1', description: 'Subscription update', metadata: {} };
	fake.sessions = [
		guest('Mum@example.com', charge({ receipt_url: 'https://receipt.test' })),
		guest('grandmum@example.com', charge({ id: 'ch_other' })),
		{ customer: 'cus_1', customer_details: { email: 'mum@example.com' }, payment_intent: null, subscription: sub() }
	];
	fake.charges = [charge({ ...renewal, amount: 499, created: 1, id: 'ch_2' }), charge({ ...renewal, id: 'ch_3', status: 'failed' })];
	const { email, orders } = await findPurchases('mum@example.com');
	assert.equal(email, 'Mum@example.com');
	assert.deepEqual(
		orders.map(({ id, name }) => [id, name]),
		[
			['ch_1', 'Patron, forever'],
			['ch_2', 'Patron, monthly']
		]
	);
});

test('The link goes to the address in Stripe, and to nobody without purchases', async () => {
	const sent = [];
	const mailer = { send: async (mail) => sent.push(mail) };
	await sendLink(mailer, 'mike@example.com');
	assert.equal(sent.length, 0);
	fake.sessions = [guest('mike@example.com', charge())];
	// The Kelvin sign lower-cases to a plain k.
	await sendLink(mailer, 'mi\u212Ae@example.com');
	assert.equal(sent[0].to, 'mike@example.com');
	assert.equal(readToken(/token=([\w.-]+)"/.exec(sent[0].html)[1]), 'mike@example.com');
});
