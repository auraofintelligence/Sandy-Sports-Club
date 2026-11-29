from pathlib import Path
from html import escape

root=Path(__file__).resolve().parent
pages={}

def hero(kicker,title,summary,image):
    real=image=='site-ballow-aerial.webp'
    alt='Actual aerial photograph of the 10-12 Ballow Road candidate site' if real else 'Illustrative Sandy Sports scene'
    caption='Actual Ballow Road site photo; other sites are not depicted.' if real else 'Concept illustration; no facility or event is confirmed.'
    return f'<section class="page-hero"><img src="/assets/{image}" alt="{alt}"><div class="page-hero-copy"><p class="eyebrow light">{kicker}</p><h1>{title}</h1><p>{summary}</p></div><small class="caption">{caption}</small></section>'

def cards(items,columns=''):
    out=f'<div class="card-grid {columns}">'
    for tag,title,copy,img,href in items:
        alt='Actual aerial photo of 10-12 Ballow Road in Dunwich (Goompi)' if img=='site-ballow-aerial.webp' else 'Illustrative scene'
        photo=f'<img src="/assets/{img}" alt="{alt}" loading="lazy">' if img else ''
        # Whole-card link: the title anchor is stretched over the card (one link, title as its name).
        if href:
            arrow = '&nearr;' if href.startswith('http') else '&rarr;'
            out+=f'<article class="card card-link">{photo}<div class="inner"><span class="tag">{tag}</span><h3><a href="{href}">{title}</a></h3><p>{copy}</p><span class="card-cue" aria-hidden="true">{arrow}</span></div></article>'
        else:
            out+=f'<article class="card">{photo}<div class="inner"><span class="tag">{tag}</span><h3>{title}</h3><p>{copy}</p></div></article>'
    return out+'</div>'

def section(kicker,title,body,extra='',tone=''):
    return f'<section class="page-section {tone}"><p class="eyebrow">{kicker}</p><h2>{title}</h2><p class="lead">{body}</p>{extra}</section>'

def put(slug,title,description,content,script=''):
    js=f'<script src="/{script}" defer></script>' if script else ''
    pages[slug]=f'''<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#102d40"><meta name="description" content="{escape(description,quote=True)}"><title>{title} | Sandy Sports Club proposal</title><link rel="icon" href="/favicon.png" type="image/png"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/pages.css"><script src="/site.js" defer></script>{js}</head><body><div data-site-header></div><main id="main">{content}</main><div data-site-footer></div></body></html>'''


from sport_rules import SPORT_RULES, EQUIP_ALT, TBC, JUNIOR
SURVEY_SPORTS=['Mixed beach volleyball','Flag football','Beach cricket','Beach football','Beach rugby league','Beach 5s rugby','AirBadminton','Beach tennis','Ultimate and flying disc','Beach handball','Netball crossover','AFL crossover','Fitness and movement','Sand-trap chip-a-thon','Pickleball','Your sport on sand']
def survey_card(title_for):
    return cards([('SPORTS SURVEY','Sports interest survey',f'Tell the organisers which sports you want first{title_for}, and whether you want casual play, regular training or regional competition. No names or emails.','','/sports.html#survey')])
def survey_form():
    rows=''.join(f'<tr><th scope="row">{t}</th><td><select name="goal-{i}" aria-label="{t}: what you want"><option value="">Not for me</option><option value="casual">Casual play</option><option value="training">Regular training</option><option value="compete">Compete in regional competitions</option></select></td><td><select name="rank-{i}" aria-label="{t}: priority"><option value="">Any order</option>'+''.join(f'<option value="{n}">{n}</option>' for n in range(1,len(SURVEY_SPORTS)+1))+'</select></td></tr>' for i,t in enumerate(SURVEY_SPORTS))
    opt=lambda items:'<option value="">Prefer not to say</option>'+''.join(f'<option>{x}</option>' for x in items)
    return ('<div class="survey-state" id="survey-state" role="status">Checking survey availability…</div>'
     '<form class="interest-form survey-form" id="survey-form"><fieldset id="survey-fields" disabled><legend>Which sports do you want, and how?</legend>'
     '<p class="form-tip">For each sport you are interested in, choose what you want. Add a priority number (1 is your top choice) if you would like to rank them.</p>'
     '<div class="table-wrap"><table class="survey-table"><thead><tr><th scope="col">Sport</th><th scope="col">What you want</th><th scope="col">Priority</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
     '<div class="form-grid"><label>Age group (optional)<select name="ageGroup">'+opt(['Under 12','12 to 17','18 to 29','30 to 49','50 to 64','65 and over'])+'</select></label>'
     '<label>Town (optional)<select name="town">'+opt(['Dunwich','Amity','Point Lookout','Visitor','Other'])+'</select></label>'
     '<label>How often would you play? (optional)<select name="frequency">'+opt(['Weekly or more','A few times a month','About once a month','A few times a year','Not sure yet'])+'</select></label>'
     '<label class="hp-field" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label><div class="wide" id="survey-verify" hidden></div></div>'
     '<button class="button coral" type="submit" id="survey-submit">Send my answers</button><p class="form-tip" id="survey-status" role="status">We do not ask for your name, email or contact details.</p></fieldset></form>')
def junior_info(title):
    j=JUNIOR[title]
    if j:
        fmt=f'<p class="rules-format"><strong>Junior friendly format</strong>. {j[0]} On sand, the Sandy Sports version would be a club format, to be confirmed.</p><p class="rules-source">Source: <a href="{j[1][1]}" rel="noopener">{j[1][0]}</a></p>'
    else:
        fmt='<p class="rules-format tbc"><strong>Junior friendly format: club format, to be confirmed</strong>. The club would agree a modified junior format with coaches, players and families.</p>'
    steps=('<dl class="rules-list">'
      '<div><dt>Proposed age groups</dt><dd>Juniors 8 to 12 and teens 13 to 17, alongside open, masters and family sessions. Age groups are to be confirmed.</dd></div>'
      '<div><dt>1. Fun first</dt><dd>Come and try sessions and modified games that build skills and confidence.</dd></div>'
      '<div><dt>2. Squad training</dt><dd>Regular training with qualified coaches for juniors and teens who want more.</dd></div>'
      '<div><dt>3. Regional competition</dt><dd>Entering regional events through the sport\'s official competitions and partner clubs.</dd></div>'
      '<div><dt>Brisbane 2032</dt><dd>About five and a half years away, the Games can be an aspiration for a teen training today. Selection runs through each sport\'s national body, not every sport here is on the Olympic programme, and the club does not claim a pathway to the Games.</dd></div>'
      '</dl>')
    return section('JUNIORS AND YOUTH','Juniors and youth pathway','Sandy Sports is meant to be a safe, all ages club. This is a proposed pathway, not an official one.',fmt+steps+'<p class="rules-source">The club\'s child safe policy is being developed.</p>','sunny')
def sport_info(title,slug):
    r=SPORT_RULES[title]
    tbc=r['format']==TBC
    badge=f'<p class="rules-format{" tbc" if tbc else ""}"><strong>{r["format"]}</strong>'+('. Details below are a starting point for the club to settle with players and partner clubs.' if tbc else '. Summary only; the official rules are the source.')+'</p>'
    rules='<dl class="rules-list">'+''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k,v in r['rules'])+'</dl>'
    src=f'<p class="rules-source">Source: <a href="{r["source"][1]}" rel="noopener">{r["source"][0]}</a></p>'
    li=lambda xs:'<ul>'+''.join(f'<li>{x}</li>' for x in xs)+'</ul>'
    equip=(f'<div class="equip-grid"><div class="equip-lists"><div><h3>The club provides</h3>{li(r["provides"])}</div><div><h3>Players bring</h3>{li(r["bring"])}</div></div>'
           f'<figure class="feature-figure equip-figure"><img src="/assets/equip-{slug}.webp" alt="Concept image of {EQUIP_ALT[title]}" loading="lazy"><figcaption>Concept image. Actual club equipment is to be confirmed.</figcaption></figure></div>')
    return (section('THE GAME','About '+title,r['about'])+
            section("HOW IT'S PLAYED","How it's played",'The essentials at a glance: team size, scoring, game length, the court or field, and the key rules.',badge+rules+src,'alt').replace('<section class="page-section','<section id="how-its-played" class="page-section',1)+
            junior_info(title)+
            section('EQUIPMENT','Equipment','What the club would provide and what players bring. Lists are proposals until the club is formed and equipment is funded.',equip))

