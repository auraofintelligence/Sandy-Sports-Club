# Sandy cards, recognition and a first C-hour experiment

Owner decisions recorded 3 December 2026. This design brief records the intended direction. The subsequent [card and contribution pilot](member-card-pilot.md) implements web/printed cards, manual recognition, a C-hour pilot and guardian-controlled sharing choices. Wallet issuance, conversational agent capture and media-publication changes remain future work.

## Confirmed direction

Start before a clubhouse through market stalls, fundraising and pop-up activities. First-stage points provide recognition, badges and optional leaderboard places; redeemable rewards are deferred. Reuse the existing account identity and retain founding contribution history when facilities arrive.

Guardian accounts control each linked child's participation and content-sharing permissions. A guardian can authorise their child's content; do not impose an independent blanket club ban on child content or public recognition. Record who authorised each purpose and honour later changes. Keep each child's record and permissions distinct from a guardian's own record. Supporting another child's publication still needs that child's guardian's authorisation. This records the owner-directed design; current family APIs need a separate implementation review before claiming these publication controls work.

## Meaning of the C-hour

Use the attached Community Hours and Joyful Responsible Abundance plan, planning edition 5, as clarified by the owner. One verified hour of voluntary human contribution is one C-hour, with fractions recorded as minutes. Contribution descriptions, beneficiaries, learning and outcomes provide context. C-hours have no monetary equivalent, cash-out, transferable financial claim or fixed exchange into merchandise or discounts. Buying, donating and sales attribution belong in separate money and recognition records. Machine runtime and paid shifts do not become voluntary human hours.

The plan is agent-first and conversational. A first Sandy experiment could recognise setting up a stall or courts, welcoming participants, helping with an activity and packing up. An optional scan identifies the person/activity; presence by itself does not establish contribution. A participant's short reflection can prepare a proposed record, with a host, peer or recipient confirming where appropriate. Keep proposed, confirmed, corrected and disputed states and an understandable history. Avoid duplicated/overlapping time. Do not make routine timesheets or surveillance the entry requirement.

Each person chooses what they share, and linked children use the guardian's choices. Recognition/publicity and recording time are separate purposes. A public leaderboard is optional and each contribution count retains its actual meaning. The underlying records should be portable between willing communities without implying a debt or guaranteed reciprocal benefit.

## Wallet path

A website/printed QR card is the first reusable identifier. QR data identifies a replaceable card; it is not a login credential or proof of hours. An authenticated authorised operator uses it to find the permitted record. Lost cards can be revoked/reissued without erasing the contribution history.

Both [Apple Wallet](https://developer.apple.com/wallet/get-started/) and [Google Wallet](https://developers.google.com/wallet/generic/web) support web-issued passes. A separate native Sandy app is unnecessary for the basic barcode pass.

Apple requires pass signing with an Apple-issued certificate. [Apple Developer enrolment](https://developer.apple.com/programs/enroll/) advertises US$99 per membership year, local price at enrolment, and requires two-factor authentication on the developer Apple Account. That is an external issuer-account requirement. Eligible established organisations may qualify for a fee waiver; do not assume Sandy is eligible. No membership purchase or account enrolment is authorised by this brief.

Google requires an issuer account and a signed Add to Google Wallet link. New issuers start in test-only mode; [publishing access](https://developers.google.com/wallet/generic/test-and-go-live/request-publishing-access) is reviewed before general distribution. Do not promise a review turnaround or show a nonfunctional Add to Wallet button.

Basic scannable passes are moderate integration work once issuer credentials exist. Automatic on-pass point/C-hour updates, revocation, reissue and cross-device acceptance add work. Start with a stable card ID and a link to the live member page; the site remains the authoritative ledger. Contactless NFC is a separate later scope with provider-specific certification and reader requirements. Wallet display does not establish identity or authorise changing contribution records.

Keep keys in protected server secrets. Reuse the Sandy Worker/D1 architecture while giving each external issuer the minimum information required. No external account, paid service, authentication policy, public leaderboard or real contribution record was activated in this store change.
