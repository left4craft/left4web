import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { fake, reset, send, uuid } from './fakes.js';

const { default: streak } = await import('../pages/api/streak/[name].js');
const { getLeaderboard } = await import('../utils/streaks.js');
const { nextVoteDay, voteDay } = await import('../utils/vote_day.js');

let playerdb;
const fetched = mock.method(globalThis, 'fetch', async () => playerdb());
beforeEach(() => {
	reset();
	fetched.mock.resetCalls();
	playerdb = () => Response.json({ code: 'player.found', data: { player: { id: uuid, username: 'Notch' } } });
});

const TODAY = voteDay();
const start = (day) => new Date(day * 86400000 + 8 * 3600000);
const row = (extra) => ({
	day: TODAY,
	lost: 0,
	lost_until: 0,
	name: 'Notch',
	now: new Date(),
	sites: 0,
	streak: 0,
	until: start(TODAY + 3),
	uuid,
	...extra
});
const ask = (name) => send(streak, { query: { name } });

test('The vote day changes at 08:00 UTC', () => {
	const eight = Date.UTC(2026, 11, 29, 8);
	assert.equal(voteDay(eight), eight / 86400000 - 8 / 24);
	assert.equal(voteDay(eight - 1), voteDay(eight) - 1);
	assert.equal(nextVoteDay(eight - 1), eight);
	assert.equal(nextVoteDay(eight), eight + 86400000);
});

test('A voter is answered from the table, and never from a cache', async () => {
	fake.rows = [row({ sites: 1, streak: 13 })];
	const { body, headers } = await ask('notch');
	assert.deepEqual(body, { ending: false, name: 'Notch', restorable: 0, streak: 13, today: 1, uuid });
	assert.equal(headers['Cache-Control'], 'no-store');
	assert.equal(fetched.mock.callCount(), 0);
	assert.deepEqual(fake.queries[0][1], ['notch']);
});

test('The status is right for a row the proxy has not touched since', async () => {
	const status = async (extra) => {
		fake.rows = [row(extra)];
		const { ending, restorable, streak: days, today } = (await ask('notch')).body;
		return { days, ending, restorable, today };
	};
	// Yesterday was a full day, and there are no freezes.
	assert.deepEqual(await status({ day: TODAY - 1, sites: 3, streak: 12, until: start(TODAY + 1) }), {
		days: 12,
		ending: true,
		restorable: 0,
		today: 0
	});
	// Lost yesterday, then almost too long ago, then too long ago.
	const lost = (days) => ({ day: TODAY - 40, sites: 3, streak: 47, until: start(TODAY - days + 1) });
	assert.deepEqual(await status(lost(1)), { days: 0, ending: false, restorable: 47, today: 0 });
	assert.equal((await status(lost(24))).restorable, 47);
	assert.equal((await status(lost(25))).restorable, 0);
	// Under a week is just lost.
	assert.equal((await status({ ...lost(1), streak: 6 })).restorable, 0);
	// On the last day, the seventh full day has to be today.
	const back = { lost: 47, lost_until: TODAY };
	assert.equal((await status({ ...back, streak: 6 })).restorable, 47);
	assert.equal((await status({ ...back, streak: 5 })).restorable, 0);
	assert.equal((await status({ ...back, sites: 3, streak: 6 })).restorable, 0);
});

test('Someone who never voted has no streak', async () => {
	assert.deepEqual((await ask('notch')).body, { name: 'Notch', streak: 0, today: 0, uuid });
	assert.deepEqual(fake.queries[1][1], [uuid]);
});

test('Unknown names are refused, and a failed lookup says so', async () => {
	assert.equal((await ask('no one')).statusCode, 404);
	assert.equal(fake.queries.length, 0);
	playerdb = () => Response.json({ code: 'minecraft.invalid_username' }, { status: 400 });
	assert.deepEqual(await ask('nobody').then(({ body, statusCode }) => [statusCode, body.error]), [404, 'No Java account with that name.']);
	playerdb = () => Response.json({ code: 'api.unavailable' }, { status: 500 });
	assert.equal((await ask('nobody')).statusCode, 502);
});

test('An empty table has no leaders and no record', async () => {
	assert.deepEqual(await getLeaderboard(), { leaders: [], record: null });
});
