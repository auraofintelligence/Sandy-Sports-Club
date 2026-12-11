-- Optional contact details on the sports survey. Additive only: one new side table, no existing table
-- or row changes, no backfill. Existing responses stay exactly as they are.
-- A row exists only when the visitor gave a name, phone or email AND ticked the consent box:
-- "Sandy Sports can keep these details and get in touch about the club. This doesn't sign me up to the
-- club or to any mailing list." Only the Webmaster and Secretary (and the Secretary's deputy) can read it.
-- The survey never sends email.
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS club_survey_contacts(
 response_id TEXT PRIMARY KEY REFERENCES club_survey_responses(id) ON DELETE CASCADE,
 name TEXT NOT NULL DEFAULT '',
 phone TEXT NOT NULL DEFAULT '',
 email TEXT NOT NULL DEFAULT '',
 consent INTEGER NOT NULL CHECK(consent=1),
 consent_utc TEXT NOT NULL
);
