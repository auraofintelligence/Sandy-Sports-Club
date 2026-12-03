# Sandy cards and recognition pilot

Implemented 3 December 2026. The club is still in formation and founding membership remains free.

This is the first working web and printed-card pilot. Apple and Google Wallet issuance has not been activated. No issuer credentials, subscription, certificate, external service or purchase is created by this change.

## Trying it before a clubhouse exists

1. Sign in with a joined adult member account. Open **My membership**, then **Open my Sandy card, recognition & C-hours**.
2. Create a card. Save the PNG to the phone or print it at actual size (85.6 mm wide). Each linked child has a separate card, issued by their linked guardian.
3. Choose separately whether this person can receive recognition points, try C-hours and appear on the public board. All three choices start off. Choose an alias if sharing publicly.
4. At a market stall or popup, an authorised helper scans the QR with the phone's normal camera. The link opens the helper desk after sign-in. Typing or pasting the card number works too.
5. The helper checks with the person or guardian, then records any recognition against the rules agreed for that event. No automatic points schedule or dollars-to-points conversion has been set.
6. A member or guardian can write a short contribution reflection with their own estimated start and finish times. An independent helper or host confirms the contribution in context. The website keeps the original and subsequent revisions.

A scan does not establish attendance, identity, age, event-specific participation permission, volunteer time or a financial transaction. It never grants login access. Purchases, demo store orders and donations do not automatically generate points or hours.

## What a card does

- Its QR contains `https://sandysportsclub.com/member-card.html#SSC-…` with an 80-bit random, replaceable locator. The fragment keeps that locator out of the initial page request and normal referrer headers.
- The QR contains no name, date of birth, contact, photo, account identifier, balances or authentication token. The card artwork itself displays the member's preferred name, so members should keep the image as they would a printed card.
- A helper must sign in and hold current card-helper or existing membership-officer access. Lookup returns the displayed name, membership class and authorised recognition/C-hour totals. It exposes no contact or date of birth.
- Revoked and unknown cards show no former holder. Inactive membership, a disabled owning account, withdrawn family link, withdrawn guardian participation, or a child turning 18 makes a family card unavailable for use.
- Replacing a card revokes the old locator and issues a new one in one database batch. History, recognition and contribution records stay attached to the person.
- A phone image or printout works as a locator without the member's phone being online. The helper still needs internet to check current status. Previously saved images cannot display a later revocation themselves.

The QR encoder is self-hosted. See [third-party-qr.md](third-party-qr.md) for its pinned upstream source and licence. No card data is sent to a QR-image service.

## Guardians choose for each child

The existing linked guardian account controls that child's card, recognition, C-hour participation and public alias choices. Another member or an officer cannot change these choices on the guardian's behalf through the card APIs. Issuing a child card explicitly authorises its operational lookup by event card helpers.

Sharing a leaderboard alias does not authorise photos, videos, reflections or contact details. Existing family photo/video choices remain in **My family** and are independent. The current family model has one linked managing guardian per child. This release does not add multiple-guardian account linking or alter existing media workflows.

Withdrawing participation immediately prevents lookup and further contribution/recognition operations. Turning off board sharing immediately removes the alias from the board. Existing private records remain available to the owning account in the data export.

## Recognition and C-hours stay separate

Recognition points are manual acknowledgements with an event reason and category: fundraising, helping out or taking part. An authorised helper records them for another member or their child. The original helper or Webmaster can reverse an incorrect award without deleting it. Awards must be whole numbers from 1 to 10,000; this limit prevents entry mistakes and does not establish a points schedule.

Fundraising recognition is a subset of those points. It is not a money-raised total. Money remains in the store/finance records, and the existing demo store still does not take payments. There is no redeemable reward, stored value, discount balance, transfer, cashout or currency conversion.

One confirmed voluntary human hour equals one C-hour. Fractions are recorded as whole minutes and displayed to two decimal places in the summaries. Private entry details retain the exact minute count. Paid shifts and machine time do not qualify. These records do not flow into payroll.

