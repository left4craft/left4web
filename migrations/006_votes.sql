-- Voting streaks. The proxy records votes and works out streaks, Survival marks votes paid, and the website and bot read.
BEGIN;

-- One row per player, site and vote day. A vote day starts at 08:00 UTC.
CREATE TABLE votes (
	id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	uuid uuid NOT NULL,
	site text NOT NULL, -- NuVotifier's service name, trimmed and lowercased
	day integer NOT NULL, -- floor((unix seconds - 8 * 3600) / 86400)
	voted_at timestamptz NOT NULL,
	told boolean NOT NULL, -- the proxy showed "+$100" when it happened
	paid_at timestamptz, -- set by Survival
	UNIQUE (uuid, site, day)
);
CREATE INDEX votes_unpaid ON votes (uuid) WHERE paid_at IS NULL;

-- One row per player who ever voted. A row can be older than today: the streak is 0 once "until" has passed,
-- and "sites" only counts for the day in "day".
CREATE TABLE streaks (
	uuid uuid PRIMARY KEY,
	name text NOT NULL,
	streak integer NOT NULL,
	best integer NOT NULL,
	freezes integer NOT NULL,
	lost integer NOT NULL,
	lost_until integer NOT NULL,
	day integer NOT NULL, -- the day "sites" belongs to; every earlier day is settled
	sites text[] NOT NULL,
	new_frozen integer NOT NULL, -- news the player has not seen yet
	new_lost integer NOT NULL,
	new_unlocked integer[] NOT NULL, -- in streak days
	until timestamptz NOT NULL -- when the streak ends if no more votes come
);

-- Whoever can add rows to discord_users is the game servers' role. Anyone who can read patrons or discord_users may read these too.
-- This uses pg_class because information_schema hides other roles' grants.
DO $$
DECLARE
	member name;
	privileges text;
BEGIN
	FOR member, privileges IN
		SELECT r.rolname, CASE WHEN bool_or(a.privilege_type = 'INSERT') THEN 'SELECT, INSERT, UPDATE, DELETE' ELSE 'SELECT' END
		FROM pg_class c
		CROSS JOIN aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) a
		JOIN pg_roles r ON r.oid = a.grantee
		WHERE (c.oid = to_regclass('discord_users') AND a.privilege_type IN ('SELECT', 'INSERT'))
			OR (c.oid = to_regclass('patrons') AND a.privilege_type = 'SELECT')
		GROUP BY r.rolname
	LOOP
		EXECUTE format('GRANT %s ON votes, streaks TO %I', privileges, member);
	END LOOP;
END $$;

-- Who wants a voting streak reminder on Discord. The proxy and the bot both write this.
CREATE TABLE streak_reminders (
	discord_id bigint PRIMARY KEY,
	state text NOT NULL CHECK (state IN ('off', 'asked', 'on')), -- asked: the bot has yet to send its first DM
	asked_at timestamptz NOT NULL, -- 'epoch' if it is off because the bot could not DM them
	reminded_for integer -- the vote day the last reminder was sent for, NULL if none
);

-- The bot may only be able to read discord_users through another role, so this asks what each role can do.
DO $$
DECLARE
	member name;
	privileges text;
BEGIN
	FOR member, privileges IN
		SELECT r.rolname, CASE WHEN r.oid = c.relowner THEN 'SELECT, INSERT, UPDATE, DELETE' ELSE 'SELECT, INSERT, UPDATE' END
		FROM pg_class c
		JOIN pg_roles r ON r.oid = c.relowner
			OR (has_table_privilege(r.oid, c.oid, 'SELECT') AND NOT r.rolsuper AND NOT starts_with(r.rolname, 'pg_'))
		WHERE c.oid = to_regclass('discord_users')
	LOOP
		EXECUTE format('GRANT %s ON streak_reminders TO %I', privileges, member);
	END LOOP;
END $$;

COMMIT;
