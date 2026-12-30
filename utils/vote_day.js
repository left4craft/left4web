const DAY = 86400000;
const START = 8 * 3600000;

// The vote day changes at 08:00 UTC. The proxy numbers days the same way.
export const voteDay = (now = Date.now()) => Math.floor((now - START) / DAY);
export const nextVoteDay = (now) => (voteDay(now) + 1) * DAY + START;
