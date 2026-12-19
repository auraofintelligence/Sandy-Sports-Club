// Public descriptions of pages and proposed jobs, never member records or permissions.
import {ACCESS_GROUPS as G,OFFICES} from './studio/sandy-access.js';

export const SECTIONS=[
 {id:'play',title:'Play & explore',description:'Games, island places, sessions, films and stories.',art:2},
 {id:'join',title:'Join, help & build',description:'Membership, helping hands, shared gear and the club we could build.',art:1},
 {id:'organise',title:'Organise & govern',description:'The people, jobs, decisions and tools behind the proposal.',art:8}
];
export const ROLE_LABELS={public:'Anyone',member:'Member',guardian:'Guardian',volunteer:'Volunteer',sportLead:'Sport coordinator',organiser:'Event / project lead',custodian:'Gear custodian',grantLead:'Grant / fundraiser lead',editor:'Editor / campaign lead',filmMember:'Film member / kit owner',cardHelper:'Authorised card helper',sponsor:'Sponsor',hirer:'Hirer',clubManager:'Club manager',eventsManager:'Events manager',dutyManager:'Duty manager',worker:'Rostered worker',...OFFICES};
const j=(who,task,roles)=>({who,task,roles});
const offices=task=>j('Officers',task,G.officers);
const records=task=>j('Members & publishing offices',task,G.memberRecords);
const money=task=>j('Treasurer / Webmaster',task,G.money);
const lead=(who,task,id='organiser')=>j(who,task,[id]);
const own=task=>j('Member',task,['member']);
const web=task=>j('Webmaster',task,['webmaster']);
const P=(key,title,description,image,jobs,access='Public guide',related=[])=>({key,url:key+'.html',title,description,image,jobs,access,related,roles:[...new Set(jobs.flatMap(j=>j.roles))]});