put('index.html','One island, many arenas','An ambitious mixed sand sports and cultural club proposal across Dunwich (Goompi), Amity Point (Pulan) and Point Lookout (Mulumba).',
    hero('MINJERRIBAH · NORTH STRADBROKE ISLAND','One island.<br>Three towns.<br>World-class possibilities.','A proposed network of adaptable sand sport facilities, clubhouses and cultural spaces. Mixed beach volleyball leads, with flag football, cricket, rugby and more sharing the surface. Island clubs keep their identities and gain another arena.','hero-home.webp')+
    section('THE CLUB WE COULD BUILD','A sporting island with room to grow','Think local weekly play, major invitationals, youth pathways, mixed leagues and international cultural exchange. Imagine a connected Dunwich (Goompi), Amity Point (Pulan) and Point Lookout (Mulumba) programme, with facilities chosen for fit and resilience.',cards([
      ('THE ANCHOR','Mixed beach volleyball','Social, club and high-performance pathways with flexible doubles and mixed formats.','hero-sports.webp','/sport-mixed-beach-volleyball.html'),
      ('A BIG OPPORTUNITY','Flag football','A non-contact sport with significant US and Australian development behind it, and a Brisbane 2032 ambition.','flag-football-concept.webp','/flag-football.html'),
      ('THREE TOWNS','Distributed facilities','Complementary venues and portable equipment make the club useful across the island.','','/places.html')]))+
    section('A CAMPUS, NOT JUST A COURT','Sport, screen, market and culture','A tournament can flow into a local film screening, makers market or multicultural expo. A separate film club inside Sandy Sports gives creators their own programme and equipment stewardship.',cards([
      ('FACILITIES','Adaptable clubhouses','Demountable and extendable container modules, dressing rooms, showers, storage, lighting and event infrastructure.','hero-trust.webp','/facilities.html'),
      ('FILM CLUB','A premium outdoor LED cinema','A concept for a mobile, segmented LED screen: modular panels that can be set up at venues across the island, joined into one outdoor cinema screen with quality seating for beachside and parkland evenings, or split into smaller screens for club nights and potential hire.','modular-led-concept.webp','/film-club.html'),
      ('CAPITAL','Public and private backing','Council, state and federal grants, First Nations-led opportunities, foundations, sponsorship and investment each have a role.','hero-funding.webp','/grants.html')]),'alt')+
    section('CLUBHOUSE SYSTEMS','People and an operating system','Explore proposed member, committee and Webmaster areas adapted from the Point Lookout Fishing Club clubhouse. The demo records are examples; Sandy Sports has not opened membership or appointed officers.',cards([
      ('MEMBERS','A home for players','Teams, calendar, notices, learning, family profiles, competitions and cross-club invitations.','','/members.html'),
      ('COMMITTEE','Organise together','Agendas, decisions, jobs, facilities, grant evidence, assets and programmes by role.','','/committee.html'),
      ('WEBMASTER','Keep it coherent','Content review, accounts, permissions, publication, audits and an isolated demo workspace.','','/webmaster.html')]))+
    section('BRISBANE 2032 HORIZON','Build an island-scale legacy','Training camps, mixed competitions, school-to-club pathways and sand sport expos can connect island participation to the wider sporting decade. No Games venue designation or organiser relationship is claimed.','<div class="link-row"><a class="button coral" href="/sports.html">Explore every sport</a><a class="button outline" href="/places.html">Explore the sites</a><a class="button outline" href="/clubhouse.html">Open the clubhouse map</a></div>','sunny')+
    section('HAVE YOUR SAY','Which sports should come first?','A short, anonymous survey will help the organisers decide which sports to start with and how people want to play.',survey_card(''))+
    section('JOIN THE BUILD','Nominate, organise, back the assets','Summer is a chance to assemble the founding team, partner clubs and first programme. Put your hand up for membership, a committee role, a film crew, a sport desk or a founding contribution.','<div class="link-row"><a class="button coral" href="/join.html">Nominate to join</a><a class="button outline" href="/donate.html">Explore the screen campaign</a></div>'))

import re
def sport_slug(title):
    if title == 'Beach tennis':
        return 'beach-tennis-and-net-games'
    return re.sub(r'[^a-z0-9]+','-',title.lower()).strip('-')

sports=[
 ('🏐','Mixed beach volleyball','The club anchor: mixed social nights, juniors, coach development, tournaments and elite practice.'),
 ('🏈','Flag football','Non-contact 5v5, school clinics, mixed social teams and visiting Gold Coast pathways.'),
 ('🏏','Beach cricket','Family days, club crossovers and festivals. A larger outfield needs its own boundary and safety design.'),
 ('⚽','Beach football','Sand football for local teams, skills, youth and international visitors.'),
 ('🏉','Beach rugby league','An invitation to rugby league clubs for skills and showcase days alongside established home grounds.'),
 ('🏉','Beach 5s rugby','Fast tournament rounds and mixed or modified formats, designed with the clubs.'),
 ('🏸','AirBadminton','An outdoor shuttle game for mixed generations, schools and a different pace.'),
 ('🎾','Beach tennis','A high net, paddles and fast no-bounce rallies on sand, usually played in doubles.'),
 ('🥏','Ultimate and flying disc','Mixed teams and cross-town invitationals with a clear footprint for field play.'),
 ('🤾','Beach handball','Compact team sport for clinics, exhibition games and visiting clubs.'),
 ('🏐','Netball crossover','Existing netball clubs could test beach-inspired skills, social games and modified formats.'),
 ('🏉','AFL crossover','AFL clubs can explore sand conditioning, marking drills and modified beach exhibitions.'),
 ('🏃','Fitness and movement','Sand conditioning, mobility and training camps with competent supervision.'),
 ('🏓','Pickleball',"Try pickleball paddle skills, soft volleys and social doubles drills on the sand."),
 ('✨','Island-made formats','Roundnet, modified games and new ideas on a shared programme.')]
sports=[(f'SPORT {i:02d}',title,copy) for i,(_,title,copy) in enumerate(sports,1)]
put('sports.html','Sports catalogue','Sand sport and training formats with mixed beach volleyball at the heart.',
    hero('THE SPORTING HEART','The sand is an arena, not one sport.','Mixed beach volleyball anchors a full catalogue. Each club can bring its own sport, coaches and people to a different surface, with space and schedule decisions made together.','hero-sports.webp')+
    section('GLOBAL SCALE','A worldwide sport with a visible Australian stage','FIVB reports 179 national federations represented in beach volleyball rankings. Its 2025 World Championships in Adelaide assembled 96 teams from 40 nations. At Paris 2024, beach volleyball drew nearly 450,000 spectators. These are sport and event figures, not a forecast for Straddie.',cards([
      ('179 FEDERATIONS','Beach rankings','National federations represented in FIVB beach volleyball rankings in 2026.','','https://www.fivb.com/global-growth-and-strategic-progress-take-centre-stage-on-day-one-of-40th-fivb-world-congress/'),
      ('96 TEAMS · 40 NATIONS','Adelaide 2025','Australia hosted a major beach volleyball world championship with international depth.','','https://en.volleyballworld.com/news/match-schedule-released-for-2025-fivb-beach-volleyball-world-championships-in-adelaide'),
      ('NEARLY 450,000','Paris 2024 crowd','Olympic beach volleyball spectator attendance reported by the IOC.','','https://www.olympics.com/ioc/news/paris-2024-record-breaking-olympic-games-on-and-off-the-field')]),'sunny')+
    section('OTHER GLOBAL SIGNALS','A family of sports with momentum','The NFL reports more than 20 million flag players in over 100 countries. ICC says its flexible criiio cricket programme reached one million players. FIFA staged a 16-nation Beach Soccer World Cup in 2025. Dakar 2026 includes beach handball at the Youth Olympic Games. These describe different formats and programmes, not equivalent beach participation totals.',cards([
      ('FLAG','20 million players','NFL estimate across more than 100 countries.','','https://media.nfl.com/news-and-releases/corporate-communications/nfl-brings-flag-football-to-schools-across-australia-with-nation'),
      ('CRICKET','One million reached','ICC criiio flexible-format milestone.','','https://www.icc-cricket.com/criiio/about'),
      ('BEACH SOCCER','16 nations','FIFA Beach Soccer World Cup 2025 field.','','https://www.fifa.com/en/tournaments/mens/beachsoccerworldcup/seychelles-2025'),
      ('BEACH HANDBALL','Youth Olympics','Dakar 2026 programme.','','https://www.olympics.com/ioc/dakar-2026')],'four'))+
    section('SPORTS CATALOGUE','Ways to play','These are programme proposals, not confirmed activities. Select formats with clubs and participants, then fit fields and equipment to the site.',cards([(icon,title,copy,'', '/flag-football.html' if title=='Flag football' else '/sport-'+sport_slug(title)+'.html') for icon,title,copy in sports],'four'),'alt')+
    '<section class="page-section sunny" id="survey"><p class="eyebrow">SPORTS SURVEY</p><h2>Sports interest survey</h2><p class="lead">Help decide which sports the club starts with. Choose the sports you want, rank them if you like, and say whether you want casual play, regular training or to compete in regional competitions. Age group, town and how often are optional. No names or emails.</p>'+survey_form()+'</section>'+
    section('CROSSOVER MODEL','Existing clubs gain another surface','Rugby league, cricket, football, tennis, bowls, surfing and other island clubs already have histories and members. Sandy Sports can host joint events and complementary training without absorbing them. Agreements would spell out coaching, insurance, equipment, safeguarding, schedules and recognition.','<div class="link-row"><a class="button coral" href="/space-planner.html">Try the space planner</a><a class="button outline" href="/flag-football.html">Flag football pathway</a></div>')+
    section('OLYMPIC DECADE','World-class opportunity, island character','Training camps, mixed competitions, school-to-club pathways and sand sport expos can connect local participation to the wider Brisbane 2032 horizon. The 2032 sport programme is not yet final.','','sunny'),'survey.js')

put('flag-football.html','Flag football','A dedicated flag football proposal connecting Minjerribah with Gold Coast development and Brisbane 2032 ambition.',
    hero('A BIG CROSS-CODE OPPORTUNITY','Flag football belongs in the main event.',"The NFL's Australia and New Zealand office and APAC academy are on the Gold Coast. Australian and US governing bodies are developing flag football, which makes its Olympic debut in Los Angeles 2028. Straddie could add an island training and cultural exchange opportunity.",'flag-football-concept.webp')+
    section('GROWTH NUMBERS','More than a passing trend','The NFL reports more than 20 million flag football players in over 100 countries. Its Australian school competitions reached more than 500 schools and close to 100,000 students by April 2026. These are the NFL’s programme estimates, not Sandy Sports participation.', '<div class="link-row"><a class="button outline" href="https://media.nfl.com/news-and-releases/corporate-communications/nfl-brings-flag-football-to-schools-across-australia-with-nation">Read the NFL release</a></div>','sunny')+
    section('GOLD COAST CONNECTION','A regional pathway worth talking to','The Gold Coast academy facilities are intended to support flag football. NFL and American Football Australia announced a national Sporting Schools partnership in 2026. Sandy Sports could invite coaches and schools to co-design an island programme; no partnership is in place.',cards([
      ('PLAY','Mixed social flag','Non-contact introduction, mixed teams, youth sessions and visiting-club days with qualified leaders.','flag-football-concept.webp',''),
      ('TRAIN','Sand conditioning crossover','Footwork and conditioning where coaches find it useful. A competition field needs separate dimensional checks.','flag-football-concept.webp',''),
      ('EXPO','2032 cultures and sport','An island expo could connect flag and volleyball with food, film and multicultural exchange.','hero-markets.webp','')]),'alt')+
    section('STATUS CHECK','Los Angeles is confirmed. Brisbane is an ambition.','The IOC says the Brisbane 2032 programme will be finalised in April 2027. Flag football’s 2032 inclusion cannot be assumed. The NFL and AFA have publicly described their aspirations.','<div class="link-row"><a class="button outline" href="https://media.nfl.com/news-and-releases/international/national-football-league-to-open-nfl-academy-on-australia-s-gold">NFL Gold Coast academy</a><a class="button outline" href="https://media.nfl.com/news-and-releases/international/national-football-league-and-american-football-australia-partner">NFL/AFA schools partnership</a><a class="button outline" href="https://www.olympics.com/ioc/news/brisbane-2032-sports-programme-to-be-finalised-at-147th-ioc-session-in-april-2027">IOC update</a></div>','sunny'))

