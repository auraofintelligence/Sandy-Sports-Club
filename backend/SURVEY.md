# Sports interest survey

The survey on sports.html (section `#survey`) lets visitors choose the sports they want the
club to start with, rank them if they like, and say for each one whether they want casual
play, regular training or to compete in regional competitions. Age group, town (Dunwich,
Amity, Point Lookout, visitor or other) and how often they would play are optional.

Name, phone and email are optional. If a visitor fills in any of them they must tick a consent box
first ("Sandy Sports can keep these details and get in touch about the club. This doesn't sign me up to
the club or to any mailing list."); the server enforces that, and checks the email and phone when given.
The details go in a separate table, `club_survey_contacts` (migration 0013, additive), with the consent time.
Only the Webmaster and Secretary (and the Secretary's deputy) can read them, in the Sports survey results
tab (`GET /api/committee/survey/contacts`). They are not in the tallies or the CSV, and they never reach the
spam quarantine. The survey sends no emails, and nobody is added to a mailing list by answering it.

## Current state

- The live survey is enabled in `wrangler.jsonc` and reuses the site's Turnstile widget.
- The live D1 has migrations 0003 and 0004, including support for every current ranked choice.
- Results are available to the Webmaster and Secretary from Sports survey results in My Clubhouse.

## What is built

- Public: `GET /api/survey` (is it open, and the lists of sports, goals and options) and
  `POST /api/survey` (one response, choices in priority order).
- Spam protection is the same as nominations: Turnstile, the hidden `website` honeypot,
  a limit of 5 responses per source per hour and 120 in total per hour, and the same spam
  quarantine (labelled "Sports survey"), so nothing caught is silently dropped.
- Source hashes are keyed and blanked after 30 days.
- Admin: the "Sports survey results" tab in club-admin.html, for the Webmaster and the
  Secretary only. It shows tallies by sport and goal (how many chose it, first choices,
  average priority) plus age group, town and frequency counts, and a CSV download
  (`GET /api/committee/survey.csv`).
- Tests: `tests/survey.integration.mjs` uses a local fictional database only.

## Switching it on (owner approval needed)

1. Back up the live D1 first (see backend/RECOVERY.md).
2. Apply migration 0003 if it is not already applied (the survey uses its spam quarantine):
   `npx wrangler d1 execute sandy-sports-clubhouse --remote --file backend/migrations/0003_nominations.sql`
3. Apply the survey migration:
   `npx wrangler d1 execute sandy-sports-clubhouse --remote --file backend/migrations/0004_survey.sql`
4. Turnstile: the survey reuses `SANDY_TURNSTILE_SECRET` and `SANDY_TURNSTILE_SITE_KEY`
   (see backend/NOMINATIONS.md step 2). Both must be set or the survey stays closed.
5. Change `"SANDY_SURVEY_ENABLED": "disabled"` to `"enabled"` in wrangler.jsonc and push.
6. Check that the public form loads with Turnstile and that the admin tab and CSV respond.
   Use the integration tests for fictional submissions so they stay out of the live results.

## Switching it off

Set `SANDY_SURVEY_ENABLED` back to `disabled` and push. The public form shows a closed message.
Existing answers stay available to officers.
