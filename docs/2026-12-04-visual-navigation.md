# Visual home and club navigation

The main `/` address serves `alt-home.html`, the compact picture-led home. Eight title-only buttons link to Play & learn, Pop-ups & events, Film Club, Membership, Volunteer, Clubhouse & gear, Store & fundraising and How we run it. The same areas organise shared menus, breadcrumbs and the directory. `/index.html` remains the full vision page, with the existing animated Mozzie welcome at its start.

The home uses four columns on wider screens and two on phones, with no directory footer or repeated content sections. A prominent animated Mozzie includes pause and reduced-motion support. A single next-session line reads the existing public sessions endpoint and respects its public-listing switch. It never invents an event or enables the switch. The footer links to Wildlife Rescue Minjerribah, using the same app as PLFC: https://wildlife-rescue-minjerribah.auraofintelligence.workers.dev/.

`site-map.html` covers all 74 destinations, with six older redirect routes represented by their current destination. Its initial view shows eight illustrated areas. Choose an area, search a job or filter by role to reveal the matching page cards. Show every page is an explicit option. The original three board groups remain within the results: Play & explore; Join, help & build; Organise & govern. Every card describes the destination and proposed jobs. Optional sections retain all 16 role briefs and 29 internal workspace topics. The entire directory remains in HTML for browsing without JavaScript.

The shared footer offers related text links and a collapsed visual area chooser. Further club links are also collapsed. The main menu retains the image gallery and sports submenu. This replaces the previous/next reading queue without turning every topic page into another long directory.

## How the club works

The mobile access table is replaced by three views: Processes, Roles & jobs and Club areas. All 21 source workflows remain available in a grouped process selector. Phones show one illustrated step at a time with Previous/Next controls; wider screens show the selected workflow as a card grid. An optional overview lists the complete selected process. Each step names its actor; shared office groups can be expanded to see the offices involved.

The role selector retains all 16 role briefs and lists applicable office access in collapsed function cards. Jobs and access are distinct: permission to open a function does not assign every job to that person. The area view retains links to the eight areas, member tabs and committee desk groups. Existing illustrated session sprites are reused rather than replacing the approved imagery.

## Maintaining it

- `site-map-data.js`: every destination, its area, description, proposed actors, role briefs, imagery and related pages.
- `site-map-view.js`: shared picture and card rendering.
- `site-map.js`: breadcrumbs, footer, area/search/role filters and home session module loading. It does not change authentication or retrieve member records.
- `site-map.css`: responsive map, home and shared navigation layouts.
- `home-next.js`: the compact public pop-up session line.
- `how-it-works.js` and `how-it-works.css`: the interactive visual process and role guide. Source data remains `studio/sandy-processes.js`, `studio/sandy-access.js`, `site-map-data.js` and `committee-desks.js`.
- `scripts/build-site-map.mjs`: generates `alt-home.html` and `site-map.html`. Run `node scripts/build-site-map.mjs` after changing the metadata, templates or card renderer.

Public assets are explicitly allowlisted in `.assetsignore` and `worker/public-assets.mjs`. Tests require the directory to cover every served destination once and assign it to a known home area. The root route is explicitly included in Wrangler's `run_worker_first` setting so the Worker serves the compact page. Brand and Home links return to `/`.

## Responsibility and privacy

Roles describe draft workflows. A programme, event, grant or asset still needs a named lead or custodian. Future managers are labelled as appointments. Guardians manage their own linked children's content and sharing choices; operational safety checks remain separate club work. The existing safety desk's narrower office list remains identified for review.

This revision preserves account access, private member profiles, contribution confirmation rules, database bindings and operating switches. It does not activate the previously discussed open-access phase, appoint anyone or enable payments.

## Approved artwork

The beach court, volunteer stall, sports gear, membership card, net setup and club-plan imagery follows the selected reference. The cinema panel is a rigid modular LED screen on scaffold/truss. The Clubhouse & gear entrance keeps the approved 40ft expandable clubhouse asset unchanged: `assets/store-demo/container-clubhouse-40ft-members.webp`. The store entrance reuses the existing fundraising shirt image.

`assets/navigation/sandy-nav-art-v2.webp` contains the approved navigation artwork. `site-map-view.js` selects panels with SVG viewports; all titles remain readable HTML. Navigation thumbnails may preview destination images, while original content placement and uniqueness checks remain intact.