ballow_gallery='''<div class="site-gallery" aria-label="Real views of 10-12 Ballow Road">
<figure><img src="/assets/site-ballow-aerial.webp" alt="Aerial view of the 10-12 Ballow Road block and road and bay context" loading="lazy"><figcaption>Actual site: aerial listing image, with the block outlined.</figcaption></figure>
<figure><img src="/assets/site-ballow-roadside.webp" alt="Open grassy area seen from the road side of 10-12 Ballow Road" loading="lazy"><figcaption>Actual site: open area looking toward the bay.</figcaption></figure>
<figure><img src="/assets/site-ballow-bay-tree.webp" alt="Tree, slope and bay edge at 10-12 Ballow Road" loading="lazy"><figcaption>Actual site: tree and bay edge beside QUAMPI.</figcaption></figure>
<figure class="panorama"><img src="/assets/site-ballow-360-point-20.webp" alt="Wide 360 site-walk photo showing the grassed slope, trees and bay edge" loading="lazy"><figcaption>Your June 2026 site walk, 360 photo point 20. <a href="https://auraofintelligence.github.io/ballow-road-sand-screen-hub/evidence-map.html">Explore all 44 points in the 360 viewer</a>.</figcaption></figure>
</div><p class="site-photo-credit">The first three images come from the public property listing, as documented in the <a href="https://auraofintelligence.github.io/ballow-road-sand-screen-hub/site.html">Ballow Road source project</a>. The panorama is from the owner's site walk. Photos show existing conditions, not an approved design.</p>'''

put('places.html','Three towns, four site ideas','A site-agnostic network across Dunwich (Goompi), Amity Point (Pulan) and Point Lookout (Mulumba).',
    hero('DISTRIBUTED ISLAND FACILITIES','Three towns. Several possible homes.',"Minjerribah's beaches change with storms and cyclones. A connected inland or reserve network could keep sand sport available, with each town taking a different role. None of these sites is approved for this proposal.",'site-ballow-aerial.webp')+
    section('DUNWICH (GOOMPI)','Two waterfront sites, different strengths','10-12 Ballow Road slopes toward the water beside QUAMPI and features in the Quandamooka Festival proposal. Its incline could make outdoor cinema dramatic, while courts, access and seating need careful grading. The former silica sand barge-loading area at the end of Cunningham Street is a separate, flatter waterfront option with wind exposure to design for. Neither site is selected or approved for Sandy Sports.',cards([
      ('BALLOW ROAD','10-12 Ballow Road candidate','Real aerial photo of the sloping waterfront block next to QUAMPI. The listing describes 7,727 m². Outdoor cinema could be spectacular here; sand sport and accessible routes must fit the grade.','site-ballow-aerial.webp','https://auraofintelligence.github.io/ballow-road-sand-screen-hub/site.html'),
      ('CUNNINGHAM STREET','Former sand barge loading area','Flat waterfront ground with potential for sand sport and events. An owner sketch on Google Maps outlines roughly 5,700 to 8,700 m² depending on the line drawn, but that is not a survey; boundaries, former industrial use, tenure, environmental history and wind exposure need investigation.','', '')],'two')+ballow_gallery,'alt')+
    section('AMITY POINT (PULAN)','Neighbourhood sport and club life','Explore the sports and recreation reserve without displacing the existing cricket field or current users. Sand courts, a shared clubhouse and night programmes are concepts to test with the land manager and community.',cards([('RESERVE','Amity Point (Pulan) sports and recreation reserve','A town foothold for recurring sessions, juniors, club crossover and adaptable event equipment.','','')])+'<div class="photo-strip place-context"><figure><img src="/assets/place-amity-point-reserve-master-plan.webp" alt="" loading="lazy"><figcaption>Site context: an existing landscape master plan drawing for the reserve, with the owner\'s coloured mark-ups. Shown for discussion only; it is not a Sandy Sports design and nothing is approved.</figcaption></figure><figure><img src="/assets/place-amity-point-reserve-council-map.webp" alt="" loading="lazy"><figcaption>Site context: Amity Point Recreation Reserve parcel, 24-42 Claytons Road (Lot 2 SP251715). Map: Redland City Council Development map.</figcaption></figure></div><p class="site-photo-credit">Satellite maps on this page: Google Maps, imagery Airbus and Maxar Technologies; map data Google. They show context only, not approved designs or confirmed boundaries.</p>')+
    section('POINT LOOKOUT (MULUMBA)','A visitor-facing sports park','Explore the sports park opposite Point Lookout Bowls Club for court and event possibilities while respecting its existing uses. A beach sport venue there could connect residents, schools and visitors.',cards([('PARK','Point Lookout (Mulumba) sports park','Assess circulation, dimensions, nearby users, lighting, parking and a suitable shared facilities model.','','')]),'sunny')+
    section('RESILIENCE','A network matters when coastlines move','Permanent facilities can sit off the beach while portable sport and mobile screens reach seasonal and temporary locations. The three towns could specialise and still share equipment, bookings, coaches and events.','<div class="link-row"><a class="button coral" href="/space-planner.html">Test a footprint</a><a class="button outline" href="/facilities.html">See facility options</a></div>','dark'))

put('facilities.html','Facilities and infrastructure','A world-class adaptable facility programme for sports, events and three island towns.',
    hero('THE BUILT VISION','A sporting precinct that changes shape.','Design for multiple sand sports, night play, major events and daily community use. Choose fixed and movable elements for each site, then connect three towns with shared assets and operating agreements.','hero-trust.webp')+
    section('SPORT CORE','The sand and the game','Courts, larger fields, accessible paths and spectator circulation should be planned together. The surface specification, drainage, shade, net and goal systems, maintenance equipment and safe run-off depend on the sport and site.',cards([
      ('COURTS','Mixed volleyball campus','Multiple training and competition courts, adaptable for other net formats, with officials, seating and broadcast sightlines.','hero-sports.webp','/space-planner.html'),
      ('FIELDS','Larger sport zones','Separate configurable envelopes for beach cricket, football, flag and rugby variants rather than assuming a volleyball court fits all.','hero-sports.webp','/space-planner.html'),
      ('AFTER DARK','Lighting and power','Sports lighting, market and festival circuits, accessible routes and quiet-hour plans designed for neighbours and ecology.','hero-markets.webp','/assets.html')]),'alt')+
    section('CLUBHOUSE MODULES','Demountable, extendable and site-specific','Shipping-container-based modules could expand into reception, meeting rooms, storage, first aid, change and shower areas, film production support and food service. The final layout depends on site, building rules, water, wastewater, ventilation, heat and accessibility. Modules could move if the site needs change.',cards([
      ('PEOPLE','Dressing rooms and showers','Private, lockable, fully enclosed shower and change cubicles, an accessible family change room, non slip drained floors, toilets, shade, drinking water and first aid sized to the programme.','hero-youth-elders.webp',''),
      ('OPERATIONS','Equipment and maintenance','Lockable sport gear, screen panels, tools, batteries, cleaning, inventory and vehicle access.','hero-funding.webp','/assets.html'),
      ('COMMUNITY','Meeting and media room','A flexible room for committee work, coaching, media training, film editing and club gatherings.','hero-film.webp','/film-club.html')]))+
    section('SCREEN SYSTEM','Permanent presence, mobile reach','A permanent outdoor LED screen on engineered support could anchor a major venue. Modular panels could also make smaller screens for clubs, travel between towns and support a managed hire programme. Screen safety, wind engineering, rigging, brightness, sound, power, rights, maintenance and storage need their own plan.','<div class="link-row"><a class="button coral" href="/film-club.html">Film club</a><a class="button outline" href="/assets.html">Asset wish list</a></div>','sunny'))

assets=[
 ('SPORT','Multi-court sand system','Engineered sand, drainage, nets, posts, lines, rakes, covers and maintenance kit.'),
 ('SPORT','Field conversion kit','Goals, flags, boundaries, soft balls, cricket wicket and run-off markers for larger formats.'),
 ('PEOPLE','Modular clubhouse','Demountable, extendable container-based modules, meeting room, accessible entry and shaded gathering.'),
 ('PEOPLE','Dressing and showers','Private, lockable shower and change cubicles, an accessible family change room, toilets, a sand rinse station, water supply, wastewater and first aid.'),
 ('EVENT','Lighting and electrical','Sport floodlighting, market circuits, distribution, backup power and event controls.'),
 ('SCREEN','Permanent LED screen','Engineered outdoor display and support structure, weather protection, audio and control room.'),
 ('SCREEN','Segmentable mobile panels','Panels, processors, transport cases, smaller frames and safe rigging for clubs and possible hire.'),
 ('MEDIA','Broadcast and production','Cameras, switching, replay, audio, commentary, connectivity and accessible captions.'),
 ('OPERATIONS','Storage and vehicle','Lockable bays, inventory tags, maintenance tools, loading and transport between towns.'),
 ('COMFORT','Shade and spectators','Accessible paths, seating, shelters, hydration, food service and event circulation.'),
 ('CULTURE','Market and festival kit','Stall power, tents, signage, waste, crowd flow and performance support.'),
 ('SAFETY','Resilience systems','Wind-rated demountable elements, evacuation plan, storm storage and site recovery tools.')]
