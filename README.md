# Sandy Sports Club | Proposed community club and digital clubhouse

Sandy Sports is a proposed mixed-sport, three-town community club for Minjerribah / North Stradbroke Island. The vision centres on mixed beach volleyball, supported by flag football, beach cricket, football, beach rugby, AirBadminton, beach tennis, pickleball, roundnet, ultimate frisbee, beach bocce, a sand-trap golf chipping game, handball, netball and AFL crossovers, surf lifesaving beach flags and sprints, tug of war, sumo suits and beach wrestling, touch football, wellbeing, inclusive recreation, modular outdoor LED cinema and local cultural programming. Every sport is pitched at beginners first, played on a shared multi-sport sand arena, with the official game available for anyone keen.

The digital clubhouse adapts the architecture and useful workflows of the Point Lookout Fishing Club (PLFC) platform to Sandy's own sporting, film, facility, event and community needs. It is not intended to copy fishing-specific content, actual PLFC members, credentials or data.

**Status: active development and founding review.** No incorporated club, elected committee, approved membership, adopted constitution, approved event, established venue or land tenure is asserted.

**README updated: 2 December 2026. Content review based on GitHub main from 2 December 2026.**

## Public language and Mozzie

Follow the [mandatory site rules](AGENTS.md#mandatory-site-rules). Always use Australian spelling, never use em dashes and always show amounts in AUD. For overseas prices, note the original currency and conversion date in fine print.

Public copy uses plain Australian English for children, teens and adults. Explain the action first, identify proposed activities clearly, and keep competition rules distinct from club variations. Mozzie can be cheeky and quick, with recognisable island references; jokes must leave the instruction clear. See the [language review](docs/2026-12-02-language-review.md).

Sport copy is shared in `sport_rules.py`, `sport_content.py` and `sport_visuals.py`. After editing it, run `python tools/refresh-sport-guides.py`; running it again should change no files. The historical whole-site templates now write to `.preview/generated-pages` by default, so they cannot overwrite maintained public pages. Review that output before copying any page into the live site.

**Development acceptance:** [Master PLFC functional parity matrix](studio/PLFC-PARITY.md). Consult this before implementing or claiming any workflow complete; update its evidence as work proceeds.

## Role in Aura of Intelligence

This is the community sand-sport, outdoor cinema and proposed club-operations component of **[Aura of Intelligence](https://auraofintelligence.github.io/)**, Luke Nathan Hayes's single master system for Joyful Responsible Abundance. It brings beginner beach volleyball and other sand activities together with pop-up sessions, volunteer coordination, film and news production, committee work, venue planning and a digital clubhouse for Minjerribah's three towns. Ready SET Co-op supplies the connected work and learning pathway; the club remains in formation.

[Open the website](https://sandysportsclub.com/) · [Explore the master system's project map](https://auraofintelligence.github.io/project-atlas/)

## Current deployment and public entry points

[Open Sandy Sports Club](https://sandysportsclub.com/)

The site runs at **[sandysportsclub.com](https://sandysportsclub.com/)** (previously `sandy-sports-club.auraofintelligence.workers.dev`). The current `wrangler.jsonc` configures the Sandy Worker, static assets and its own D1 database, `sandy-sports-clubhouse`. The [backend operations notes](backend/README.md) record the first real Webmaster setup and successful login on 24 November, based on the owner's screenshots. Cloudflare Git builds target the main branch.

This establishes the intended shared backend and a reported successful initial login, not proof that every subsequent feature is deployed or works end-to-end. The live environment has not been independently acceptance-tested during this documentation review.

| Area | Purpose |
| --- | --- |
| [Home](https://sandysportsclub.com/) | Club vision and community invitation |
| [Sports](https://sandysportsclub.com/sports.html) | Twenty-one sport and activity pages, led by mixed beach volleyball. Each starts with an easy have-a-go version (flexible team sizes, simple scoring, gear supplied), with the official rules folded underneath. Includes the sports interest survey |
| [What’s on](https://sandysportsclub.com/calendar.html) | Month calendar with club events plus QLD and NSW school holidays (every day kids are off), public holidays including the Redlands Coast show day, full and new moons, solstices, equinoxes and NSW clock changes. Subscribe or download as .ics |
| [Hire the club](https://sandysportsclub.com/venue-hire.html) | Proposed rooms, functions and conference bookings; the enquiry form is switched off until the club exists |
| [Island news and live](https://sandysportsclub.com/news.html) | Local stories and live broadcasts |
| [How the club would work](https://sandysportsclub.com/how-it-works.html) | 21 illustrated processes, 16 role briefs and club areas; one process step at a time on phones, drawn from `studio/sandy-processes.js` |
| [Programme](https://sandysportsclub.com/programme.html) | Proposed activities and programme development |
| [Places](https://sandysportsclub.com/places.html) | Three-town and location context, including the Point Lookout tennis club and the proposed pickleball club |
| [Facilities](https://sandysportsclub.com/facilities.html) and [space planner](https://sandysportsclub.com/space-planner.html) | Proposed shared facilities, sports spaces and modular outdoor cinema |
| [Film club](https://sandysportsclub.com/film-club.html) | Local filmmaking, screenings and production ideas |
| [Grants](https://sandysportsclub.com/grants.html), [assets](https://sandysportsclub.com/assets.html), [sponsors](https://sandysportsclub.com/sponsors.html) and [support](https://sandysportsclub.com/donate.html) | Funding and equipment preparation, not active fundraising or payment collection |
| Sandy Sports Sessions | Pop-up beach sessions in morning, midday and afternoon shifts. Four connected parts: the home page insert (posted sessions, or “Pop-up sessions will be shown here”); the visitor page `/sessions` (private until the Webmaster switches it on in the builder); the Volunteer page `/session-volunteer` (volunteers say which shifts they’re free, help at a posted session or offer to run one; playing is separate, members RSVP in My Clubhouse); and the Webmaster-only Session builder `/session-builder` (3-day conditions per shift with official tides, who’s free, presets, post, change or call off with people told, ready-to-paste social posts, offers, plus a Post builder and an Outreach builder for socials, flyers, invitations and asks). Weather sprites and the forecast/tide approach come from the PLFC Clubhouse: Open-Meteo (CC BY 4.0) and Maritime Safety Queensland tide predictions (CC BY 4.0) |
| [Constitution](https://sandysportsclub.com/constitution.html) | Founding constitution builder and PLFC reference comparison |
| [Take part](https://sandysportsclub.com/interest.html) | Consent-gated expressions of interest, dependent on Turnstile configuration |
| [Sign in](https://sandysportsclub.com/club-login.html) | Authentication for the shared club system |
| [My Clubhouse](https://sandysportsclub.com/club-admin.html) | Authenticated staff workspaces and Webmaster administration |
| [My Membership](https://sandysportsclub.com/member-home.html) | Prospective member self-service and a separately labelled synthetic layout preview |
| [Social Studio](https://sandysportsclub.com/social-studio.html) | Authenticated annual communications planning |

Public pages are informational and do not grant access to private records. Server-side API authorisation, not hidden navigation controls, must enforce access.

## Pop-up sessions and outreach

Sandy Sports Sessions are posted when beach conditions and available people line up, rather than following a fixed weekly timetable. The Webmaster's [Session builder](https://sandysportsclub.com/session-builder.html) separates Conditions, Post a session, Posted, volunteer Offers, Post builder and Outreach builder. Its three-day outlook brings together forecast conditions, official tide predictions and volunteer availability. Members reply about playing in My Clubhouse; volunteering has a separate route.

The Post builder prepares channel-specific social copy and flyers from session records. The Outreach builder prepares invitations and requests for local representatives, transport operators, shops, prize supporters and volunteers. Numbered steps reuse dates, places, forecast details, sunset, tide and holiday context where available; missing required details keep Copy unavailable. Authorised staff can retain outreach contacts and manually record when an approach was sent. Generating or copying a draft does not send a message or publish a post.

Source: [Session builder interface](session-builder.html), [post and outreach tools](outreach-builder.js) and [protected outreach records](worker/outreach.mjs).

## Accounts, offices and role previews

The account design supports a real Webmaster, reserved prospective President, Vice President, Secretary, Assistant Secretary, Treasurer and committee roles, plus future member and view-only Webmaster demo roles.

The real Webmaster can reserve accounts, explicitly prepare private 48-hour officer setup links, revoke account access, review records and inspect alternative navigation layouts. No invitations are automatically generated or sent. Preparing a link is a deliberate action, not a formal appointment.

One fictional member is provided as a **preview-only profile**, not an active login or enrolment. The intended separate view-only Webmaster demo has a synthetic overview path with restricted API access. The current ordinary activation workflow is limited to prospective committee officers; a usable separate demo-account activation and full synthetic read-only walkthrough still need to be completed and verified.

Webmaster role preview changes the visible layout, not the authenticated identity. It must not be used as proof of effective permission isolation for actual officer accounts. Test each real role in a separate session before inviting other people.

## My Clubhouse: 33 desks

The Clubhouse lists 33 desks (`committee-desks.js`), including domain-specific desks in `studio/sandy-suite-spec.js`. They use structured fields, working stages, server validation, shared D1 records, optimistic version checks and audit history. These are a substantial improvement over a browser-local committee mock-up, but the existence of a desk is not evidence of complete operational parity with PLFC.

| Area | Structured desks |
| --- | --- |
| Committee governance | Committee notices, officer to-do lists, newsletter desk, officer handover, meetings and minutes, AGM preparation, documents and register, membership automations |
| Partnerships and events | Ready SET Co-op requests, sport/film/community events, fundraising and collections, club assets and loans, sponsors and supporters, grant register, results/prizes/sponsors |
| Finance and safeguards | Shop/stock/prices, member ages and safeguards |
| Membership operations | Membership and volunteer applications, return and renewal planning, member packs, types and numbers, member notices and delivery, birthday offers, email awaiting delivery |
| Sports and production | Sports and coaching calendar, venue/court/screen bookings, volunteers and event roles, film/media programme, external connections and approvals |
| Staff and venue | Staff and rosters: hiring, pay rates, credentials, rosters, duty manager logs, timesheets, venue spaces and bookings, payroll export and employer set-up (club or Ready SET Co-op) |

The committee interface provides direct tool links, role-specific desk navigation, editing and review history, assisted minutes and newsletter drafts, checklists and CSV/Markdown/ICS exports where implemented.

Recent source additions include:

- Explicit meeting follow-up handoff to separately tracked tasks, with idempotency and audit records.
- Audited stock receipts/issues with version and balance checks.
- Consent-gated local meeting audio recording, stopped and downloaded to the user's device. Audio is not uploaded or transcribed automatically.
- A Webmaster request inbox with submission, unread/open counters, internal replies and audited review. Cross-workspace authorisation and private-record isolation require additional acceptance checks before sensitive information is used.

Formal club approvals remain disabled in the deployed configuration. Drafts, tasks, proposed dates, indicative grants, equipment wishes and production plans must not be presented as official decisions or contracted work.

## People, membership and member workspace

The prospective people register supports names, joining/renewal fields, town, membership class/status, voluntary demographic information and consent, with search, sorting and revision controls.

The member-workspace source includes:

- Own linked membership details, when an authorised account exists.
- Sports preferences, availability, film, volunteering and community interests.
- Own preference and interest records, and own-data export.
- Future approved events, notices and newsletters, separated from committee drafts.
- A single fictional Webmaster-accessible layout preview.

Real member self-service remains gated by the club-establishment setting and an active linked membership. The ordinary account activation flow for members is not complete. There is no automatic membership admission, fee collection or active member seeded by the code.

Do not assume that the member page, a reserved account or an application record establishes a working membership lifecycle. Future work must include an appropriately authorised admission and activation workflow, fee/payment verification where agreed, member communications and lifecycle handling, privacy and youth safeguards, and role-specific acceptance testing.

## Staff, rosters and venue hire

The staff module (`worker/staff.mjs`, `work-ui.js`) assumes a future licensed club with a kitchen, bar, coaches, a conference room and event bookings, and no pokies. Staff work from a **My work** tab in their membership; managers (club manager, events and entertainment manager) also get bookings, spaces, rosters, hours to approve and the payroll export; committee officers use the Staff and rosters desk.

- Rosters check for a duty manager, RSA on the bar, blue cards, food safety and first aid; function shifts link to bookings.
- Duty manager open-up/close-up logs and handover notes.
- Timesheets are approved by a manager, corrections keep their history, and approved hours export as CSV for STP payroll software (club employees and Ready SET Co-op placements in separate files). Records are kept 7 years.
- Tax file numbers, bank, super and card numbers are not stored on the site; credentials record kind, expiry and who sighted them.
- Venue spaces and bookings run enquiry → held → confirmed → completed, with clash checks including set-up and pack-down. The public enquiry form is gated by `SANDY_VENUE_ENQUIRIES` (disabled).

## Social Studio: Sandy-specific annual communications

Sandy uses the core PLFC Day/Week/Month planning architecture with a sport, film, wellbeing and community taxonomy, rather than fishing-specific posts.

- 33 topic layers, configurable post minimums and maximums for day types, and a target video mix of roughly 67%.
- Year/month calendar, reusable weekly day archetypes, individual daily edits and minute-level Brisbane-time scheduling.
- Visible per-post icons and distinct Past/Today/Future date treatments, current-day navigation and QLD/NSW school holiday signals.
- Public holidays, planned event lead-ins, recaps, annual event imports and spontaneous additions; tentative dates must remain clearly identified.
- Production format and placement guidance for YouTube, Facebook, Instagram, TikTok and the proposed Straddie Noticeboard distribution pathway.
- Shared authenticated settings, individual post edits, performance import records, officer/Webmaster attribution, versioned history and conflict checks.
- Shared brainstorming records, production briefs, proposed Ready SET Co-op work requests, review states and published-link records.

No automatic posting, SMS, ad purchase, external commission or publication approval is triggered by generating a plan. The production handoff is a proposal until authorised by the relevant organisation.

Earlier [Social Studio preview](social-studio-preview.html), [simple social planner](social-planner.html) and [founding committee demo](committee.html) are preserved as separate browser-local work. Imports require a deliberate review and save; local drafts are not official records.

The [master PLFC functional parity matrix](studio/PLFC-PARITY.md) is the single acceptance and development reference for the entire Sandy clubhouse, including Social Studio. Its row-specific scenarios and common definition of done govern parity claims; source inspection, a matching interface or a green general CI run alone do not establish acceptance.

## Remaining PLFC-equivalence work

The goal is equivalent useful club capability, not a one-to-one copy of fishing content or a collection of similarly named forms. The current implementation still needs substantial development and acceptance testing.

| Capability | Current position |
| --- | --- |
| Committee workflows | Structured, versioned working records and selected workflow helpers; deeper office-specific lifecycle and cross-desk integration need completion |
| Meetings | Agenda/minutes working fields, task handoff, exports and local audio capture; automatic transcription, approved minutes release, recording archive and comprehensive meeting lifecycle remain unfinished |
| Accounts and previews | Real Webmaster, reserved officer mechanism and synthetic member preview; full separate view-only Webmaster demo, complete future member activation and per-role acceptance checks outstanding |
| Member lifecycle | Prospective register and gated member portal; complete admission, renewals, payment verification, notifications and member services not yet equivalent |
| Shop and finance | Stock receive/issue and pricing-related drafts; live shop orders, receipts, payment integration, full reporting and reconciliation remain outstanding |
| Club communication | Shared notices, newsletter and email-queue drafts, internal help and Social Studio; automatic email delivery, full publication lifecycle, birthday codes and calendar sync remain outstanding |
| Member participation | Sports, volunteering and film interests; deeper registrations, results, member interaction and safeguarding workflows still need development |
| Records and access | Server checks on dedicated APIs; consistent cross-workspace record-level authorisation, restricted-record isolation, review and backup/restore testing remain essential |
| External connections | Proposed Ready SET Co-op briefs and publication links; actual partner acceptance, agreements and external service activation not implemented |
| Private documents and media | Record metadata and local exports; private binary document storage, managed recording storage and media lifecycle remain unfinished |

Do not enable real membership, sensitive records, invitations to prospective officers or formal approvals solely because the interface resembles PLFC. Keep existing authorisation gates until the owner has accepted the relevant functionality.

## Technical architecture

### Visual home and system map

[The home page](https://sandysportsclub.com/) serves the compact visual front door from `alt-home.html`, with eight title-only visual entrances, a large animated Mozzie, a compact pop-up session link and the Wildlife Rescue Minjerribah app link; the original [vision page](https://sandysportsclub.com/index.html) now welcomes visitors with Mozzie at the top. The [whole system map](https://sandysportsclub.com/site-map.html) opens with the same eight areas and keeps all 74 destinations available through area, search and role filters, plus 16 role briefs and 29 workspace topics. Shared navigation offers related links and a collapsed area chooser. The visual How the club works guide replaces the mobile table with selectable processes, roles and jobs. See the [navigation maintenance notes](docs/2026-12-04-visual-navigation.md) before adding pages or changing the map. Existing account access and privacy controls are preserved.

### Store demo and founding-supporter planning

The [store demo update](docs/2026-12-03-store-demo.md) records the 3 December fundraising price/cost allowances and 19 separately generated, labelled AI concept images. Existing demo prices receive a guarded one-time refresh; custom prices, stock, uploaded images and order snapshots are preserved. The junior-kit campaign is replaced publicly by the proposed 40ft expandable A/C clubhouse component fund, with earlier requests retaining their original purpose. The [selected clubhouse fit-out](docs/40ft-expandable-clubhouse-brief.md) uses the Wanzhi-style double-wing prefab: equipment storage, an office/meeting room, and the kitchen/living space as a members bar/café and merch shop. No payment is taken.

The [member cards and C-hour brief](docs/2026-12-03-member-cards-c-hours.md) records the owner's direction. The [working card pilot](docs/member-card-pilot.md) now provides a downloadable/printable QR card, revocation and replacement, narrow event-helper lookup, manual recognition points, independent confirmation of voluntary C-hours, guardian choices for each linked child, an opt-in alias leaderboard and separate reports/exports. Apple/Google Wallet issuance, redeemable rewards, automated purchase points, conversational contribution capture and changes to media publication workflows remain future work. No payments or financial value are introduced.

| Component | Implementation |
| --- | --- |
| Public pages | Standalone HTML, CSS, browser JavaScript and local assets |
| Cloudflare Worker | `worker/index.mjs` routes authenticated APIs and static assets |
| Database | Separate Sandy D1 binding `DB`, configured in `wrangler.jsonc` |
| Schema | `backend/migrations/0001_club.sql`, accounts, sessions, invites, people, interest, records, Studio data, revisions and audit |
| Authentication | `worker/auth.mjs`; password verifier, secure session cookie, role checks, rate limiting and explicit invitation workflow |
| Structured desks | `worker/suite.mjs`, `worker/suite-actions.mjs`, shared schema and workflow assistants |
| Social Studio | `studio/`, `worker/social.mjs`, `worker/briefs.mjs` |
| Member services | `worker/member-workspace.mjs`, `worker/member.mjs`, `member-home.js` |
| Cards and recognition | `member-card.html/js`, `card-art.js`, `worker/cards.mjs`, `worker/card-contributions.mjs`, migration `0011_member_cards.sql` |
| Webmaster support | `worker/help.mjs`, `club-help.js` |
| Staff and venue | `worker/staff.mjs`, `worker/venue.mjs`, `work-ui.js`, `member-work.js` |
| Sessions and outreach | `session-builder.html/js`, `outreach-builder.js`, `worker/sessions.mjs`, `worker/beach-conditions.mjs` and `worker/outreach.mjs` |
| Calendar and dates | `worker/calendar.mjs`, `calendar-ui.js`, `island-dates.js` (school and public holidays checked each year; moons and seasons calculated) |
| Workflows and site map | `studio/sandy-processes.js`, `studio/sandy-access.js`, `how-it-works.js`; mirrored on two Claude whiteboards |
| Public intake | `worker/people.mjs`, `interest.js`, Turnstile and contact consent |
| Validation | GitHub Actions, Node.js 22 syntax and unit tests, clean SQLite schema checks and SQLite-backed Worker integration tests |

The generic register remains available for earlier drafts. Its relationship with newer structured and private workflows must be reviewed before wider use. Private data belongs in the dedicated protected database, never public static assets or source control.

Preserve `.assetsignore` exclusions for Worker source, migrations, backend material, credentials and tests from the deployed asset bundle. Do not use `build_pages.py` to overwrite manually maintained Studio or clubhouse pages.

## Maintenance, deployment and verification

The active configuration uses the existing dedicated database. `wrangler.full.example.jsonc` is an earlier placeholder example, not a second deployment target.

- Do not recreate the Sandy database, repeat Webmaster bootstrap, reset the permanent auth secret or blindly reapply the original migration.
- Confirm that the one-use bootstrap secret has been removed after setup.
- Keep `SANDY_CLUB_APPROVALS=disabled` and `SANDY_INVITES_ENABLED=disabled` until the owner explicitly authorises a change. Manual officer setup links are distinct from automatic invitations and should not be issued during review.
- Preserve PLFC's independent database, keys and accounts.
- Verify Turnstile configuration and actual public interest intake before inviting submissions.
- Back up the current production data and verify restoration before schema or major workflow changes.

Run the source checks with Node.js 22 and Python 3:

```sh
python3 tests/schema-check.py
node --test tests/*.test.mjs tests/*.integration.mjs
```

As of 30 November all 182 tests pass. Pushes to `main` deploy through Cloudflare Workers Builds.

The [24 November validation run](https://github.com/auraofintelligence/Sandy-Sports-Club/actions/runs/45385614820) for commit `e28a764` completed successfully. That is evidence of the configured automated checks, not a comprehensive security audit or proof of Cloudflare deployment success. Test definitions include meeting revisions, grant validation, stock movements, member isolation and internal help workflows. Wider cross-route and live authenticated acceptance coverage is still required.

Follow [backend operations](backend/README.md) for the existing deployment. Do not deploy the placeholder example or reuse PLFC credentials.

## Related projects and ownership

- [Point Lookout Fishing Club](https://github.com/auraofintelligence/PLFC-members-club): reference architecture and comparison, separate club and records.
- [Ready SET Co-op](https://readysetco-op.com/) (Ready Sustainable Employment and Training Cooperative): proposed co-op to make employment, volunteering, training and compliance simple for island clubs, not-for-profits, community groups and businesses; potential media/service collaboration, not a contracted provider.
- [Ready SET Co-op hyperlocal media](https://auraofintelligence.github.io/ready-set-co-op-hyperlocal-media/): related production planning.
- [Straddie Noticeboard Network](https://straddie-noticeboard-cloudflare.auraofintelligence.workers.dev/): separate public information platform and potential distribution channel.
- [Ballow Road Sand & Screen Hub](https://auraofintelligence.github.io/ballow-road-sand-screen-hub/): related proposed facility and place research.

The project is currently stewarded by its proponent, Luke Nathan Hayes / Strange But True. Original material is under the [interim Strange But True Public Source Licence](LICENCE.md); see [third-party and asset notes](LICENSE.md). No approval, partnership, funding or commercial licence is implied by these links.

**Development boundary:** this is a working foundation under active construction, not a completed PLFC-equivalent club platform. Maintain the separation between public proposals, private development records and future legitimate club decisions.
