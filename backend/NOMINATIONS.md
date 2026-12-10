# Join form and optional pathways (instant join is live)

Status, 10 December 2026 (later): the owner wants the join form to join people straight
away, so join.html now uses the instant founding member flow, not the nomination inbox.

- join.html posts to `POST /api/join` (the same endpoint as member-join.html). It checks
  Cloudflare Turnstile, the hidden honeypot field and the rate limit, then creates an active
  founding member (`club_people` source `online-join`, class `founding`, status `active`)
  with a member login, signs them in and sends them to `/member-home.html`.
  No email is sent and none is needed. SANDY_CLUB_APPROVALS stays disabled.
- The password is hashed with the server pepper. It is never stored or logged in plain text.
- The optional "also put your hand up" choice (committee nomination, sport working group,
  film club or media crew, partner club, sponsor or in-kind supporter) is recorded as a
  `club_nominations` row linked to the new member, so officers see it in the admin view
  "Nominations & spam caught". The committee choice needs the meeting recording agreement
  (draft constitution rule 4B). If saving that row ever fails the membership still stands.
- SANDY_NOMINATIONS_ENABLED is "disabled" again: the separate `POST /api/nominate` endpoint
  (visitor interest without joining) is off and no page uses it.
- Owner alert email is not connected: Cloudflare Email Routing is enabled on
  sandysportsclub.com and sbt4183@gmail.com is added as a destination, but it must be
  verified before a send_email binding can be added.

The notes below describe the separate `/api/nominate` endpoint, which stays available if
it is switched on again.

## What happens when /api/nominate is on

- The form posts to `POST /api/nominate` with a Cloudflare Turnstile token.
- Genuine nominations go to the private people register (`club_people`, status
  `interested`) with a linked `club_nominations` row. The visitor sees
  "Thanks, we've got it."
- Everything spam protection catches is kept in `club_spam_quarantine` with its reason:
  failed Turnstile, hidden honeypot field filled, rate limited (5 an hour from one source,
  60 an hour site wide), malformed or oversized, or sent from another website.
  Stored metadata is minimal: a keyed hash of the IP address and the browser user agent.
  Items are deleted after 90 days (owner to confirm the period). Storage is capped at
  200 caught items an hour; beyond that only a counter is kept.
- Webmaster and Secretary see "Nominations & spam caught" in the Clubhouse admin, with
  Mark as genuine (moves the item into the register and sends the usual alert) and Delete.
- Owner alerts go to sbt4183@gmail.com and never contain personal contact details:
  - an instant alert for each genuine nomination, for example
    "New nomination: Committee nomination, Dunwich (Goompi)", with an admin link;
  - a daily digest at 10:00 AM Australia/Brisbane (cron `0 0 * * *` UTC) listing the last
    24 hours of genuine and caught items with reasons, counts and links. It is skipped
    when there is nothing to report. Spam never triggers an instant alert.

## Owner steps to switch it on

1. Apply the additive migration to the Sandy D1 database (after a backup):
   `npx wrangler d1 migrations apply sandy-sports-clubhouse --remote`
   (adds `club_nominations`, `club_spam_quarantine`, `club_spam_overflow`, `club_alert_digests`).
   Run `npx wrangler d1 migrations list sandy-sports-clubhouse --remote` first. If the
   private library migration 0002 is also unapplied and should stay off, apply only this file:
   `npx wrangler d1 execute sandy-sports-clubhouse --remote --file backend/migrations/0003_nominations.sql`.
2. Turnstile: in Cloudflare, Turnstile, add a widget for
   `sandy-sports-club.auraofintelligence.workers.dev` (and any custom domain). Then
   - `npx wrangler secret put SANDY_TURNSTILE_SECRET` (the secret key)
   - set `SANDY_TURNSTILE_SITE_KEY` to the site key (a var in wrangler.jsonc or the dashboard).
3. Choose one mail provider and set `SANDY_MAIL_FROM` (the sending address):
   - Cloudflare Email Routing: enable Email Routing on a domain you control, verify
     sbt4183@gmail.com as a destination address, add to wrangler.jsonc
     `"send_email": [{"name": "SANDY_ALERT_EMAIL", "destination_address": "sbt4183@gmail.com"}]`
     and set `SANDY_MAIL_PROVIDER` to `cloudflare`. `SANDY_MAIL_FROM` must be on that domain.
   - or Resend: verify a sending domain, then
     `npx wrangler secret put SANDY_RESEND_API_KEY` and set `SANDY_MAIL_PROVIDER` to `resend`.
   Optional: `SANDY_ALERT_TO` (defaults to sbt4183@gmail.com) and `SANDY_PUBLIC_ORIGIN`
   (the address used in alert links).
4. Change `"SANDY_NOMINATIONS_ENABLED": "disabled"` to `"enabled"` in wrangler.jsonc and
   push. (Vars in wrangler.jsonc override the dashboard on each deploy.)
5. Send one test nomination with fictional details, check the alert email, then check the
   admin view and the next 10:00 AM digest.

To switch off again, set `SANDY_NOMINATIONS_ENABLED` back to `disabled`; the form returns
to the email fallback and nothing further is stored or sent.