put('assets.html','Asset wish list','A shared asset register for courts, clubhouses, lighting, LED screens, media and events.',
    hero('SHARED EQUIPMENT, SERIOUS CAPABILITY','A wish list built for an island network.','Think in systems: what is fixed at a venue, what moves between towns, what can be lent to existing clubs, and what could earn a return through managed hire.','hero-funding.webp')+
    section('ASSET FAMILIES','The full equipment picture','Every item needs an owner, custodian, storage, maintenance, lifespan, operating budget and permissions. The register below is a proposal list without quoted prices or purchase commitments.',cards([(kind,title,copy,'','') for kind,title,copy in assets],'four'),'alt')+
    section('SCREEN ECONOMY','One screen system, several uses','A permanent screen could give the principal venue year-round identity. Segmentable LED panels may serve smaller clubhouses, pop-up film nights, conferences or supervised external hire. The financial model must distinguish capital, staff, transport, power, insurance, content rights, repair and replacement.', '<div class="link-row"><a class="button coral" href="/film-club.html">Film and media club</a><a class="button outline" href="/grants.html">Funding mix</a></div>','sunny')+
    section('WORKING WISH LIST','Prioritise concrete wishes','Review the starter wishes, match them to researched funding leads, and add an item in your browser. No purchase or pledge is recorded.', '<div id="working-wishes"><div id="asset-workspace"></div></div>',''),'club-tools.js')

put('programme.html','Events and cultural programme','Sand sports, cinema, markets, festivals and multicultural exchange as one island calendar.',
    hero('THE ISLAND CALENDAR','Play hard. Make a whole day of it.','A shared calendar can connect leagues, cross-code days, training camps, film screenings, markets and cultural festivals. Every event has its own organiser and permission path.','hero-markets.webp')+
    section('PROPOSED PROGRAMME','Different reasons to come together','Sport is the daily core. Creative and market layers can extend the visit, build local skills and offer more people a way into the club.',cards([
      ('SPORT','Mixed sand leagues','Volleyball, flag, cricket, football and crossover days across the three towns.','hero-sports.webp','/sports.html'),
      ('SCREEN','Outdoor cinema','Local shorts, sport stories, documentary nights and a film club programme.','hero-film.webp','/film-club.html'),
      ('MARKETS','Makers and food','Island enterprise, food, craft and multicultural exchange alongside major play days.','hero-markets.webp',''),
      ('FESTIVAL','Sand sport expo','Invitational sport with music, workshops, screens and visiting communities.','hero-home.webp',''),
      ('YOUTH','Skills transfer','Coaching, officiating, media production, event work and practical mentoring.','hero-youth-elders.webp',''),
      ('COUNTRY','Cultural programmes','First Nations-led work through invitation and agreements, alongside other island creative communities.','hero-trust.webp','')]))+
    section('EVENT DESK','Plan with the right people','A run sheet should connect the sport lead, venue manager, cultural lead, film club, suppliers, safety team and existing clubs. The demo committee area includes a sample event desk.', '<div class="link-row"><a class="button coral" href="/committee.html">Explore event desk</a><a class="button outline" href="https://auraofintelligence.github.io/quandamooka-country-events-engine/">Events engine reference</a></div>','sunny'))

put('film-club.html','Film and media club','A distinct film club inside Sandy Sports for screenings, festivals, skill transfer and live production.',
    hero('SANDY SPORTS FILM CLUB','A second kind of team on the island.','The film club can programme outdoor cinema, festivals and a media hub while training local makers. It can film games, produce stories and create live event coverage with the sporting clubs, under the right permissions.','hero-film.webp')+
    section('FILM CLUB DESKS','Programme, produce, teach, screen','Keep a distinct film club committee or working group within the wider club, with its own editorial decisions, rights register, crew training and equipment bookings.',cards([
      ('PROGRAMME','Film festivals and cinema','Local shorts, visiting work, documentary, youth and multicultural screenings with creator permissions.','hero-film.webp','https://auraofintelligence.github.io/quandamooka-film-festival/'),
      ('MEDIA HUB','Production and skill transfer','Camera, editing, commentary, captioning, graphics, livestream and event operations taught through real projects.','hero-trust.webp','https://auraofintelligence.github.io/minjerribah-screen-media-network/network/'),
      ('LIVE','Sport broadcasts','Potential live coverage of volleyball, flag, cricket, AFL and rugby league club crossovers, with rights, safeguarding, bandwidth and editorial responsibility agreed first.','hero-sports.webp','')]),'alt')+
    section('OUTDOOR LED CINEMA','Permanent spectacle, portable utility','The concept is a premium outdoor cinema built from a mobile, segmented LED screen: modular panels that can be set up at venues across the island and joined into one large screen with quality seating for beachside or parkland evenings. Each venue would need site approval, power, acoustic and lighting checks before a screening. The same panels could split into smaller club screens and a managed hire fleet. The film club and asset custodian would coordinate rigging, transport, insurance, rights and maintenance.', '<div class="link-row"><a class="button coral" href="/assets.html">Screen asset plan</a><a class="button outline" href="/programme.html">Island programme</a></div>')+
    section('CULTURAL LEADERSHIP','Make space for stories on their own terms','The separate Quandamooka Film Festival proposal and Minjerribah Screen Media Network provide connected ideas. Indigenous stories, names, imagery and community events require the relevant people to lead and approve their own work. No cultural endorsement is implied.', '', 'sunny'))

grant_cards=[
 ('COUNCIL','Community, sport and events','Redland City Council offers community, sport, events, arts and cultural heritage pathways. Match each component to the actual round.','https://www.redland.qld.gov.au/Grants-and-sponsorship'),
 ('COUNCIL','Signature event potential','A developed multi-town sand sport and cultural expo may be a candidate for event conversations, subject to Council criteria and permits.','https://www.redland.qld.gov.au/Grants-and-sponsorship/Signature-Events-Attraction-and-Retention-Fund'),
 ('STATE · SPORT','Active Clubs and participation','Coaching, volunteers, safe and flexible sport participation are different asks from major capital works.','https://www.sport.qld.gov.au/sport/funding-programs/active-clubs'),
 ('STATE · FACILITIES','Games On! and infrastructure','Fields, courts, clubhouses and local sport infrastructure need site rights, applicant fit, design and cost evidence.','https://qldspirit.sport.qld.gov.au/games-on'),
 ('STATE · COMMUNITY','Gambling Community Benefit Fund','Potential equipment and community facility items for an eligible not-for-profit applicant; current guidelines decide eligibility.','https://www.justice.qld.gov.au/initiatives/community-grants/funding-guidelines/items'),
 ('FIRST NATIONS','Indigenous-led sport and culture','Partner only by invitation and support a First Nations-controlled applicant and programme where the grant requires it.','https://www.sport.qld.gov.au/sport/funding-programs'),
 ('FIRST NATIONS · ARTS','Arts development','Queensland Aboriginal and Torres Strait Islander arts pathways could support community-led film, cultural work and makers.','https://www.arts.qld.gov.au/funding-opportunities/funding/aboriginal-and-torres-strait-islander-arts-development-fund'),
 ('YOUTH','Skills and wellbeing','Explore education, youth, sport and training pathways for coaches, media crews, events and participation.','https://www.sport.qld.gov.au/sport/funding-programs'),
 ('STATE · ARTS','Film and regional arts','Arts Queensland, RADF and Council arts routes suit arts outcomes with eligible leadership and separate budgets.','https://www.arts.qld.gov.au/funding-opportunities'),
 ('FEDERAL','GrantConnect and national programmes','Track federal sport, regional development, arts, youth and Indigenous opportunities against live guidelines.','https://www.grants.gov.au/'),
 ('FOUNDATIONS','Philanthropic programme partners','Health, young people, inclusion, First Nations-led arts and place-based wellbeing each need an outcome and credible delivery partner.',''),
 ('PRIVATE','Investment and operating partners','Major screens, clubhouses, hospitality, broadcast and hire fleets could suit private capital or mixed ownership with agreed risk, access and return terms.','')]
put('grants.html','Grants and investment','A funding architecture for island sand sports, Indigenous-led culture, youth, infrastructure, screen and private investment.',
    hero('CAPITAL FOR A WORLD-CLASS OPPORTUNITY','Fund the whole system.','Sports facilities, three-town access, youth development, film and media, screen infrastructure, markets and cultural programmes have different funding and ownership paths. Build packages that can stand alone and work together.','hero-funding.webp')+
    section('FUNDING CHANNELS','Council, state, federal, foundations and private capital','The channels below suggest where different packages may fit. Use the dated opportunities further down to check actual rounds.',cards([(a,b,c,'',d) for a,b,c,d in grant_cards],'four'),'alt')+
    section('RESEARCHED OPPORTUNITIES','Five programmes to investigate','These official programme pages provide real dates, possible Sandy Sports uses and the applicant gate. The club proposal has no confirmed eligibility or grant approval.', '<div id="researched-grants"><div id="grant-workspace"></div></div>')+
    section('CAPITAL STACK','Match money to what it can responsibly fund','A public-benefit court, a First Nations-led film, a youth pathway and a hireable LED fleet do not need identical ownership. Separate budgets and agreements prevent one grant from accidentally underwriting a commercial asset.', '''<table class="decision-table"><thead><tr><th>Package</th><th>Possible lead</th><th>Revenue or support logic</th></tr></thead><tbody><tr><td>Courts, access and lighting</td><td>Eligible club, Council or facility partnership</td><td>Sport infrastructure support, club use and maintenance provision</td></tr><tr><td>Youth and coaching</td><td>Club, school and sport partners</td><td>Participation grants, training partners and sponsorship</td></tr><tr><td>First Nations-led culture</td><td>First Nations-controlled creative partner</td><td>Cultural and arts funding under that partner’s authority</td></tr><tr><td>Film club and screen programme</td><td>Film club with creative partners</td><td>Arts and events grants, ticketing and licensed production</td></tr><tr><td>Modular LED and mobile assets</td><td>Defined asset-owning entity or investor</td><td>Capital, servicing, hire and replacement model with community access terms</td></tr><tr><td>Clubhouse, amenities and storage</td><td>Site and facility partners</td><td>Land tenure, capital stack and ongoing operations</td></tr></tbody></table>''','sunny')+
    section('GRANT DESK','Make an application ready','The committee room links the grants to equipment wishes and keeps separate tasks for applicant status, site tenure, quotes, matched funds, evidence, submission and acquittal. Its shortlist is local to your browser.', '<div class="link-row"><a class="button coral" href="/committee.html#grants">Open committee grant desk</a><a class="button outline" href="/assets.html#working-wishes">Open the wishes</a></div>')+
    section('INVESTMENT CONVERSATION','Commercial capability with public value','Private investors may be interested in a screen network, event production, venue services, hireable equipment and tourism-linked programming. A proposal would need cash flows, costed construction and maintenance, governance, community access, cultural rights, exit terms and site tenure before anyone is asked to commit.','<div class="link-row"><a class="button coral" href="/assets.html">Asset system</a><a class="button outline" href="/donate.html">Fundraising illustration</a><a class="button outline" href="/sources.html">Source links</a></div>','dark'),'club-tools.js')

