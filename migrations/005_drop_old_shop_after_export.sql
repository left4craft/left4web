-- Export these tables before running this. It cannot be undone.
-- Run it only after the new shop is live: the old site needs them.
DROP TABLE "session", "account", "verification", "user", stripe_customers, stripe_trials, stripe_events, job_queue;
