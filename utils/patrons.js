import { db } from './db.js';
import { stripe } from './stripe.js';

const DAY = 86400;
// This shop has no older purchases.
const LAUNCH = Date.UTC(2026, 11, 1) / 1000;

// When the paid time ends, and when Patron does. The extra days cover late renewals and a week of card retries.
export function paidTime({ ended_at, items, status }) {
	const { current_period_end: end, current_period_start: start } = items.data[0];
	if (status === 'active' || status === 'trialing') return { paidUntil: end, until: end + 3 * DAY };
	if (status === 'past_due') return { paidUntil: start, until: start + 7 * DAY };
	return { paidUntil: ended_at ?? start, until: ended_at ?? start };
}

const live = (sub) => ['active', 'trialing', 'past_due'].includes(sub.status);
const willRenew = (sub) => live(sub) && !sub.cancel_at && !sub.cancel_at_period_end;

// One row per player. Times are in Unix seconds: null is forever and 0 is a refund.
export function patronRows(subscriptions, charges) {
	const purchases = [
		// An incomplete subscription was never paid for.
		...subscriptions.filter((sub) => !sub.status.startsWith('incomplete')).map((sub) => ({ ...sub, ...paidTime(sub), renews: willRenew(sub) })),
		...charges
			.filter((charge) => charge.status === 'succeeded')
			.map((charge) => {
				const until = charge.refunded || charge.disputed ? 0 : Infinity;
				return { ...charge, paidUntil: until, renews: false, until };
			})
	].sort((a, b) => a.created - b.created);

	const players = new Map();
	for (const { metadata, paidUntil, renews, until } of purchases) {
		const player = players.get(metadata.mc_uuid);
		const last = player && player.until >= until ? player : { gift: metadata.gift === '1', paidUntil, until };
		players.set(metadata.mc_uuid, { ...last, name: metadata.mc_name, renews: renews || !!player?.renews });
	}
	return Array.from(players, ([uuid, { gift, name, paidUntil, renews, until }]) => {
		const forever = until === Infinity;
		return { gift, name, paidUntil: forever ? null : paidUntil, renews: renews && !forever, until: forever ? null : until, uuid };
	});
}

async function withPlan(plan, list) {
	const found = [];
	for await (const item of list) if (item.metadata.plan === plan) found.push(item);
	return found;
}

// Reads everything from Stripe again, so a missed, repeated or late event does no harm.
export async function refresh() {
	const client = await db().connect();
	let subscriptions;
	let rows;
	try {
		await client.query('BEGIN');
		await client.query('SELECT pg_advisory_xact_lock(4)');
		subscriptions = await withPlan('monthly', stripe.subscriptions.list({ limit: 100, status: 'all' }));
		rows = patronRows(subscriptions, await withPlan('forever', stripe.charges.list({ created: { gte: LAUNCH }, limit: 100 })));
		await client.query(
			`INSERT INTO patrons (uuid, name, until, paid_until, renews, gift)
			 SELECT uuid, name, to_timestamp(until), to_timestamp(paid_until), renews, gift
			 FROM unnest($1::uuid[], $2::text[], $3::float8[], $4::float8[], $5::boolean[], $6::boolean[]) AS r (uuid, name, until, paid_until, renews, gift)
			 ON CONFLICT (uuid) DO UPDATE SET name = EXCLUDED.name, until = EXCLUDED.until, paid_until = EXCLUDED.paid_until,
			 renews = EXCLUDED.renews, gift = EXCLUDED.gift`,
			['uuid', 'name', 'until', 'paidUntil', 'renews', 'gift'].map((key) => rows.map((row) => row[key]))
		);
		await client.query('COMMIT');
	} catch (error) {
		await client.query('ROLLBACK');
		throw error;
	} finally {
		client.release();
	}
	// Nobody pays monthly for something they own forever, or for two months at once.
	const covered = new Set(rows.filter((row) => row.until === null).map((row) => row.uuid));
	// Keep the oldest one that is paid up.
	const payments = subscriptions.filter(live).sort((a, b) => (a.status === 'past_due') - (b.status === 'past_due') || a.created - b.created);
	for (const sub of payments) {
		const player = sub.metadata.mc_uuid;
		if (!covered.has(player)) {
			if (willRenew(sub)) covered.add(player);
		} else if (sub.status === 'past_due') {
			// Stripe keeps retrying the card until the subscription is gone.
			await stripe.subscriptions.cancel(sub.id);
		} else if (willRenew(sub)) await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true });
	}
	return rows;
}