put('clubhouse.html','Clubhouse map','A Sandy Sports member, committee and Webmaster system adapted from the PLFC clubhouse model.',
    hero('A CLUB PEOPLE CAN RUN','A clubhouse behind the vision.','The PLFC model links a public front door to role-specific member and committee tools. Sandy Sports needs the same depth, customised for sand sport, a three-town network, film club, grants and shared assets.','hero-trust.webp')+
    section('MEMBER SIDE','More than a sign-up form','Players, families and partner clubs can see dates, teams, coaching, notices, conversations, shared equipment and the film club. Identity and consent choices belong with each member.',cards([
      ('PLAY','My sport and teams','Mixed sessions, competition entries, availability, results and cross-code invitations.','hero-sports.webp','/members.html'),
      ('CONNECT','Island calendar and people','Three-town activities, local clubs, social events and film nights.','hero-markets.webp','/members.html'),
      ('LEARN','Skills and media','Coaching, officiating, film-making and event crew pathways.','hero-youth-elders.webp','/film-club.html')]))+
    section('COMMITTEE SIDE','Visible jobs and decisions','Working groups need programme scheduling, meeting agendas, minutes, decisions, grants, sponsors, asset maintenance, volunteer tasks, member safeguards and role handovers. A film club desk can have distinct editorial authority inside shared governance.',cards([
      ('ORGANISE','Meeting and action desk','Agenda, quorum, motions, minutes, task owners and follow-up history.','','/committee.html'),
      ('BUILD','Facilities and asset desk','Site comparisons, wishes, procurement, loans, maintenance and multi-town bookings.','','/assets.html'),
      ('FUND','Grant and investment desk','Evidence, applicant, eligibility, contributions, deliverables and acquittal.','','/grants.html')]),'alt')+
    section('WEBMASTER SIDE','An accountable service role','A real Webmaster would manage accounts, permissions, publishing and access logs through server-side authentication. The separate public Webmaster demo has fictional records and no authority over actual members or club data.', '<div class="link-row"><a class="button coral" href="/webmaster.html">Webmaster and demo</a><a class="button outline" href="https://github.com/auraofintelligence/PLFC-members-club">PLFC reference source</a></div>','sunny'))

member_links=[('overview','My clubhouse'),('calendar','Calendar'),('teams','Sports and teams'),('learning','Coaching and skills'),('film','Film club'),('notices','Notices'),('profile','Profile and family'),('equipment','Equipment wishes')]
committee_links=[('overview','Committee home'),('meetings','Meetings and minutes'),('jobs','Officer to-do lists'),('events','Events and run sheets'),('grants','Researched grants'),('assets','Equipment wishes'),('members','Membership safeguards'),('film','Film club'),('news','Newsletter desk'),('social','Social Studio'),('sponsors','Sponsors and partners'),('agm','Founding / AGM checklist'),('handover','Officer handover'),('documents','Documents')]
def workspace(kind,links):
    nav=''.join(f'<a href="#{key}" data-pane-link="{key}">{label}</a>' for key,label in links)
    return f'<div class="demo-ribbon"><strong>INTERACTIVE DEMO</strong> · Fictional records. Changes stay in this browser. No club membership, payment or private account is created.</div><div class="workspace-layout"><nav class="workspace-nav" aria-label="{kind} demo sections">{nav}</nav><div class="workspace-area" id="workspace" data-role="{kind}"></div></div>'

put('members.html','Member clubhouse demo','Explore a proposed Sandy Sports member area with sport, teams, calendar, film and skills.',
    hero('MEMBER CLUBHOUSE DEMO','A place to play and belong.','Explore the proposed member experience with fictional data. A real member system needs verified accounts, consent, safeguarding and club approval before opening.','hero-youth-elders.webp')+
    section('MEMBER WORKSPACE','Your island, your sports, your people','Choose a section and try the local demonstration. The same club can accommodate mixed volleyball, flag, cricket, football, netball, rugby and creative crews.',workspace('member',member_links)),'workspace.js')

put('committee.html','Committee desk demo','Meeting, roles, events, grants, assets, film club and member review for a proposed Sandy Sports committee.',
    hero('COMMITTEE DESK DEMO','Shared work, clear decisions.','The PLFC committee pattern is adapted for a prospective island-wide sports and cultural club. These example records do not represent appointments, approvals or scheduled events.','hero-trust.webp')+
    section('COMMITTEE WORKSPACE','Organise the whole proposal','Meetings, role duties, events, actual grant leads, equipment wishes, member safeguards, film, publishing and handover are separate working desks. Records you add in this public demo stay in your own browser.',workspace('committee',committee_links)),'club-tools.js')

put('webmaster.html','Webmaster and demo','Separate proposed real Webmaster access from an isolated public demonstration.',
    hero('WEBMASTER WORKSPACE','Two doors. Different authority.','The real Webmaster role is for verified club administration when an entity and secure server are ready. The demo below shows a sample dashboard with no live authority.','hero-trust.webp')+
    section('REAL ACCOUNT','Server-side access, when activated','A real Webmaster account should use individual credentials, server-side roles, session expiry, a private audit trail, account invitations and recovery. It must not share the demo database or expose member records in static files. No real account has been issued on this proposal site.', '<div class="callout"><strong>Current status:</strong> This Cloudflare deployment is a static proposal. A real account cannot safely be offered until a Worker, private database, secret and account activation are deployed and tested.</div>','sunny')+
    section('OWNER REVIEW','Image gallery','Every image on the site in one place: the originals from before the image refresh, every newer image, where each one is used and whether it is live now, removed or unused. Originals and their replacements sit side by side.','<div class="link-row"><a class="button outline" href="/image-gallery.html">Open the image gallery</a></div>')+
    section('DEMO ACCOUNT','Try the Webmaster view safely','This is a public demonstration using fictional data stored locally in your browser. No password is requested or accepted; it cannot see or change another visitor\'s records.',workspace('webmaster',[('overview','Demo overview'),('pages','Pages and publication'),('accounts','Demo access'),('audit','Audit trail'),('handover','Handover')])),'workspace.js')

calculator='''<div class="calc-shell"><form id="space-form" class="calc-controls"><label>Sport / surface concept<select id="sport"><option value="volleyball">Beach volleyball</option><option value="football">Beach football</option><option value="cricket">Beach cricket</option><option value="flag">Flag football</option><option value="rugby">Beach rugby / 5s</option><option value="ultimate">Ultimate / flying disc</option><option value="handball">Beach handball</option><option value="netball">Modified netball</option><option value="custom">Custom</option></select></label><div class="calc-two"><label>Playing length (m)<input id="length" type="number" min="1" max="250" step="0.5" value="16"></label><label>Playing width (m)<input id="width" type="number" min="1" max="250" step="0.5" value="8"></label></div><div class="calc-two"><label>Clear buffer each side (m)<input id="buffer" type="number" min="0" max="30" step="0.5" value="3"></label><label>Activity zones<input id="count" type="number" min="1" max="24" value="2"></label></div><div class="calc-two"><label>Columns<input id="columns" type="number" min="1" max="6" value="2"></label><label>Gap between zones (m)<input id="gap" type="number" min="0" max="50" step="0.5" value="2"></label></div><p id="sport-note" class="form-tip">FIVB playing court 16 × 8 m; 3 m free zone minimum.</p><button class="button dark" id="copy-plan" type="button">Copy planning summary</button><p id="copy-status" role="status"></p></form><div class="calc-output"><div class="result-head"><span>ESTIMATED ENVELOPE</span><strong id="area-result">Not calculated</strong><small>Square metres before amenities or site constraints</small></div><div id="layout-diagram" class="layout-diagram" aria-label="Schematic activity zones"></div><div class="result-grid"><div><span>Approximate grid</span><strong id="grid-result">Not calculated</strong></div><div><span>Each zone + buffer</span><strong id="zone-result">Not calculated</strong></div><div><span>Equivalent 16 × 8 m areas*</span><strong id="equiv-result">Not calculated</strong></div></div><p id="layout-note" class="diagram-note"></p></div></div><p class="fine-print">*Area comparison only. It does not mean courts fit inside another sport’s field. Allow additional access, shade, storage, toilets, spectators, servicing, ecological buffers and irregular boundaries. The diagram is schematic.</p>'''
put('space-planner.html','Space planner','Court and field area planning for volleyball, flag, beach cricket, football, rugby and other sand sports.',
    hero('INTERACTIVE FACILITY PLANNING','How much room does the ambition need?','Explore court clusters and larger sand fields with editable dimensions and buffers. The numbers are planning envelopes, not surveys, permits or official rules for every format.','hero-sports.webp')+
    section('SPACE PLANNER','Test the full sport mix','Beach cricket, football, flag and rugby need different footprints. Try counts, columns and gaps to compare a one-town venue with a distributed three-town network.',calculator,'dark')+
    section('DESIGN BEYOND THE RECTANGLE','The pitch is only the beginning','Add dressing rooms, showers, lighting, equipment storage, screen access, transport, spectators, ecology and room for events before testing a real site.','<div class="link-row"><a class="button coral" href="/places.html">Compare places</a><a class="button outline" href="/facilities.html">Facility system</a></div>'),'app.js')

