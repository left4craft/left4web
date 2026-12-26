import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { fake, reset, send, uuid } from './fakes.js';

const { default: checkout } = await import('../pages/api/checkout.js');

let playerdb;
beforeEach(() => {
	reset();
	playerdb = () => Response.json({ code: 'player.found', data: { player: { id: uuid, username: 'Notch' } } });
});
mock.method(globalThis, 'fetch', async () => playerdb());

const buy = (plan, name = 'notch', gift = false) => send(checkout, { body: { gift, name, plan }, method: 'POST' });

test('Monthly is a subscription and forever is one payment, both with the player attached', async () => {
	assert.deepEqual((await buy('monthly')).body, { url: 'https://checkout.stripe.test/' });
	await buy('forever');
	const [monthly, forever] = fake.created;
	const price = ({ line_items: [{ price_data: data }] }) => [data.currency, data.unit_amount, data.recurring?.interval];
	assert.equal(monthly.mode, 'subscription');
	assert.deepEqual(price(monthly), ['usd', 499, 'month']);
	assert.deepEqual(monthly.subscription_data.metadata, { mc_name: 'Notch', mc_uuid: uuid, plan: 'monthly' });
	assert.equal(forever.mode, 'payment');
	assert.deepEqual(price(forever), ['usd', 2999, undefined]);
	assert.deepEqual(forever.payment_intent_data.metadata, { mc_name: 'Notch', mc_uuid: uuid, plan: 'forever' });
});

test('A gift is marked, and a checkout page closes after half an hour', async () => {
	await buy('forever', 'notch', true);
	await buy('monthly', 'notch', 'yes');
	const [gift, other] = fake.created;
	assert.deepEqual(gift.payment_intent_data.metadata, { gift: '1', mc_name: 'Notch', mc_uuid: uuid, plan: 'forever' });
	assert.equal(other.subscription_data.metadata.gift, undefined);
	const minutes = (gift.expires_at - Date.now() / 1000) / 60;
	assert.ok(minutes > 30 && minutes <= 31);
});

test('Checkout refuses bad input before asking Stripe', async () => {
	assert.equal((await buy('toString')).statusCode, 400);
	assert.equal((await send(checkout, { body: null, method: 'POST' })).statusCode, 400);
	assert.deepEqual((await buy('monthly', '../a')).body, { error: 'No Java account with that name.' });
	playerdb = () => Response.json({ code: 'minecraft.invalid_username', data: {} }, { status: 400 });
	assert.deepEqual((await buy('monthly')).body, { error: 'No Java account with that name.' });
	playerdb = () => Response.json({ code: 'minecraft.api_failure', data: {} }, { status: 500 });
	assert.equal((await buy('monthly')).statusCode, 500);
	assert.equal(fake.created.length, 0);
});

test('Checkout refuses what the player already has', async () => {
	fake.rows = [{ forever: true, monthly: null }];
	assert.deepEqual((await buy('monthly')).body, { error: 'Notch already has Patron forever.' });
	assert.equal((await buy('forever')).statusCode, 409);
	fake.rows = [{ forever: false, monthly: true }];
	assert.deepEqual((await buy('monthly')).body, { error: 'Notch is already a monthly Patron.' });
	assert.equal(fake.created.length, 0);
	assert.equal((await buy('forever')).statusCode, 200);
	// Renewal may be off, but the paid time is still running.
	assert.doesNotMatch(fake.queries.at(-1)[0], /renews/);
});
