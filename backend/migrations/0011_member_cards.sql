-- Opt-in founding cards and recognition pilot. No accounts, cards, points or hours are seeded.
CREATE TABLE IF NOT EXISTS club_member_cards(
 id TEXT PRIMARY KEY,
 person_id TEXT NOT NULL REFERENCES club_people(id),
 code TEXT NOT NULL UNIQUE,
 state TEXT NOT NULL DEFAULT 'active' CHECK(state IN ('active','revoked')),
 issued_by TEXT NOT NULL REFERENCES club_accounts(id),
 issued_utc TEXT NOT NULL,
 revoked_by TEXT REFERENCES club_accounts(id),
 revoked_utc TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS club_member_cards_active ON club_member_cards(person_id) WHERE state='active';
CREATE TABLE IF NOT EXISTS club_card_preferences(
 person_id TEXT PRIMARY KEY REFERENCES club_people(id),
 recognition_enabled INTEGER NOT NULL DEFAULT 0 CHECK(recognition_enabled IN (0,1)),
 hours_enabled INTEGER NOT NULL DEFAULT 0 CHECK(hours_enabled IN (0,1)),
 leaderboard_visible INTEGER NOT NULL DEFAULT 0 CHECK(leaderboard_visible IN (0,1)),
 display_name TEXT NOT NULL DEFAULT '',
 version INTEGER NOT NULL DEFAULT 1,
 updated_by TEXT NOT NULL REFERENCES club_accounts(id),
 updated_utc TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS club_card_operators(
 account_id TEXT PRIMARY KEY REFERENCES club_accounts(id),
 granted_by TEXT NOT NULL REFERENCES club_accounts(id),
 expires_utc TEXT NOT NULL,
 revoked_utc TEXT,
 version INTEGER NOT NULL DEFAULT 1,
 updated_utc TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS club_c_hour_entries(
 id TEXT PRIMARY KEY,
 person_id TEXT NOT NULL REFERENCES club_people(id),
 activity TEXT NOT NULL,
 beneficiary TEXT NOT NULL,
 reflection TEXT NOT NULL,
 started_utc TEXT NOT NULL,
 ended_utc TEXT NOT NULL,
 minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 1440),
 state TEXT NOT NULL DEFAULT 'proposed' CHECK(state IN ('proposed','confirmed','disputed','withdrawn')),
 version INTEGER NOT NULL DEFAULT 1,
 created_by TEXT NOT NULL REFERENCES club_accounts(id),
 created_utc TEXT NOT NULL,
 updated_utc TEXT NOT NULL,
 confirmed_by TEXT REFERENCES club_accounts(id),
 confirmed_utc TEXT,
 review_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS club_c_hour_entries_person ON club_c_hour_entries(person_id,started_utc,ended_utc);
CREATE TABLE IF NOT EXISTS club_recognition_awards(
 id TEXT PRIMARY KEY,
 person_id TEXT NOT NULL REFERENCES club_people(id),
 points INTEGER NOT NULL CHECK(points BETWEEN 1 AND 10000),
 reason TEXT NOT NULL,
 category TEXT NOT NULL CHECK(category IN ('fundraising','helping','participation')),
 state TEXT NOT NULL DEFAULT 'active' CHECK(state IN ('active','reversed')),
 awarded_by TEXT NOT NULL REFERENCES club_accounts(id),
 awarded_utc TEXT NOT NULL,
 reversed_by TEXT REFERENCES club_accounts(id),
 reversed_utc TEXT,
 reversal_reason TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS club_recognition_awards_person ON club_recognition_awards(person_id,awarded_utc);