put('sources.html','Sources and credits','Research links and proposal boundaries for Sandy Sports Club.',
    hero('RESEARCH AND REFERENCE','The work behind the proposal.','Source material, related island projects and official sport and funding links are collected here. Concepts and illustrations are not evidence of site approval, affiliation or operational club status.','hero-trust.webp')+
    section('THE OWNER’S WORK','Connected source projects','The Sandy Sports proposal PDFs supplied by the proponent inform the vision. These related projects provide complementary systems.',cards([
      ('CLUB SYSTEM','PLFC clubhouse','Member, committee and Webmaster model to customise.','','https://github.com/auraofintelligence/PLFC-members-club'),
      ('SPORTS & PLACE','Ballow Road hub','Broader sports catalogue and one Dunwich (Goompi) option.','','https://github.com/auraofintelligence/ballow-road-sand-screen-hub'),
      ('GOVERNANCE','Community Club Builder','Committee and shared workload reference.','','https://github.com/auraofintelligence/community-club-builder-sandy-sports'),
      ('FILM','Quandamooka Film Festival','Separate creative proposal, connected by invitation.','','https://github.com/auraofintelligence/quandamooka-film-festival'),
      ('EVENTS','Quandamooka Country Events Engine','Event and place system reference.','','https://github.com/auraofintelligence/quandamooka-country-events-engine'),
      ('MEDIA','Minjerribah Screen Media Network','A connected island creative capacity proposal.','','https://auraofintelligence.github.io/minjerribah-screen-media-network/network/')]),'alt')+
    section('SOURCE HONESTY','Statistics describe the world, not a local forecast','FIVB, IOC, ICC, NFL, FIFA and WHO sources are linked beside figures on the sport pages. Global audience and participation do not predict Straddie attendance or funding. Illustrations came from the owner’s Ballow Road work; Mozzie came from the owner’s Amity work.','','sunny'))

join_form='''<form class="interest-form" id="join-form"><div class="form-grid"><label>Your name<input name="name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Town / location<select name="town"><option>Dunwich (Goompi)</option><option>Amity Point (Pulan)</option><option>Point Lookout (Mulumba)</option><option>Elsewhere</option></select></label><label>How you want to contribute<select name="path"><option>Founding member interest</option><option>Committee nomination</option><option>Sport working group</option><option>Film club / media crew</option><option>Partner club conversation</option><option>Sponsor or in-kind supporter</option></select></label><label class="wide">Sports and activities<textarea name="interests" rows="3" placeholder="Volleyball, netball, flag, cricket, film, markets..."></textarea></label><label class="wide">What can you bring, and what would you like to build?<textarea name="offer" rows="5"></textarea></label><label class="check wide"><input type="checkbox" name="consent" required> I understand this is an expression of interest in a proposed club, not paid membership or an appointment.</label><label class="hp-field" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label><div class="wide" id="nomination-verify" hidden></div></div><button class="button coral" type="submit" id="nomination-submit">Prepare email nomination</button><button class="button outline" id="copy-nomination" type="button">Copy nomination</button><p class="form-tip" id="nomination-status" role="status">The email opens in your mail app; press Send there to deliver it to sbt4183@gmail.com.</p></form>'''
put('join.html','Join and nominate','Nominate to join the proposed Sandy Sports Club, committee, sport desks or film club.',
    hero('FOUNDING PEOPLE','Put your name into the build.','Help shape a three-town sand sports and culture club. Nominate for the founding membership list, a committee position or a working group, and bring your existing club into the conversation.','hero-youth-elders.webp')+
    section('SUMMER ORGANISING','Assemble the people and programme','The coming school holiday period is an opportunity for open conversations, sport demonstrations and film or market collaborations. Activities, dates and venues will be published only when organisers and permissions are confirmed.',cards([
      ('JOIN','Founding interest','Tell us which sports and places matter to you with an expression of interest.','','#nominate'),
      ('LEAD','Committee nomination','Offer your skills in sport, facilities, events, treasury, media, youth or partnerships. Nomination is not an appointment.','','#nominate'),
      ('PARTNER','Existing clubs','Keep your identity and add a sand surface, shared equipment and a combined calendar.','','#nominate')]),'sunny')+
    section('NOMINATE','Send your expression of interest','Complete the form. While online sending is switched off, your own email app opens with the details and nothing is sent until you press Send there. You can copy it instead.', '<div id="nominate">'+join_form+'</div>','alt')+
    section('WHAT HAPPENS NEXT','Turn interest into a founding meeting','The organiser can follow up on consent, skills, proposed roles, constitution, site discussions and an inaugural meeting. The site will distinguish proposed positions from formally elected officers.','<div class="link-row"><a class="button outline" href="/clubhouse.html">Explore the clubhouse</a><a class="button outline" href="/committee.html">Committee demo</a></div>'),'join.js')

funding_model='''<div class="fundraiser"><div><span class="tag">ILLUSTRATIVE CAMPAIGN</span><h3>Modular LED screen equipment</h3><p class="funding-big" id="funding-total">$0 <small>of $50,000 example target</small></p><div class="progress-track" role="progressbar" aria-label="Illustrative fundraising progress" aria-valuemin="0" aria-valuemax="50000" aria-valuenow="0" id="funding-progress"><span id="funding-bar"></span></div><p id="funding-percent" class="form-tip">0% of example target. No donations have been recorded here.</p><div class="form-grid"><label>Example community gifts<input type="number" id="gift-count" min="0" max="50000" value="40"></label><label>Average gift (AUD)<input type="number" id="gift-value" min="0" max="50000" value="100"></label><label>Example founding sponsors<input type="number" id="sponsor-count" min="0" max="1000" value="4"></label><label>Average sponsorship (AUD)<input type="number" id="sponsor-value" min="0" max="500000" value="5000"></label><label>Example grant contribution (AUD)<input type="number" id="grant-value" min="0" max="1000000" value="15000"></label></div><button class="button outline" type="button" id="reset-funding">Reset example</button></div><aside class="fundraiser-breakdown"><h3>What the example means</h3><p>The inputs illustrate <strong>pledges and funding scenarios</strong>. They are not a live donation ledger, confirmed grants or money held.</p><div id="funding-mix" class="funding-mix"></div><p class="funding-remaining" id="funding-remaining"></p><p>For a large, fixed outdoor screen, engineering, supports, electrical work, permits and installation need a separate site quote and potentially a much larger budget.</p></aside></div>'''
put('donate.html','Donations and screen campaign','An illustrative $50,000 modular LED screen fundraising target, pricing context and ways to support.',
    hero('FUND THE ISLAND SCREEN NETWORK','One display. Many sizes. Many stories.','Back a mobile, segmented LED screen that can be set up at venues across the island: joined into one main cinema screen, split into smaller screens for clubs and events, and supporting live sport and film production across three towns.','modular-led-concept.webp')+
    section('CAMPAIGN VISUALISATION','$50,000 equipment example','Change the gifts, sponsorship and grant amounts to explore a funding mix. The counter is a scenario, not money collected. A formal donations campaign needs an eligible recipient, approved account, terms and live reporting.',funding_model,'sunny')+
    section('SCREEN OPTIONS','Price the LED system as a system','The proponent previously saw an approximately $45,000 direct-import indication, but its specification and current price have not been verified. The $50,000 counter is a fundraising example, not a quote or a chosen screen size. Obtain current factory quotations for panel count and pixel pitch, processor, spare modules, freight, duties, power and warranty, then separately price engineered supports, installation, weather protection, servicing and approvals. The existing 6 m inflatable projection screen is different equipment and is not a modular LED wall.','<div class="link-row"><a class="button outline" href="/assets.html">Screen asset system</a><a class="button outline" href="/film-club.html">Film club uses</a></div>','alt')+
    section('WAYS TO HELP','Pledge a contribution or a capability','The organiser can discuss founding gifts, sponsorship, equipment, transport, technical support, screen programming or grant partnerships. Email an expression of interest; the proposal site does not take payments or issue tax receipts.','<div class="link-row"><a class="button coral" href="mailto:sbt4183@gmail.com?subject=Sandy%20Sports%20screen%20support">Email a screen pledge</a><a class="button outline" href="/join.html">Join the founding team</a><a class="button outline" href="/assets.html">Full asset wish list</a></div>'),'funding.js')