const sportRows=[
 ['mixed-beach-volleyball','Mixed beach volleyball','Pairs, mixed teams, rules and equipment.','balanced-01-adult-mixed-volleyball'],
 ['beach-tennis-and-net-games','Beach tennis','Rackets, a net and a good hit on the sand.','balanced-14-adult-beach-tennis'],
 ['pickleball','Pickleball','Paddles, court setup and that pickleball rhythm.','sport-pickleball'],
 ['airbadminton','AirBadminton','A shuttle, open air and room to move.','balanced-05-seniors-airbadminton'],
 ['roundnet','Roundnet','Quick rallies around a small round net.','sport-roundnet'],
 ['flag-football','Flag football','Fast plays, flags and no tackling.','sport-flag-football-island'],
 ['touch-football','Touch football','Pass, run and score with touch rules.','sport-touch-football'],
 ['beach-football','Beach football','Goals, sand and plenty of quick footwork.','balanced-07-teen-beach-football-training'],
 ['beach-rugby-league','Beach rugby league','The league guide for a game on sand.','balanced-11-junior-tag-rugby-league'],
 ['beach-5s-rugby','Beach 5s rugby','Five-a-side rugby, adapted for the beach.','balanced-12-adult-beach-5s-rugby'],
 ['afl-crossover','AFL crossover','How Australian football skills could cross onto sand.','balanced-17-junior-football-kicking-clinic'],
 ['beach-handball','Beach handball','Fast passing, goals and sandy landings.','balanced-09-teen-girls-beach-handball'],
 ['netball-crossover','Netball crossover','A sand adaptation with a netball twist.','balanced-16-mothers-daughters-netball'],
 ['ultimate-and-flying-disc','Ultimate frisbee / flying disc','Disc games, equipment, field setup and rules.','balanced-13-teen-beach-ultimate'],
 ['beach-cricket','Beach cricket','A bat, a ball and a beach version of cricket.','balanced-04-family-beach-cricket'],
 ['beach-bocce','Beach bocce','A social target game for a sandy patch.','sport-beach-bocce'],
 ['sand-trap-chip-a-thon','Sand-trap chip-a-thon','A golf-inspired chipping challenge on sand.','sport-sand-trap-chip-a-thon'],
 ['beach-flags-and-sprints','Beach flags and sprints','Short races, flags and quick reactions.','sport-beach-flags-and-sprints'],
 ['tug-of-war','Tug of war','Team pulling, rope setup and safe play.','sport-tug-of-war'],
 ['sumo-and-beach-wrestling','Sumo and beach wrestling','Explore the proposed wrestling and sumo formats.','sport-sumo-and-beach-wrestling'],
 ['island-made-formats','Your sport on sand','A place for local ideas and adapted games.','balanced-21-family-roundnet']
];
const sportPages=sportRows.map(([key,title,description,img])=>P('sport-'+key,title,description,'/assets/'+img+'.webp',[j('Players / coaches','Use the rules and equipment guide.',['public','member']),lead('Sport coordinator','Name the person who coordinates this code.','sportLead')],'Sport guide',['calendar','session-volunteer','sports']));
const play=[
 P('alt-home','Start exploring Sandy','The visual front door to sport, film and helping out.','/assets/card-prog-expo-straddie.webp',[j('Anyone','Choose a way to explore or take part.',['public']),web('Keep the public overview useful.')]),
 P('index','The Sandy vision','The full island proposal, with Mozzie up front.','/assets/hero-home.webp',[j('Anyone','Explore the proposal and have your say.',['public']),web('Maintain the public vision.')]),
 P('sports','All sand sports','Compare the games and tell us what you want to play.','/assets/card-msports-mixed.webp',[j('Players','Choose interests and complete the sports survey.',['public','member']),lead('Sport coordinator','Name a lead for each proposed programme.','sportLead')]),
 ...sportPages,
 P('places','Three towns & site ideas','Explore possible club sites at Point Lookout, Amity Point and Dunwich.','/assets/real-three-towns.webp',[offices('Compare possible sites and access.'),lead('Project lead','Coordinate the chosen site proposal.')]),
 P('programme','Events & programme','Sport, markets, film nights and festivals across the island.','/assets/hero-markets.webp',[offices('Plan the activity, run sheet and helping roles.'),records('Release agreed events to the calendar.')]),
 P('calendar','What’s on','Find released dates and add them to your calendar.','/assets/card-mem-calendar.webp',[own('RSVP and manage your own dates.'),records('Publish released events.')]),
 P('sessions','Sandy Sports Sessions','Morning, midday and afternoon beach pop-ups.','/assets/hero-sports.webp',[web('Coordinate session posting during formation.'),j('Members / volunteers','RSVP to play or sign up for practical jobs.',['member','volunteer'])],'Listing opens when enabled'),
 P('film-club','Film & media club','Screenings, making films, broadcasting and island stories.','/assets/led-cinema-film-club.webp',[j('Film members','Watch, make, learn and crew.',['filmMember','member']),offices('Agree the film group’s mandate and reporting.')]),
 P('led-panels','LED screens by the sea','Try different pixel pitches and learn about salt air, rain and wind.','/assets/modular-led-concept.webp',[j('Anyone','Compare screen layouts and check your understanding.',['public']),j('Film members','Review supplier evidence for coastal use.',['filmMember'])],'Learning guide',['film-club','donate','assets']),
 P('news','Island news & live','Stories, broadcasts and replays from community events.','/assets/hero-film.webp',[j('Film members','Submit a story with the relevant permissions.',['filmMember']),records('Review and publish cleared stories.')]),
 P('image-gallery','Concept image gallery','Browse the imagery used to explore Sandy’s possibilities.','/assets/flag-football-concept.webp',[j('Anyone','Explore the concept imagery.',['public']),web('Curate and label the published images.')])
];
const join=[
 P('member-join','Join free','Create your own founding member account.','/assets/card-join-founding.webp',[j('Visitor','Register as yourself.',['public']),records('Welcome members and support onboarding.')],'Free founding membership'),
 P('member-home','My membership','Profiles, connections, family, interests and your choices.','/assets/card-index-members.webp',[own('Manage your own activity and profile.'),j('Guardian','Manage your linked children and their sharing choices.',['guardian'])],'Member sign-in'),
 P('member-card','My Sandy card & C-hours','Cards, recognition and voluntary contributions.','/assets/card-ch-teams.webp',[j('Member / guardian','Manage your own or your child’s card.',['member','guardian']),j('Authorised offices / card helper','Record recognition and independently confirm contributions.',[...G.memberRecords,'cardHelper'])],'Member sign-in'),
 P('member-sports','My sports & teams','Help shape the programme and find ways to play.','/assets/hero-member-sports.webp',[own('Choose interests and availability.'),lead('Sport coordinator','Coordinate each programme or code.','sportLead')],'Guide + member actions'),
 P('member-training','Skills & learning','Playing, coaching, scoring, filming and useful skills.','/assets/hero-member-training-equal.webp',[own('Choose learning and helping interests.'),lead('Session lead','Name who organises each learning session.')],'Guide + member actions'),
 P('member-calendar','Calendar & availability','One programme across the island.','/assets/real-main-beach-point-lookout.webp',[own('Set availability and reply to invitations.'),lead('Organiser','Coordinate the shared programme.')],'Guide + member actions'),
 P('member-equipment','Shared equipment','Borrowing, lending and returning gear.','/assets/hero-member-equipment.webp',[own('Request gear and look after agreed returns.'),lead('Gear custodian','Record who looks after each club item.','custodian')],'Guide + member actions'),
 P('member-film','Film club membership','Choose a lane, offer kit and help make island stories.','/assets/hero-member-film.webp',[j('Film member / kit owner','Watch, make, crew, learn and choose how to share kit.',['filmMember','member']),j('Kit owner','Approve your own loans and record returns.',['filmMember'])],'Guide + member actions'),
 P('member-crew','Event & media crew','A practical place for sport, film, markets and festival helpers.','/assets/card-mcrew-broadcast.webp',[j('Member / volunteer','Offer a defined crew job.',['member','volunteer']),lead('Event lead','Allocate people, duties and times.')],'Guide + member actions'),
 P('session-volunteer','Volunteer at a session','Offer a hand with setup, music, stalls or welcoming.','/assets/card-mcrew-court.webp',[j('Volunteer','Offer availability or help with a session.',['volunteer','member']),web('Coordinate posted sessions during formation.')],'Member actions'),
 P('join','Get involved & nominate','Offer help, join a working group or stand for a role.','/assets/hero-youth-elders.webp',[j('Prospective member','Join, offer help or nominate.',['public','member','volunteer']),web('Coordinate formation and the future committee handover.')]),
 P('interest','Express interest','Register interest or follow the free membership pathway.','/assets/card-join-clubs.webp',[j('Visitor','Register your interest or join.',['public']),records('Welcome people and follow up.')]),
 P('clubhouse','Online clubhouse proposal','See how member areas and organiser workspaces fit together.','/assets/hero-clubhouse-straddie.webp',[j('Anyone','Understand the connected club areas.',['public']),web('Maintain the online structure.')]),
 P('facilities','Future facilities','Courts, clubrooms, screens and shared infrastructure.','/assets/card-index-clubhouses.webp',[offices('Develop facility and equipment proposals.'),lead('Project lead','Coordinate each agreed proposal.')]),
 P('club-builder','Club builder','Design sand courts and an outdoor cinema on an island site with Mozzie.','/assets/navigation/club-design.png',[lead('Designer','Map a site and test an idea.'),lead('Organiser','Compare the two sessions.')]),
 P('space-planner','Space planner','Compare court footprints and layouts across possible sites.','/assets/navigation/space-planner.svg',[lead('Organiser / designer','Compare layouts, access and footprints.'),lead('Project lead','Coordinate the site proposal.')]),
 P('assets','Equipment wish list','What could stay in town, travel or be shared.','/assets/hero-assets-straddie.webp',[offices('Plan shared equipment and loans.'),lead('Gear custodian','Record who looks after each item.','custodian')]),
 P('venue-hire','Future venue hire','Plans for gatherings, celebrations and events.','/assets/venue-home-hero.webp',[j('Hirer / events manager','Enquire, prepare a quote and coordinate a booking.',['hirer','eventsManager']),money('Keep the agreed finance records.')],'Proposed service'),
 P('grants','Grants & funding','Check grant eligibility, plan a budget and see how the club would account for funding and gifts.','/assets/card-grant-federal.webp',[offices('Develop and track funding opportunities.'),lead('Grant lead','Track dates, evidence and reporting.','grantLead')]),
 P('store','Club store','Shop for merchandise and stickers, explore fundraising or make a demo donation.','/assets/store-gifts/club-keyrings.webp',[j('Member / visitor','Browse and request an order.',['member','public']),money('Manage products, stock and prices.')],'Demo store'),
 P('sponsors','Sponsors & supporters','Ways local businesses and people could help Sandy.','/assets/card-cfund-investment-equal.webp',[j('Sponsor','Provide agreed material and support.',['sponsor']),records('Approve public acknowledgements.')]),
 P('sponsor','Partner page','A private link for an individual sponsor partnership.','/assets/card-cfund-evidence.webp',[j('Sponsor','Manage your own partnership material.',['sponsor']),records('Manage terms, benefits and approvals.')],'Private sponsor link'),
 P('donate','Outdoor cinema donations','The proposal for a mobile modular island cinema.','/assets/led-cinema-screen-campaign.webp',[j('Supporter','Explore the proposal and ways to help.',['public','member']),lead('Fundraiser lead','Record who owns the campaign.','grantLead')])
];
const organise=[
 P('site-map','Site map','Find every page, the jobs behind it and the people involved.','/assets/card-index-webmaster.webp',[j('Anyone','Explore pages and proposed responsibilities.',['public']),web('Keep the map aligned with the site.')]),
 P('club-admin','Club administration','The working dashboard linking organiser desks and records.','/assets/card-index-committee.webp',[offices('Use the desks your office can open.'),lead('Allocated job owner','Carry out the recorded action.')],'Authorised workspace'),
 P('how-it-works','How the club works','Roles, processes, handoffs and access responsibilities.','/assets/hero-trust.webp',[j('Anyone','See how the work fits together.',['public']),web('Keep the published processes aligned to the rules.')]),
 P('club-login','Sign in','The entry for member and authorised officer accounts.','/assets/hero-webmaster.webp',[j('Member / officer','Sign in as yourself.',['member',...G.officers]),web('Manage officer invitations and accounts.')]),
 P('committee-sport','Sport operations','Plan each code’s gear, sessions and partnerships.','/assets/hero-committee-sport.webp',[offices('Plan code, equipment and partner needs.'),lead('Sport coordinator','Name a lead for each programme.','sportLead')],'Guide + officer workspace'),
 P('session-builder','Session builder','Check conditions, coordinate helpers and post sessions.','/assets/card-cevents-run-sheets.webp',[web('Check conditions, post sessions and prepare outreach.'),j('Volunteers','Supply availability and offers.',['volunteer','member'])],'Webmaster sign-in'),
 P('committee-events','Events desk','Coordinate the sport, film, markets and festival programme.','/assets/hero-committee-events-straddie.webp',[offices('Prepare events and run sheets.'),records('Release agreed events; name an event lead.')],'Guide + officer workspace'),
 P('committee-film','Film governance','The film group’s programme and creative permissions.','/assets/hero-committee-film.webp',[j('Film group','Coordinate programme and creative permissions.',['filmMember']),offices('Agree mandate, reporting and budgets.')],'Guide + officer workspace'),
 P('committee-assets','Facilities & assets desk','Sites, shared gear, loans, maintenance and transport.','/assets/hero-committee-assets-equal.webp',[offices('Plan sites, equipment and loans.'),lead('Custodian / project lead','Take responsibility for the recorded follow-up.','custodian')],'Guide + officer workspace'),
 P('committee-funding','Funding desk','Track applications, fundraising and reporting needs.','/assets/card-com-grants.webp',[offices('Track grants, fundraising and sponsors.'),lead('Grant lead','Coordinate the application and later report.','grantLead')],'Guide + officer workspace'),
 P('committee-sponsors','Sponsorship desk','Follow up support and agreed sponsor commitments.','/assets/card-cfund-investment.webp',[offices('Record sponsor conversations.'),records('Manage benefits and public approval.')],'Officer workspace'),
 P('design-vote-results','Design votes','Private merchandise design preferences and CSV export.','/assets/design-votes/love-film.webp',[web('Review design preferences.'),web('Export anonymous and account-linked answers.')],'Webmaster only'),
 P('store-admin','Store administration','Products, prices, stock, codes, orders and reports.','/assets/store-demo/enamel-pin-set.webp',[money('Manage products, prices, stock and codes.'),records('View orders and reports.')],'Officer workspace'),
 P('committee-governance','Governance & meetings','Rules, minutes, responsibilities and follow-through.','/assets/governance-committee-meeting.webp',[j('Secretary / Assistant Secretary','Prepare meeting records and the archive.',['secretary','assistant_secretary']),offices('Agree decisions and carry out allocated jobs.')],'Guide + officer workspace'),
 P('constitution','Constitution builder','Develop Sandy’s draft rules and club structure.','/assets/hero-constitution-committee.webp',[j('Founding members / committee','Settle the proposed rules.',['member',...G.officers]),web('Maintain the drafting tool.')],'Draft constitution'),
 P('committee-members','Membership & welfare','Member choices, families, privacy and participation checks.','/assets/hero-committee-members.webp',[records('Welcome people and maintain member records.'),j('Guardian','Control your linked child’s content and sharing.',['guardian'])],'Guide + officer workspace'),
 P('webmaster-members','Members & onboarding','The organiser view of joining and welcoming people.','/assets/card-com-webmaster.webp',[records('Manage joining and onboarding.'),own('Manage your details and sharing choices.')],'Officer workspace'),
 P('verify-members','Who to verify','Record an in-person ID check without keeping ID numbers.','/assets/card-cgov-officers.webp',[offices('Sight ID in person when authorised.'),own('Present your own ID for sighting.')],'Officer workspace'),
 P('committee-requests','Wishes from members','Review the ideas, gear and opportunities members request.','/assets/card-ch-meeting.webp',[own('Describe your wish or offer.'),offices('Review and allocate a response.')],'Officer workspace'),
 P('committee-publishing','Publishing & communication','Keep information accurate and manage agreed publication.','/assets/hero-committee-publishing.webp',[records('Approve publication to the chosen audience.'),lead('Editor / campaign lead','Coordinate the content and review.','editor')],'Guide + officer workspace'),
 P('social-studio','Social Studio','Plan topics, calendars, audiences and delivery networks.','/assets/card-cpub-review.webp',[offices('Prepare plans, briefs and review.'),lead('Editor / campaign lead','Coordinate delivery.','editor')],'Authorised workspace'),
 P('sources','Sources & credits','Research, official references, image credits and guidance.','/assets/hero-sources.webp',[lead('Organiser','Check research and official guidance.'),web('Maintain the sources and credits.')])
];
const pageArt={sports:2,'member-card':5,'session-volunteer':1,'how-it-works':8};
export const areaFor=key=>key.startsWith('sport-')||['sports','member-sports','member-training','committee-sport'].includes(key)?'play':(['calendar','programme','sessions','member-calendar','committee-events','session-builder'].includes(key)?'events':(['film-club','led-panels','news','member-film','committee-film'].includes(key)?'film':(['member-join','member-home','member-card','interest','committee-members','webmaster-members','verify-members'].includes(key)?'membership':(['join','session-volunteer','member-crew','committee-requests'].includes(key)?'help':(['places','facilities','club-builder','space-planner','assets','member-equipment','venue-hire','committee-assets'].includes(key)?'build':(['grants','store','sponsors','sponsor','donate','committee-funding','committee-sponsors','store-admin','design-vote-results'].includes(key)?'fund':'run'))))));
export const SITE_PAGES=Object.freeze([['play',play],['join',join],['organise',organise]].flatMap(([section,rows])=>rows.map(p=>({...p,section,area:areaFor(p.key),...(Object.hasOwn(pageArt,p.key)?{art:pageArt[p.key]}:{})}))));
export const ALIASES={'flag-football.html':'sport-flag-football.html','members.html':'member-home.html','committee.html':'club-admin.html','webmaster.html':'club-admin.html','social-planner.html':'social-studio.html','social-studio-preview.html':'social-studio.html','cheat-sheet-webmaster.html':'club-admin.html','cheat-sheet-secretary.html':'club-admin.html','cheat-sheet-treasurer.html':'club-admin.html','cheat-sheet-president.html':'club-admin.html'};
// Public descriptions are distinct from permission to open an operational page.
export const gatedPages=new Set(['sessions','member-home','member-card','sponsor','club-admin','session-builder','committee-sponsors','design-vote-results','store-admin','webmaster-members','verify-members','committee-requests','social-studio']);
export const siteTools=new Set(['alt-home','site-map','club-login']);
export const mapGroup=p=>siteTools.has(p.key)?'tools':p.key==='sponsor'?'invitation':
 ['member-home','member-card'].includes(p.key)?'account':gatedPages.has(p.key)&&p.key!=='sessions'?'office':p.area;
