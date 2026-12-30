import { query } from './db.js';
import { findPlayer } from './minecraft.js';
import { nextVoteDay, voteDay } from './vote_day.js';

// Only the proxy writes this table, so a row can be older than today.
export async function getLeaderboard() {
	const { rows: leaders } = await query(
		'SELECT name, uuid, streak FROM streaks WHERE until > now() AND streak > 0 ORDER BY streak DESC, name LIMIT 10'
	);
	const { rows: records } = await query('SELECT name, best FROM streaks WHERE best > 0 ORDER BY best DESC, name LIMIT 1');
	return { leaders, record: records[0] ?? null };
}

const BACK = 7; // days a new streak needs to bring the lost one back
const WINDOW = 30; // days there are to do it

const read = (where, value) =>
	query(
		`SELECT name, uuid, streak, day, cardinality(sites) AS sites, lost, lost_until, until, now() FROM streaks WHERE ${where} ORDER BY day DESC LIMIT 1`,
		[value]
	);

function status({ day, lost, lost_until, name, now, sites, streak, until, uuid }) {
	const date = voteDay(now);
	const alive = until > now;
	const today = day === date ? sites : 0;
	// The proxy only closes a missed day when the player is next seen.
	const lostOn = !alive && streak > 0 ? voteDay(until) - 1 : null;
	const offer =
		lostOn !== null && streak >= BACK && (streak > lost || lostOn > lost_until)
			? { days: streak, last: lostOn + WINDOW }
			: { days: lost, last: lost_until };
	const current = alive ? streak : 0;
	const daysNeeded = BACK - current + (today >= 3 ? 1 : 0);
	return {
		ending: current > 0 && until <= nextVoteDay(now),
		name,
		restorable: date + daysNeeded - 1 <= offer.last ? offer.days : 0,
		streak: current,
		today,
		uuid
	};
}

// Returns null when no Java account has the name.
export async function findStreak(name) {
	if (!/^\w{1,16}$/.test(name)) return null;
	const { rows } = await read('lower(name) = lower($1)', name);
	if (rows[0]) return status(rows[0]);
	// They never voted, or changed their name since.
	const player = await findPlayer(name);
	if (!player) return null;
	const renamed = await read('uuid = $1', player.uuid);
	return { streak: 0, today: 0, ...(renamed.rows[0] && status(renamed.rows[0])), ...player };
}
