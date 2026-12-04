# Visual home and system navigation

The owner's 4 December reference is a picture-led Sandy Sports front page and navigation system. The alternative front page is `/alt-home.html`, a compact welcome with six visual choices and a link to the full system map; `/index.html` remains the original vision page, with its existing animated Mozzie welcome moved to the start of the main content.

`/site-map.html` turns the three reviewed boards into readable HTML: Play & explore; Join, help & build; Organise & govern. It covers 74 destinations, with the six earlier redirect routes represented by their current destination. Cards include descriptions, existing concept imagery, proposed jobs and the people involved. The page has search, a role/job filter, a 16-role overview and the 29 internal workspace topics. It contains public metadata only.

The shared footer offers related destinations and six visual ways into the system instead of a single previous/next reading queue. Every shared header links to the whole system. Cards reflow for phones, tablets and desktops, and remain ordinary links with live text. The complete directory and role descriptions are present in HTML even without JavaScript. Search/role state can be shared in the query string.

## Maintaining it

- `site-map-data.js`: destinations, descriptions, actors, role briefs, image paths and related pages. The existing officer access schedule remains the source for office groups.
- `site-map-view.js`: shared card rendering.
- `site-map.js`: breadcrumbs, shared footer, search and role filtering. It does not change authentication or fetch any member records.
- `site-map.css`: responsive layouts and focus states.
- `scripts/build-site-map.mjs`: writes `alt-home.html` and `site-map.html`. Run `node scripts/build-site-map.mjs` after editing the metadata, templates or renderer.

New public assets are explicitly allowlisted in `.assetsignore` and `worker/public-assets.mjs`. The tests require the directory to cover every served destination once, making omissions visible when pages are added.

## Responsibility and access

Roles describe draft workflows; shared access is separate from owning a job. A programme, event, grant or asset still needs a named lead or custodian. Future managers are labelled as future appointments. Guardians manage their own linked children's content and sharing choices; operational safety checks remain separate club work. The existing safety desk's narrower office list is shown as a review item rather than silently changed.

This change does not activate the previously discussed open-access phase, change member profile privacy, appoint anyone, enable payments or change contribution confirmation rules. The main Worker configuration and database bindings are unchanged.

## Approved navigation artwork

The bright beach, volunteer stall, sports equipment, membership card, net setup and club-plan imagery follows the owner’s selected reference. The cinema panel uses a rigid modular LED screen on a scaffold/truss structure. The Build & fund door retains the existing approved 40ft expandable clubhouse image, unchanged. `assets/navigation/sandy-nav-art-v2.webp` is the generated navigation art sheet; `site-map-view.js` selects its individual panels with SVG viewports, keeping headings and descriptions as readable HTML. No wheelbarrow or generic construction imagery is used in the new entry cards. Navigation thumbnails can preview destination images; the original content image placement and uniqueness checks remain intact.

The owner specifically rejected a long scrolling front page. The alternative home has no large hero, repeated card sections or long directory footer. Its six illustrated choices stay in two columns on phones and three on wider screens. Detailed explanations remain on the vision and topic pages.

## Default home and follow-up preferences

The main `/` address now serves the compact `alt-home.html` page through the Worker, with `/` explicitly included in `run_worker_first`. Browser scripts treat `/` as the compact home. Brand/home links return to `/`; the full vision stays at `/index.html`. The additional Whole system header pill is removed. The existing animated Mozzie is prominent in the compact welcome, with pause and reduced-motion support. Its footer links to the same Wildlife Rescue Minjerribah app used on the PLFC home page: https://wildlife-rescue-minjerribah.auraofintelligence.workers.dev/.