The member or guardian proposes a completed contribution with the activity, beneficiary and reflection. Time is self-reported to the nearest minute, from 1 minute to 24 hours per entry. Nothing is tracked automatically. Active proposals and confirmed entries cannot overlap for the same person; adjacent intervals are allowed. Request IDs prevent duplicate submissions on retries.

An authorised helper or host who can vouch for the contribution gives a short confirmation context. They cannot confirm their own contribution or an entry for their own child. This is pilot recognition, independent of formal club approvals. The member or guardian can correct, query or withdraw their own entry. A correction returns it to proposed; a disputed or withdrawn entry immediately stops contributing to confirmed totals. New confirmation is required after correction.

The public board lists only enabled aliases with current membership and relevant sharing choices. Recognition and C-hour ranks are calculated separately, with equal totals sharing a place. No private reflection, member ID, contact or birthdate is published. Adult withdrawal of optional participation terms also stops C-hour confirmation and public C-hour display. Child C-hour choices remain independently guardian controlled.

## Helpers and reporting

The existing membership-officer access group can use the desk. The Webmaster can additionally appoint an active adult member as a helper for 1 to 90 days, by exact username. This grants lookup, point awards and contribution confirmation, without changing the member's account role or opening other committee records. Expiry, revocation and account closure are checked on each request and inside writes.

Membership officers can download the aggregate report. It separates card states, retained confirmed minutes, pending/disputed/withdrawn contribution counts, active recognition points and fundraising recognition. The 30-day contribution report uses Brisbane dates. An active issued card count can include a member whose membership later became inactive; lookup still refuses that card. The report is a history measure, while the public board additionally applies current membership and privacy choices.

Members can export their own cards, their linked children's cards, recognition, contributions and revision history, including records after withdrawal. This is available from the card page and the existing **My privacy & data** export. The UI lists the newest 100 entries per person; the export contains all retained entries.

## Deployment and operations

Migration `0011_member_cards.sql` adds five empty tables and indexes. Authenticated first use also ensures this same additive schema, as the existing family/profile modules do. Public leaderboard reads do not create tables. No synthetic members, balances or cards are inserted in production. Existing accounts, password policy, sessions, club approval flags, store records and issuer secrets are preserved.

The new page is an exact allowlisted static shell at `/member-card.html`. It runs through the Worker with private/no-store headers. Protected API responses are no-store. View-only mode does not initialise tables or issue cards, points or hours. It shows an explicit example-mode message.

Future Apple Wallet work requires a pass certificate and issuer account, and Google Wallet requires an issuer, service-account signing and publishing access. The member identity and revocable locator can be reused when those are available. No non-functional Add to Wallet buttons are shown.

Official references:

- https://developer.apple.com/wallet/get-started/
- https://developer.apple.com/programs/enroll/
- https://developers.google.com/wallet/generic/web
- https://developers.google.com/wallet/generic/test-and-go-live/request-publishing-access
- https://developers.cloudflare.com/d1/worker-api/d1-database/

## Validation

- `node --experimental-sqlite --test tests/member-cards.integration.mjs` covers ownership, guardians, purpose-specific consent, card lifecycle, helper grants/revocation, idempotency, independent confirmation, overlapping time, corrections, public alias privacy, exports, same-origin writes and view-only isolation.
- `node --experimental-sqlite tests/member-cards-browser.mjs` runs Chromium at 1280px and 390px against the real Worker handlers and fictional in-memory D1. It creates and downloads a card, independently decodes the complete PNG with jsQR, prints to PDF, exercises guardian choices, records/validates contributions and points, tests a delegated helper and rejects a replaced QR.
- The dedicated GitHub workflow installs pinned Playwright 1.51.1, jsQR 1.4.0 and pngjs 7.0.0 only for acceptance. The deployed application needs no new runtime npm dependency.
- All browser evidence uses fictional records. No test makes production member changes.

![Fictional member card preview](member-card-preview.png)