member_sections=[
 ('sports','Sport and teams','Plan mixed play across every code','Browse volleyball, flag, beach cricket, football, rugby league, beach 5s, AirBadminton, tennis, ultimate, handball, netball and AFL crossovers. Teams, formats and sign-on windows belong to the sport leads.','hero-sports.webp','teams',[
  ('VOLLEYBALL','Mixed play and pathways','Doubles, social rotations, juniors, officiating and tournament practice.'),
  ('FIELD CODES','A different surface','Flag, cricket, football and rugby formats need their own layouts and partner club agreements.'),
  ('OTHER GAMES','Variety on sand','Handball, net games, ultimate, netball crossover and island-made formats.'),
 ]),
 ('training','Skills and learning','A practical school-to-club skills catalogue','Players, coaches, officials and media crews can share training paths. Learning activities are proposals and need qualified leaders, safeguarding and suitable facilities.','hero-youth-elders.webp','learning',[
  ('ON SAND','Coaching and movement','Volleyball technique, safe sand conditioning, first aid and modified games.'),
  ('OFFICIATING','Run the competition','Rules, scoring, tournament desk and event volunteer training.'),
  ('MEDIA','Tell the story','Camera, editing, live mixing, commentary, captions and production roles.'),
 ]),
 ('calendar','Calendar and availability','One programme across three towns','A member calendar can combine weekly sport, visiting club sessions, film nights, markets and festivals, with weather and venue changes communicated clearly.','hero-markets.webp','calendar',[
  ('SPORT','Training and matches','Town, format, capacity, organiser and equipment are visible before sign-on.'),
  ('SCREEN','Film and live sport','Screenings and broadcasts list rights, crew and access arrangements.'),
  ('VOLUNTEERS','Availability','Offer a shift, see the run sheet and know who is responsible.'),
 ]),
 ('film','Film club membership','A creative home inside the sports club','Members can join the distinct Sandy Sports Film Club to programme cinema, support festivals, create island media and help broadcast sport.','hero-film.webp','film',[
  ('CINEMA','Screening circle','Film selection, permissions, accessible captions and community discussion.'),
  ('FESTIVAL','Creative exchange','Local shorts and visiting work with First Nations-led programming on its own terms.'),
  ('LIVE','Sport television','Camera, audio, commentary, replays and media rights across sand sport and club crossovers.'),
 ]),
 ('crew','Event and media crew','Make the tournament and festival work','An eight-week summer window could bring sport, film and markets together when dates, hosts and permissions are ready. Members can offer defined crew roles.','hero-trust.webp','notices',[
  ('GAMES','Court and field crew','Setup, scoring, hydration, equipment and pack-down.'),
  ('FILM','Screen and broadcast crew','Rigging by qualified people, switching, captions and rights checks.'),
  ('MARKET','Visitor experience','Stalls, circulation, waste, hospitality and accessibility.'),
 ]),
 ('equipment','Shared equipment','A fleet for the entire island','Members can request, book and return shared nets, balls, field kits, screens and production gear when an asset custodian and a real inventory system are appointed.','hero-funding.webp','equipment',[
  ('SPORT','Courts and fields','Portable systems with inspection and replacement schedules.'),
  ('SCREEN','Modular LED','Main cinema wall or smaller mobile displays with trained operators.'),
  ('CARE','Custody and maintenance','A clear owner, booking, transport, insurance and repair process.'),
 ])]
committee_sections=[
 ('governance','Governance and meetings','Founding decisions with visible follow-through','An inaugural committee can adopt roles, a constitution, meeting cadence, quorum rules, conflict declarations, minutes and a handover plan. Example records remain in the browser demo.','hero-trust.webp','meetings',[
  ('DECIDE','Agendas and minutes','Record motions, evidence, responsible person and due date.'),
  ('SHARE','Officer roles','Chair, secretary, treasurer and working groups with backup people.'),
  ('REVIEW','Policies and consent','Membership, youth safeguarding, cultural permissions and privacy.'),
 ]),
 ('sport','Sport operations','A desk for every code and partner club','Volleyball leads the programme while each format has its own space, equipment, qualified people, insurance and agreement with island clubs.','hero-sports.webp','jobs',[
  ('SCHEDULE','League and tournament design','Mixed competition formats, officials, weather changes and venue allocations.'),
  ('PARTNER','Club crossover','Existing clubs keep their identity, coaches and member relationship.'),
  ('SPACE','Surface and footprint','Use the space planner and site drawings for courts and larger field codes.'),
 ]),
 ('events','Events and summer programme','Build a full island calendar','Committee run sheets connect sport, markets, cinema, multicultural expos, film festivals and local transport across three towns. Publish only confirmed dates and permissions.','hero-markets.webp','events',[
  ('SUMMER','Holiday programme','Coordinate school, club and visitor availability before setting dates.'),
  ('PRODUCTION','Run sheets','Site lead, sport leads, media crew, suppliers, accessibility and pack-down.'),
  ('REGIONAL','Olympic decade','Training camps and expos can seek relationships without claiming Games status.'),
 ]),
 ('film','Film club governance','Distinct editorial authority in shared club systems','The film club can elect a working group, manage its programme and production rights, and share facilities, safeguarding, asset custody and finance with the wider committee.','hero-film.webp','film',[
  ('EDITORIAL','Programming','Local, Indigenous-led and multicultural work need their own permissions and decision paths.'),
  ('PRODUCTION','Live broadcast','Rights, crews, equipment, bandwidth, commentary and player consent.'),
  ('ASSETS','Screen operations','LED panels, rigging, transport, maintenance and supervised hire.'),
 ]),
 ('funding','Grants and investment','A large opportunity register with accountable applicants','Work across Council, Queensland, federal, GCBF, Indigenous-led sport and arts, youth, foundations, sponsors and private investment, with separate budgets and acquittals.','hero-funding.webp','grants',[
  ('PUBLIC','Grant evidence','Applicant, site tenure, outcomes, eligible costs, deadline and matched funds.'),
  ('PRIVATE','Investment packs','Cash flows, community access, ownership, risk and exit terms.'),
  ('DONATIONS','Screen campaign','Verified recipient, actual gifts, receipts and live reporting before collecting.'),
 ]),
 ('assets','Facilities and assets','A three-town infrastructure register','Compare Ballow Road, Cunningham Street, Amity Point (Pulan) and Point Lookout (Mulumba) without selecting land prematurely. Plan courts, fields, clubhouses, showers, lights, screens and transport as a system.','hero-nearby.webp','assets',[
  ('VENUES','Site fit','Tenure, ecology, cultural heritage, access, utilities, neighbours and weather.'),
  ('BUILD','Modular clubhouses','Extendable demountable modules, dressing rooms, showers and storage.'),
  ('FLEET','Equipment stewardship','Procurement, custodian, loans, maintenance, replacement and insurance.'),
 ]),
 ('members','Membership and welfare','A place for players, families and volunteers','Before real accounts open, adopt membership classes, eligibility, consent, safeguarding, complaints and privacy pathways, plus a process for committee nominations.','hero-youth-elders.webp','members',[
  ('WELCOME','Expression of interest','Follow up through the organiser email, then verify details privately.'),
  ('PROTECT','Youth and family','Appropriate adults, consent, photography and clear incident response.'),
  ('CONNECT','Volunteer care','Tasks, training, recognition and realistic workload.'),
 ]),
 ('publishing','Webmaster and communications','Keep the site accurate as the club forms','The Webmaster role needs server-side account controls, editorial review and an audit trail. The demo is isolated; published programme information must identify the responsible organiser.','hero-trust.webp','overview',[
  ('PUBLISH','Content review','Proposed versus confirmed labels, source links, date checks and image rights.'),
  ('ACCESS','Role management','Individual invitations, least privilege, expiry and recovery.'),
  ('HANDOVER','Continuity','Repository, domain, backups, access logs and successor notes.'),
 ])]

def role_page(prefix,item):
    key,title,heading,summary,img,pane,tiles=item
    home='members.html' if prefix=='member' else 'committee.html'
    put(f'{prefix}-{key}.html',title,summary,
        hero(('MEMBER CLUBHOUSE' if prefix=='member' else 'COMMITTEE DESK'),heading,summary,img)+
        section('THE WORK','What this desk covers','The parts of the club this desk looks after. Officers and members work on it after signing in.',cards([(a,b,c,'','') for a,b,c in tiles]))+
        section('COORDINATE','Bring the right people together','Use the relevant workspace to develop this area, then nominate to help turn the proposal into a working club.',f'<div class="link-row"><a class="button coral" href="/{home}#{pane}">Open this desk</a><a class="button outline" href="/join.html">Nominate to help</a></div>','sunny'))
for item in member_sections: role_page('member',item)
for item in committee_sections: role_page('committee',item)
for prefix,sections,home in [('member',member_sections,'members.html'),('committee',committee_sections,'committee.html')]:
    catalogue=section('ALL DESKS','Open a dedicated page for each role','Choose the area you want to develop, from training and sports to governance, film and assets.',cards([(prefix.upper(),item[1],item[3],item[4],f'/{prefix}-{item[0]}.html') for item in sections],'four'),'alt')
    pages[home]=pages[home].replace('</main>','<div data-overview-only>'+catalogue+'</div></main>')

sport_skills={
 'Mixed beach volleyball':('Serve, receive and rally','Mixed rotations, partner communication, sand movement, net play and officiating can support social nights and tournament pathways.'),
 'Flag football':('Run, pass and pull','Non-contact routes, passing, defensive spacing and flag pulls need coaches and a field format suited to sand.'),
 'Beach cricket':('Bat, bowl and field','Soft-ball safety, adaptable boundaries, batting and fielding can bring island cricket clubs onto sand.'),
 'Beach football':('Control, pass and shoot','Close control, quick passing and safe goalkeeper work suit sand-specific coaching.'),
 'Beach rugby league':('Catch, pass and support','Modified touch or tag formats, lateral movement and club-led skill sessions can complement league training.'),
 'Beach 5s rugby':('Fast support lines','Short-sided passing, movement and transition drills can suit a tournament day.'),
 'AirBadminton':('Serve and place','Wind-aware flight, movement and doubles coordination bring another net sport to the programme.'),
 'Beach tennis':('Rally and react','Footwork, serve, volley and inclusive social rotations can use adaptable net infrastructure.'),
 'Pickleball':('Paddle control and soft volleys',"Practise paddle control, soft volleys, controlled drives and calling the ball in doubles. Local pickleball players and coaches could help refine the sand drills after the first sessions."),
 'Ultimate and flying disc':('Throw and move','Passing, catching, spacing and self-officiation support mixed team play.'),
 'Beach handball':('Pass, leap and defend','Sand movement, receiving and team shape can be taught before exhibitions.'),
 'Netball crossover':('Pass and pivot','Existing netball clubs can decide how to adapt footwork, spacing, shooting and mixed social formats to sand.'),
 'AFL crossover':('Mark and move','Club-led marking, kicking and conditioning drills can add a sand training option without relocating the home game.'),
 'Fitness and movement':('Strength and mobility','Appropriate warm-ups, running technique, recovery and inclusive conditioning make the surface useful year-round.'),
 'Island-made formats':('Invent the next game','Roundnet and new short formats can be tested with clear rules, access and equipment.')}
