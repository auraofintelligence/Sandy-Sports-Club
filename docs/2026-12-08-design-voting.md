# Casual merch design voting

The store has a compact, initially collapsed **Which designs do you like?** section. It shows one numbered six-design sheet at a time with a set chooser, multiple checkboxes, None of these, Send votes and an optional See another set link. Any set can be skipped. Film Club links directly to its I love designs. These are designs for future merchandise, not shirt-only choices or orders.

Seven versioned sheets cover 1 to 42. The Film Club sponsor/member sheet is the revised making-and-watching-films artwork, not the superseded watching-only sheet. Full-size source PNGs remain in the originating conversation; reviewed WebP derivatives are committed in assets/design-votes. Preserve existing design numbers and increment the artwork version if options change.

Public GET/POST /api/design-votes needs no login. The server derives optional account attribution from the existing verified session, never from client-provided identity. Votes are upserted once per account (or hashed anonymous browser token), set and artwork version. Anonymous and signed-in voting are separate identities; these are casual preference counts, not verified unique-person polling. The anonymous browser token exists only in localStorage and a SHA-256-derived key is saved. No contact details are required. Signed-in submissions store the account ID; private CSV joins current username and display name. Existing synthetic view modes prohibit writes.

Same-origin checks, JSON payload limits, valid per-set choices, a honeypot and fixed hourly source/global budgets protect submissions. Source IP hashes are held only in existing expiring rate counters, not voting records. No Turnstile, login wall or messages are sent.

Results: /design-vote-results.html, linked from Store admin and My Clubhouse. Data and CSV endpoints require the real Webmaster role. CSV includes current selections, received/updated times and optional account details, but excludes anonymous browser tokens. No personal data appears in public results.

Migration 0012_design_votes.sql only creates a new table and index. It never alters existing tables, accounts, settings or records. Before deployment the existing D1 recovery bookmark was read without exporting private records. Local SQLite tests exercise saving, repeat updates, server identity attribution, validation, permissions, CSV and rate limiting. Browser checks exercise the compact layout and voting on desktop and phone.