export const pageFor=url=>SITE_PAGES.find(p=>p.url===(ALIASES[url]||url));
export const ROLE_CARDS=[
 ['president','Office',['Prepare the President’s annual report.','Work with authorised offices on member records, safeguards and staffing.'],'The broader role brief is for the founding rules to settle.'],
 ['vice_president','Deputy office',['Deputise for the President.','Use the same system access for agreed office jobs.'],'Shared access does not assign every job to both people.'],
 ['secretary','Office',['Prepare notices, agenda and AGM administration.','Record meetings, maintain the archive and allocate follow-up jobs.'],'Draft rule 4B names the Secretary and Assistant Secretary for recording.'],
 ['assistant_secretary','Deputy office',['Deputise for the Secretary.','Record and archive meetings and carry out agreed office jobs.'],'Holds the Secretary’s system access.'],
 ['treasurer','Office',['Prepare financial statements for review.','Maintain finance, products, prices and stock; support staffing decisions.'],'Money edits are held by the Treasurer and Webmaster.'],
 ['committee','Office',['Plan events, gear, grants, fundraising and media.','Take allocated actions and participate in collective decisions.'],'Each shared job still needs a named person.'],
 ['webmaster','Technical / formation',['Maintain the site, officer accounts and invitations.','Apply the agreed access schedule; coordinate formation sessions and outreach.'],'Technical access is separate from ownership of every club job.'],
 ['member','Own account',['Manage your own profile, interests, connections and card.','RSVP, offer help and propose contributions.'],'Your sharing choices belong to you.'],
 ['guardian','Linked children',['Manage your linked child profiles and cards.','Choose each child’s participation, content and sharing permissions.'],'Each child’s choices are separate from the adult’s.'],
 ['volunteer','Activity role',['Offer availability and sign up for a practical job.','Submit completed voluntary time for C-hour recognition.'],'An activity still needs a named organiser.'],
 ['cardHelper','Temporary delegation',['Look up permitted card details and record recognition.','Independently confirm another person’s voluntary contribution.'],'Webmaster grants access. Never confirm your own or your child’s entry.'],
 ['filmMember','Activity + own gear',['Watch, make, learn, crew and submit island stories.','Choose how to share your kit; approve loans and record returns.'],'Publication approval is a separate officer action.'],
 ['clubManager','Future appointment',['Coordinate rosters, bookings, credentials and approved hours.','Export approved hours through the agreed payroll route.'],'Only when appointed; staffing records require authority.'],
 ['eventsManager','Future appointment',['Coordinate functions, quotes, bookings and event shifts.','Review hours, credentials and daily records.'],'Payroll export remains with the Club manager.'],
 ['dutyManager','Assigned on the day',['Complete opening and closing checks.','Keep the duty log, record problems and hand over.'],'Duty controls apply when assigned and authorised.'],
 ['worker','Staff / appointed work',['See your own shifts and offer for open shifts.','Record your completed shift hours.'],'Paid work and voluntary C-hours use separate records.']
].map(([id,type,jobs,note])=>({id,title:ROLE_LABELS[id],type,jobs,note}));
export const DOORS=[
 {key:'play',art:3,title:'Play & learn',description:'Sports, rules, coaching and skills.',url:'sports.html',image:'/assets/card-msports-mixed.webp',icon:'play'},
 {key:'events',art:0,title:'Pop-ups & events',description:'Sessions, dates, markets and festivals.',url:'calendar.html',image:'/assets/hero-sports.webp',icon:'calendar'},
 {key:'film',art:4,title:'Film Club',description:'Screenings, making films, crew and island stories.',url:'film-club.html',image:'/assets/led-cinema-film-club.webp',icon:'play'},
 {key:'membership',title:'Membership',description:'Join, manage your profile, family and Sandy card.',url:'member-join.html',image:'/assets/card-mem-teams.webp',icon:'member'},
 {key:'help',art:6,title:'Volunteer',description:'Help at a session, share a skill or join a crew.',url:'session-volunteer.html',image:'/assets/card-mcrew-court.webp',icon:'help'},
 {key:'build',title:'Clubhouse & gear',description:'Facilities, island sites, shared equipment and future hire.',url:'facilities.html',image:'/assets/store-demo/container-clubhouse-40ft-members.webp',icon:'build'},
 {key:'fund',title:'Store & fundraising',description:'Merchandise, donations, grants and sponsors.',url:'store.html',image:'/assets/store-demo/founding-tee.webp',icon:'build'},
 {key:'run',title:'How we run it',description:'Roles, jobs, decisions and the working club tools.',url:'how-it-works.html',image:'/assets/card-cgov-agendas.webp',icon:'run'}
];

