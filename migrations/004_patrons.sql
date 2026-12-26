-- A copy of what Stripe says, rewritten by utils/patrons.js. Rows are never deleted.
CREATE TABLE patrons (
	uuid uuid PRIMARY KEY,
	name text NOT NULL,
	until timestamptz, -- NULL is forever, a past date has ended
	paid_until timestamptz, -- until without the extra days, for display
	renews boolean NOT NULL,
	gift boolean NOT NULL DEFAULT false
);
