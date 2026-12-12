-- Better Auth 1.7.3+ identifies accounts by providerId and accountId.
-- Preserve the issuer on existing rows while allowing new inserts without it.
-- https://better-auth.com/docs/guides/1-7-upgrade-guide
BEGIN;
SET LOCAL lock_timeout = '5s';
LOCK TABLE "account" IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
	IF EXISTS (
		SELECT 1 FROM "account" GROUP BY "providerId", "accountId" HAVING count(*) > 1
	) THEN
		RAISE EXCEPTION 'Resolve duplicate (providerId, accountId) pairs before upgrading Better Auth';
	END IF;
END $$;

ALTER TABLE "account" ALTER COLUMN "issuer" DROP NOT NULL;
COMMIT;