for _,title,summary in sports:
    slug=sport_slug(title)
    skill,detail=sport_skills[title]
    put(f'sport-{slug}.html',title,summary,
        hero('SAND SPORTS FIELD GUIDE',title,summary,'flag-football-concept.webp' if title=='Flag football' else 'hero-sports.webp')+
        sport_info(title,slug)+
        section('SKILLS DESK',skill,detail,'<div class="link-row"><a class="button outline" href="/member-training.html">Introduction sessions</a><a class="button outline" href="/member-sports.html">Mixed and social formats</a><a class="button outline" href="/committee-sport.html">Club and visiting pathways</a></div>')+
        section('HAVE YOUR SAY','Should the club offer '+title+'?','Rank '+title+' against the other sports and tell us how you would like to play.',survey_card(', including '+title))+
        section('FACILITY FIT','Match the game to the ground','Court or field dimensions, run-off, surface, lighting, storage and access require a sport-specific check. The editable planner is a starting envelope, not a rulebook.',f'<div class="link-row"><a class="button coral" href="/space-planner.html">Test the space</a><a class="button outline" href="/join.html">Nominate for this sport</a><a class="button outline" href="/sports.html">All sports</a></div>','sunny'))
constitution_form='''<form id="constitution-form" class="interest-form"><div class="form-grid">
<label>Proposed name<input name="name" value="Sandy Sports Club Inc." required></label><label>Financial year end<input name="year" value="30 June" required></label>
<label>Membership classes<textarea name="classes" rows="4">Island resident adult; non-resident adult; junior with guardian consent; supporter; film club participant</textarea></label>
<label>Committee roles<textarea name="roles" rows="4">President; Vice President; Secretary; Treasurer; sport programme lead; film club lead; facilities lead; Webmaster</textarea></label>
<label>Leadership composition to propose<select name="balance"><option value="women-led">Women-led committee: women hold a majority of elected positions</option><option value="equity">At least half women and/or gender diverse people</option><option value="balanced">Balanced leadership target with active recruitment</option></select></label>
<label>Voting approach<select name="voting"><option value="review">Review PLFC v1.2 island / non-resident weighting</option><option value="one">One eligible adult member, one vote</option><option value="classes">Other class-based voting for review</option></select></label>
<label>Committee quorum<input name="quorum" value="To be agreed by founding members"></label>
<label>Major expenditure review threshold (AUD)<input name="threshold" type="number" min="0" value="5000"></label>
<label>Film club structure<select name="film"><option>Working group within the club</option><option>Delegated subcommittee</option><option>Separate associated entity, subject to agreement</option></select></label>
<label class="wide">Objects and purpose<textarea name="objects" rows="7">Promote mixed beach volleyball and adaptable sand sports across Minjerribah; collaborate with existing island clubs; develop youth and adult training, health and wellbeing; host sports, markets, cinema, festivals and cultural events; support a film and media club; steward facilities across Dunwich (Goompi), Amity Point (Pulan) and Point Lookout (Mulumba); pursue grants, donations, sponsorship and lawful investment for these objects.</textarea></label>
<label class="wide">AI-first operations and member safeguards<textarea name="ai" rows="4">The association may use appropriate AI assistants and digital platforms to assist sport, administration, grants, events and media, subject to member guidance, privacy, human decision authority and regular committee review.</textarea></label>
<label class="wide">Facilities and screen assets<textarea name="assets" rows="4">The association may develop and steward courts, fields, demountable clubhouses, amenities, lighting, modular LED screens, broadcasting equipment and related assets, subject to tenure, approval, safety, finance and member decisions.</textarea></label>
<label class="wide">Film, cultural and media rights<textarea name="culture" rows="4">The film club may develop its programme under approved delegation. Screening, broadcast, copyright, participant consent and First Nations cultural permissions require specific agreements.</textarea></label>
<label class="wide">Other changes or questions<textarea name="additional" rows="4" placeholder="Subcommittees, member admission, conflicts, proxy voting, grievance process, surplus assets..."></textarea></label></div>
<button class="button coral" type="submit">Build draft</button><button class="button outline" id="download-constitution" type="button">Download draft</button><button class="button outline" id="print-constitution" type="button">Print</button><p id="constitution-status" role="status"></p></form><div id="constitution-preview" class="workspace-panel" hidden><h3>Working draft</h3><pre id="constitution-text" class="draft-output"></pre></div>'''
put('constitution.html','Constitution builder','An AI-first Sandy Sports constitution drafting tool using the PLFC v1.2 structure.',
    hero('FOUNDING RULES','Build the Sandy Sports constitution.','Use your PLFC v1.2 customisation of the Queensland model-rule structure as the working example. Keep its AI-first thinking and decide how the objects, membership, film club and facilities change for Sandy Sports.','hero-trust.webp')+
    section('THE WORKING BASE','The PLFC v1.2 pattern','The proponent says PLFC v1.2 passed the Queensland standard. It includes 48 numbered topics spanning objects, powers, membership, committee, meetings, finances and surplus assets, plus customised digital and AI provisions. This builder is a decision and drafting aid for a new entity; it does not copy fishing rules or assert that Sandy Sports has adopted them.','<div class="link-row"><a class="button outline" href="https://www.qld.gov.au/community/fair-trading/associations-charities-and-non-for-profits/incorporated-associations/running-an-incorporated-association/rules-for-associations">Current Queensland rules guide</a><a class="button outline" href="/committee-governance.html">Governance desk</a></div>','sunny')+
    section('SANDY SPORTS CHANGES','Clauses to revisit','The fishing objects and conservation provisions become sand sport, shared surfaces and cultural work. Membership classes and the PLFC island/non-resident voting design need a fresh founding decision. Add women-led committee design, film club delegation and creator rights, three-town facilities, screen ownership and hire, grants and private capital, youth safeguards, conflicts and AI-assisted administration. Review the PLFC document\'s duplicated rule 11 numbering during the rewrite.',cards([
      ('OBJECTS','Sport and place','Mixed volleyball leads; all codes, town sites and existing island clubs have a place.','','/sports.html'),
      ('MEMBERS','Rights and voting','Decide island, non-resident, youth, film and supporter classes before drafting a vote formula.','','/join.html'),
      ('POWERS','AI-first and assets','Keep AI assistance with human authority; specify screen, media and multi-town asset stewardship.','','/assets.html'),
      ('SUBCOMMITTEES','Film club and culture','Give creative leads a clear mandate while preserving specific rights and cultural permissions.','','/film-club.html')],'four'),'alt')+
    section('DRAFT BUILDER','Make a reviewable working text','Entries are stored in this browser only. Export a Markdown draft containing decisions, suggested clauses and the PLFC v1.2 topic checklist. Compare the final text against current Queensland requirements before founding members adopt it.',constitution_form)+
    section('ADOPTION PATH','Take it to the founding meeting','The Queensland Office of Fair Trading allows the full model rules with specified details or a complete set of own rules. Customising beyond the model-rule fields makes them own rules. Members must adopt the chosen rules for incorporation; this tool does not file anything.','<div class="link-row"><a class="button coral" href="/join.html">Nominate for committee</a><a class="button outline" href="/committee.html">Committee workspace</a></div>','sunny'),'constitution.js')
pages['committee.html']=pages['committee.html'].replace('</main>','<div data-overview-only>'+section('FOUNDING RULES','Constitution builder','Use the PLFC v1.2 AI-first structure to prepare Sandy Sports governance choices for founding review.','<div class="link-row"><a class="button coral" href="/constitution.html">Open the constitution builder</a></div>')+'</div></main>')

pages['committee-governance.html']=pages['committee-governance.html'].replace('</main>',section('WOMEN IN REAL DECISION ROLES','A women-led founding committee','The proposed starting design gives women a majority of elected committee roles, including sport, finance, facilities and creative decisions. Members of every gender can nominate. Build a respectful meeting culture, shared account access, clear grievances and fair recruitment if a seat becomes vacant. The constitution builder offers this and two other composition models for founding review.', '<figure class="feature-figure"><img src="/assets/women-led-setup.webp" alt="Concept image of women coordinating a beach sport setup with volunteers" loading="lazy"><figcaption>Illustrative scene from the Sandy club builder; no current club committee is depicted.</figcaption></figure><div class="link-row"><a class="button coral" href="/constitution.html">Draft the leadership rule</a><a class="button outline" href="/join.html">Nominate for the founding team</a></div>','sunny')+'</main>')
pages['constitution.html']=pages['constitution.html'].replace('</main>',section('THE GOVERNANCE INTENT','Safe, capable and inclusive leadership','Women-led decision making is a deliberate proposal, not a claim that officers have been elected. The builder defaults to women holding a majority of filled elected seats; it also offers a women and gender diverse equity target or a balanced recruitment policy. Every model keeps nominations open, shares practical work and requires a fair vacancy response. The founding group must review any binding composition rule against Queensland requirements.', '<div class="link-row"><a class="button outline" href="https://www.ausport.gov.au/clearinghouse/networks/gender-equity/implementation-faqs">Australian Sports Commission guidance</a><a class="button outline" href="https://www.qld.gov.au/community/fair-trading/associations-charities-and-non-for-profits/incorporated-associations/running-an-incorporated-association/rules-for-associations">Queensland rules guide</a></div>','sunny')+'</main>')
pages['index.html']=pages['index.html'].replace('</main>',section('THE FOUNDING PEOPLE','Women shape the club from the start','The Sandy club builder proposed trusted female leadership, mixed-gender sport and shared responsibility. Sandy Sports carries that through as a women-led committee proposal with meaningful roles across sport, facilities, finance, media and care. Members of every gender can help shape it.', '<figure class="feature-figure"><img src="/assets/hero-community-builder.webp" alt="Concept image of a mixed-age group planning a beach sport venue together" loading="lazy"><figcaption>Illustrative Sandy club builder scene; the club and venue are proposed.</figcaption></figure><div class="link-row"><a class="button coral" href="/committee-governance.html">See the leadership design</a></div>','alt')+'</main>')

import image_plan
for slug,html in pages.items():
    (root/slug).write_text(image_plan.apply(slug,html),encoding='utf-8')
print(f'Generated {len(pages)} proposal pages')