// The query string chooses a reading order only. Access comes from /api/site-map.
const publicOrder=[
 'alt-home','index','sports','member-sports','member-training','committee-sport',
 'programme','calendar','sessions','member-calendar','committee-events',
 'film-club','news','led-panels','member-film','committee-film',
 'interest','member-join','committee-members','join','session-volunteer','member-crew',
 'places','facilities','club-builder','space-planner','assets','member-equipment','venue-hire','committee-assets',
 'store','donate','grants','sponsors','committee-funding',
 'how-it-works','clubhouse','constitution','committee-governance','committee-publishing','image-gallery','sources','site-map'
];
const sportOrder=['sports',...SITE_PAGES.filter(p=>p.key.startsWith('sport-')).map(p=>p.key)];
const memberOrder=['member-home','member-card','member-sports','member-training','member-calendar','sessions',
 'session-volunteer','member-crew','member-film','member-equipment','site-map'];
const officeOrder=['club-admin','committee-governance','committee-members','webmaster-members','verify-members',
 'member-card','committee-requests','committee-sport','committee-events','session-builder','sessions',
 'committee-film','committee-assets','committee-funding','committee-sponsors','store-admin',
 'design-vote-results','committee-publishing','social-studio','site-map'];
const byKey=new Map(SITE_PAGES.map(p=>[p.key,p]));
export function guideLoops(access={}){
 const demo=access.mode==='walkthrough';
 const signedIn=demo||access.mode==='club';
 const allowed=new Set(Array.isArray(access.pages)?access.pages:[]);
 const canOpen=key=>!gatedPages.has(key)||(allowed.has(key)&&(signedIn||key==='sessions'));
 const loop=(key,title,order)=>({key,title,pages:order.filter(canOpen).map(id=>byKey.get(id))});
 const loops=[loop('club','Club guide',publicOrder),loop('sports','Sports',sportOrder)];
 if(demo){
  // Follow the permission-filtered desk links from the fictional environment.
  const tour=loop('demo','Read-only walkthrough',['club-admin','member-home']);
  if(allowed.has('club-admin')){
   for(const key of ['member-packs','sport-programme','events','volunteers','venues','equipment','stock','grants','meetings','ready-setco']){
    const desk=access.desks?.find(d=>d.href==='/club-admin.html#committee/'+key);
    if(desk)tour.pages.push({key:'desk-'+key,title:desk.label,url:desk.href.slice(1)});
   }
  }
  if(tour.pages.length){
   tour.pages.push(byKey.get('site-map'));
   loops.unshift(tour);
  }
  return loops;
 }
 if(signedIn&&allowed.has('member-home')){
  loops.push(loop('member','My membership',memberOrder));
 }
 if(signedIn&&allowed.has('club-admin')){
  const office=loop('office','Club administration',officeOrder);
  for(const sheet of access.sheets||[]){
    if(!/^\/cheat-sheet-[a-z-]+\.html$/.test(sheet.href))continue;
    office.pages.splice(-1,0,{key:'sheet-'+sheet.key,url:sheet.href.slice(1),title:sheet.title});
  }
  loops.push(office);
 }
 return loops;
}
export function guideNeighbours(loops,url,choice){
 const candidates=loops.filter(loop=>loop.pages.some(p=>p.url===url));
 const active=candidates.find(loop=>loop.key===choice)||candidates[0];
 if(!active)return null;
 const {pages}=active,index=pages.findIndex(p=>p.url===url);
 return {active,previous:pages[(index+pages.length-1)%pages.length],next:pages[(index+1)%pages.length],position:index+1};
}
