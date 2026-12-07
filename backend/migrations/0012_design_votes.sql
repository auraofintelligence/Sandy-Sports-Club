-- Additive only. Public design preferences, with optional verified account attribution.
CREATE TABLE IF NOT EXISTS club_design_votes(
 voter_key TEXT NOT NULL,
 set_id TEXT NOT NULL,
 artwork_version TEXT NOT NULL,
 account_id TEXT REFERENCES club_accounts(id) ON DELETE SET NULL,
 choices_json TEXT NOT NULL,
 none_selected INTEGER NOT NULL DEFAULT 0 CHECK(none_selected IN (0,1)),
 created_utc TEXT NOT NULL,
 updated_utc TEXT NOT NULL,
 PRIMARY KEY(voter_key,set_id,artwork_version)
);
CREATE INDEX IF NOT EXISTS club_design_votes_set ON club_design_votes(set_id,artwork_version);
