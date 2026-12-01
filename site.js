const slug = (location.pathname.split('/').pop() || 'index.html');
const here = slug.includes('.') ? slug : slug + '.html';
const pages = [
  ['index.html','Vision'],['sport-mixed-beach-volleyball.html','Beach volleyball'],['sports.html','All sand sports'],
  ['places.html','Three towns'],['programme.html','Events'],['film-club.html','Film club'],['news.html','Island news and live'],
  ['facilities.html','Facilities & assets'],['venue-hire.html','Hire the club'],['space-planner.html','Space planner'],
  ['grants.html','Grants & investment'],['store.html','Store'],['sponsors.html','Sponsors'],['donate.html','Donate & screen'],['join.html','Join / nominate'],
  ['clubhouse.html','Clubhouse'],['member-home.html','My membership'],['club-admin.html','My Clubhouse'],
  ['webmaster-members.html','Members & onboarding'],['constitution.html','Constitution'],['sources.html','Sources']
];
// The full page directory stays in the footer; the top navigation remains compact.
const primaryPages = [
  ['index.html','Vision'],['sports.html','Sports'],['places.html','Three towns'],
  ['facilities.html','Facilities'],['venue-hire.html','Hire the club'],['programme.html','Events'],['film-club.html','Film Club'],['news.html','News & live'],
  ['calendar.html','What’s on'],['grants.html','Funding'],['store.html','Store'],['image-gallery.html','Gallery'],['clubhouse.html','Club proposal'],['club-admin.html','My Clubhouse'],['club-login.html','Sign in']
];
// Sports menu: every sport page, with a direct link to its rules and equipment.
const sportMenu=[
  ['sport-mixed-beach-volleyball.html','Mixed beach volleyball'],
  ['sport-beach-tennis-and-net-games.html','Beach tennis'],
  ['sport-pickleball.html','Pickleball'],
  ['sport-airbadminton.html','AirBadminton'],
  ['sport-roundnet.html','Roundnet'],
  ['sport-flag-football.html','Flag football'],
  ['sport-touch-football.html','Touch football'],
  ['sport-beach-football.html','Beach football'],
  ['sport-beach-rugby-league.html','Beach rugby league'],
  ['sport-beach-5s-rugby.html','Beach 5s rugby'],
  ['sport-afl-crossover.html','AFL crossover'],
  ['sport-beach-handball.html','Beach handball'],
  ['sport-netball-crossover.html','Netball crossover'],
  ['sport-ultimate-and-flying-disc.html','Ultimate frisbee / flying disc'],
  ['sport-beach-cricket.html','Beach cricket'],
  ['sport-beach-bocce.html','Beach bocce'],
  ['sport-sand-trap-chip-a-thon.html','Sand-trap chip-a-thon'],
  ['sport-beach-flags-and-sprints.html','Beach flags and sprints'],
  ['sport-tug-of-war.html','Tug of war'],
  ['sport-sumo-and-beach-wrestling.html','Sumo and beach wrestling'],
  ['sport-island-made-formats.html','Your sport on sand']
];
const sportsSub=`<div class="nav-sub" id="nav-sports" hidden><div class="nav-sub-head"><a href="/sports.html" ${here==='sports.html'?'aria-current="page"':''}>All sports</a><a href="/sports.html#survey">Sports survey</a></div><p class="nav-sub-title">Each sport: about, rules and equipment</p><ul class="nav-sport-list">${sportMenu.map(([url,label])=>`<li><a href="/${url}" ${here===url?'aria-current="page"':''}>${label}</a><a class="nav-rules" href="/${url}#how-its-played" aria-label="${label}: rules and equipment">Rules and equipment</a></li>`).join('')}</ul></div>`;
const mainSectionFor = page => {
  if(page==='index.html')return 'index.html';
  if(page==='sports.html'||page.startsWith('sport-'))return 'sports.html';
  if(page==='places.html')return 'places.html';
  if(page==='image-gallery.html')return 'image-gallery.html';
  if(['facilities.html','space-planner.html','assets.html'].includes(page))return 'facilities.html';
  if(page==='film-club.html')return 'film-club.html';
  if(page==='news.html')return 'news.html';
  if(page==='programme.html')return 'programme.html';
  if(['grants.html','donate.html'].includes(page))return 'grants.html';
  if(page==='join.html')return 'join.html';
  if(['club-admin.html','club-login.html','member-home.html','social-studio.html'].includes(page))return 'club-admin.html';
  return 'clubhouse.html';
};
const navLink=(url,label)=>`<a href="/${url}" ${here===url?'aria-current="page"':mainSectionFor(here)===url?'data-section-active="true"':''}>${label}</a>`;
const nav = primaryPages.map(([url,label])=>url==='sports.html'?`<div class="nav-group">${navLink(url,label)}<button type="button" class="nav-sub-toggle" aria-expanded="false" aria-controls="nav-sports" aria-label="Show the sports menu"></button>${sportsSub}</div>`:navLink(url,label)).join('');
document.querySelector('[data-site-header]')?.insertAdjacentHTML('afterbegin',`<a class="skip" href="#main">Skip to content</a><div class="proposal-strip"><strong>CLUB PROPOSAL</strong><span>We're just getting started. Venues and events here are ideas until we say they're on.</span></div><header class="site-header"><a class="brand" href="/index.html"><img class="brand-mark" src="/assets/sandy-original-logo.png" alt=""><span>SANDY SPORTS<small>MINJERRIBAH · STRADDIE</small></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main navigation">${nav}</nav><a class="header-signin" id="club-header-account" href="/club-login.html" ${here==='club-login.html'?'aria-current="page"':''}>Sign in</a><a class="header-cta" href="/member-join.html" ${here==='member-join.html'?'aria-current="page"':''}>Join free</a></header>`);
// Signed-in clubhouse entry: show the member or committee button when a real session exists.
// The server decides (HttpOnly session cookie). To stop the header flicking from "Sign in" to
// "My Membership" on every page, this tab remembers which button it last showed (just the word
// member or officer, never anything else) and draws it straight away; the server check then
// confirms it or puts "Sign in" back.
const HINT='sandy-header-account';
function headerAccount(kind){
 const entry=document.getElementById('club-header-account');if(!entry)return null;
 const cta=document.querySelector('.header-cta');
 if(!kind){cta?.removeAttribute('hidden');if(entry.dataset.signedIn){entry.href='/club-login.html';entry.textContent='Sign in';entry.removeAttribute('aria-label');delete entry.dataset.signedIn}return null}
 cta?.setAttribute('hidden','');entry.dataset.signedIn=kind;
 if(kind==='member'){entry.href='/member-home.html';entry.textContent='My Membership'}else{entry.href='/club-admin.html';entry.textContent='My Clubhouse'}
 return entry;
}
try{const k=sessionStorage.getItem(HINT);if(k==='member'||k==='officer')headerAccount(k)}catch{}
fetch('/api/session',{credentials:'same-origin',cache:'no-store'})
 .then(response=>response.ok?response.json():null)
 .then(session=>{
  const kind=session?.authenticated?(session.identity?.role==='member'?'member':'officer'):null;
  try{kind?sessionStorage.setItem(HINT,kind):sessionStorage.removeItem(HINT)}catch{}
  const entry=headerAccount(kind);
  if(!entry)return;
  if(kind==='member'){
   // A count of new notices on the header button, so members see there is something waiting.
   fetch('/api/member/announcements?unread=1',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{
    if(!d?.unread)return;const b=document.createElement('span');b.className='hdr-badge';b.textContent=d.unread>9?'9+':String(d.unread);b.setAttribute('aria-label',d.unread+' new');
    b.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-width:1.4em;height:1.4em;margin-left:.35em;padding:0 .35em;border-radius:999px;background:#c62828;color:#fff;font-size:.75em;font-weight:900';
    entry.append(b);entry.setAttribute('aria-label','Open My Membership, '+d.unread+' new');
   }).catch(()=>{});
  }
  entry.setAttribute('aria-label','Open your signed-in clubhouse workspace');
  if(here==='club-admin.html')entry.setAttribute('aria-current','page');
  else entry.removeAttribute('aria-current');
 })
 .catch(()=>{});
// Shared navigation is assembled once for every page.
const footerSections = [
  ['Explore',[['sports.html','Sports catalogue'],['sports.html#survey','Sports survey'],['places.html','Three towns'],['facilities.html','Facilities & sites'],['venue-hire.html','Hire the club'],['space-planner.html','Space planner'],['calendar.html','What’s on'],['programme.html','Events & programme'],['film-club.html','Film club'],['image-gallery.html','Image gallery']]],
  ['Build & back',[['member-join.html','Join free'],['join.html','Get involved'],['interest.html','Express interest'],['grants.html','Grants & funding'],['sponsors.html','Sponsors'],['assets.html','Equipment wish list'],['donate.html','Donate & screen'],['constitution.html','Draft constitution']]],
  ['Clubhouse & tools',[['clubhouse.html','Club proposal (illustrated)'],['how-it-works.html','How the club would work'],['member-home.html','My membership'],['club-admin.html','My Clubhouse (working dashboard)'],['club-login.html','Secure sign-in'],['social-studio.html','Social Studio'],['sources.html','Sources and credits']]]
];
const footerNav = footerSections.map(([title,items])=>`<nav aria-label="${title}"><strong>${title}</strong>${items.map(([url,label])=>`<a href="/${url}" ${here===url?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`).join('');
document.querySelector('[data-site-footer]')?.insertAdjacentHTML('afterbegin',`<footer><div class="footer-top"><div><a class="brand" href="/index.html"><img class="brand-mark" src="/assets/sandy-original-logo.png" alt=""><span>SANDY SPORTS<small>CLUB PROPOSAL</small></span></a><p>A club idea for sand sport, film nights and good times right across Straddie. We're not incorporated and nothing's built yet, but we're working on it.</p><a class="footer-social" href="https://www.facebook.com/StraddieSandySports" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg><span>Follow us on Facebook</span></a></div>${footerNav}</div><div class="footer-bottom"><span>Still a proposal · Not an incorporated club yet, and no site is locked in.</span><span>Quandamooka Country · Minjerribah / North Stradbroke Island</span></div></footer><button class="guide-button" id="guide-button" aria-expanded="false" aria-controls="guide-panel"><img src="/assets/mozzie.webp" alt=""><span>Ask Mozzie</span></button><aside class="guide-panel" id="guide-panel" hidden><button class="guide-close" id="guide-close" aria-label="Close guide">×</button><img src="/assets/mozzie.webp" alt="Mozzie, Sandy Sports mascot"><h2>G'day, I'm Mozzie.</h2><p>Have a look at the sports and the three towns, or tell us what you reckon.</p><a href="/sports.html">Sports catalogue</a><a href="/places.html">Three towns</a><a href="/film-club.html">Film club</a><a href="/clubhouse.html">Clubhouse</a><a href="/join.html">Get involved</a></aside>`);
const route=(name,label)=>[name+'.html',label];
const sportGuide=[
  route('sport-beach-tennis-and-net-games','Beach tennis'),
  route('sport-pickleball','Pickleball'),
  route('sport-airbadminton','AirBadminton'),
  route('sport-roundnet','Roundnet'),
  route('sport-flag-football','Flag football'),
  route('sport-touch-football','Touch football'),
  route('sport-beach-football','Beach football'),
  route('sport-beach-rugby-league','Beach rugby league'),
  route('sport-beach-5s-rugby','Beach 5s rugby'),
  route('sport-afl-crossover','AFL crossover'),
  route('sport-beach-handball','Beach handball'),
  route('sport-netball-crossover','Netball crossover'),
  route('sport-ultimate-and-flying-disc','Ultimate frisbee / flying disc'),
  route('sport-beach-cricket','Beach cricket'),
  route('sport-beach-bocce','Beach bocce'),
  route('sport-sand-trap-chip-a-thon','Sand-trap chip-a-thon'),
  route('sport-beach-flags-and-sprints','Beach flags and sprints'),
  route('sport-tug-of-war','Tug of war'),
  route('sport-sumo-and-beach-wrestling','Sumo and beach wrestling'),
  route('sport-island-made-formats','Your sport on sand')
];
const memberGuide=[
  route('member-sports','My sports'),route('member-training','Skills training'),route('member-calendar','Calendar'),
  route('member-equipment','Equipment'),route('member-film','Film membership'),route('member-crew','Event crew')
];
const committeeGuide=[
  route('committee-governance','Governance'),route('committee-sport','Sport operations'),
  route('committee-events','Events desk'),route('committee-film','Film governance'),
  route('committee-funding','Funding desk'),route('committee-assets','Asset desk'),
  route('committee-members','Membership'),route('verify-members','Who to verify'),route('committee-requests','Wishes from members'),route('committee-sponsors','Sponsorship desk'),route('store-admin','Store admin'),route('committee-publishing','Publishing'),route('social-studio','Social Studio')
];
// Reading order follows a visitor's journey and includes each actual HTML page once.
const pageGroups = [
  ['Vision and sports',[route('index','Vision'),route('sports','All sand sports'),route('sport-mixed-beach-volleyball','Beach volleyball'),...sportGuide]],
  ['Places and facilities',[route('places','Three towns'),route('facilities','Facilities & assets'),route('venue-hire','Hire the club'),route('space-planner','Space planner'),route('assets','Equipment wish list')]],
  ['Events, film and backing',[route('calendar','What’s on'),route('programme','Events'),route('film-club','Film club'),route('news','Island news and live'),route('grants','Grants & funding'),route('store','Store'),route('sponsors','Sponsors'),route('donate','Donate & screen'),route('interest','Express interest')]],
  ['Member clubhouse',[route('join','Get involved'),route('member-join','Join free'),route('clubhouse','Club proposal'),route('member-home','My membership'),...memberGuide]],
  ['Committee and governance',[route('club-login','Secure sign-in'),route('club-admin','My Clubhouse'),route('how-it-works','How the club works'),...committeeGuide,route('webmaster-members','Members & onboarding'),route('constitution','Constitution'),route('sources','Sources and credits'),route('image-gallery','Image gallery')]]
];
const allPages = pageGroups.flatMap(([,items])=>items);
// Read by the How the club works page, so its site map is drawn from the same menus.
window.SANDY_SITE_MAP = {primary:primaryPages,groups:pageGroups};
const pageLink = ([url,label])=>`<a href="/${url}" ${here===url?'aria-current="page"':''}>${label}</a>`;
const pageGroupFor = url => pageGroups.find(([,items])=>items.some(([candidate])=>candidate===url))?.[0]||'Other pages';
const currentIndex = allPages.findIndex(([url])=>url===here);
const previous = currentIndex>0?allPages[currentIndex-1]:null;
const next = currentIndex>=0&&currentIndex<allPages.length-1?allPages[currentIndex+1]:null;
const footer=document.querySelector('footer');
if(currentIndex>=0&&!['club-admin.html','club-login.html','member-home.html','social-studio.html'].includes(here)){
  const cycleSide = (page,direction)=>{
    const group=pageGroupFor(page[0]);
    const sameGroup=group===pageGroupFor(here);
    const cue=direction==='prev'?'← Previous page':'Next page →';
    return `<a href="/${page[0]}" rel="${direction}"><span>${cue}${sameGroup?'':` · ${group}`}</span><strong>${page[1]}</strong></a>`;
  };
  const previousHtml=previous?cycleSide(previous,'prev'):'<span class="cycle-edge">Start of the guide</span>';
  const nextHtml=next?cycleSide(next,'next'):'<a class="cycle-end-link" href="/index.html#page-directory"><span>End of the guide</span><strong>Browse all topics</strong></a>';
  footer?.querySelector('.footer-top')?.insertAdjacentHTML('beforebegin',`<nav class="page-cycle" aria-label="Previous and next in the site guide">${previousHtml}<span class="cycle-count">${pageGroupFor(here)} · ${currentIndex+1} of ${allPages.length}</span>${nextHtml}</nav>`);
}
const directory=pageGroups.map(([title,items])=>`<details><summary>${title} <small>${items.length} pages</small></summary><div class="directory-links">${items.map(pageLink).join('')}</div></details>`).join('');
if(here==='index.html')footer?.querySelector('.footer-bottom')?.insertAdjacentHTML('beforebegin',`<section class="page-directory" id="page-directory" aria-label="All Sandy Sports pages"><h2>Explore all ${allPages.length} pages</h2><p>Pick a section to find a sport, a place, your member area or the club paperwork.</p><div class="directory-groups">${directory}</div></section>`);
document.querySelectorAll('.card > img').forEach(img=>{
  const label=document.createElement('small');
  label.className='image-kind';
  label.textContent=img.dataset.kind||((img.getAttribute('src')||'').startsWith('/assets/site-ballow-')?'Actual Ballow Road photo':'Concept image');
  img.insertAdjacentElement('afterend',label);
});
const menu = document.querySelector('.menu-toggle');
const navEl = document.querySelector('#nav');
const subToggle = document.querySelector('.nav-sub-toggle');
const subMenu = document.querySelector('#nav-sports');

function setSportsMenu(open) {
  if (!subToggle || !subMenu) return;
  subMenu.hidden = !open;
  subToggle.setAttribute('aria-expanded', String(open));
  subToggle.setAttribute('aria-label', open ? 'Hide the sports menu' : 'Show the sports menu');
}

function setMainMenu(open) {
  navEl.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (!open) setSportsMenu(false);
}

menu?.addEventListener('click', () => setMainMenu(!navEl.classList.contains('open')));
subToggle?.addEventListener('click', () => setSportsMenu(subMenu.hidden));
navEl?.addEventListener('click', event => {
  if (event.target.closest('a')) setMainMenu(false);
});

document.addEventListener('click', event => {
  if (!navEl?.classList.contains('open')) return;
  if (!navEl.contains(event.target) && !menu.contains(event.target)) setMainMenu(false);
  else if (!event.target.closest('.nav-group')) setSportsMenu(false);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !navEl?.classList.contains('open')) return;
  if (subMenu && !subMenu.hidden) {
    setSportsMenu(false);
    subToggle.focus();
    return;
  }
  setMainMenu(false);
  menu.focus();
});

const guide=document.querySelector('#guide-panel'),guideButton=document.querySelector('#guide-button');
function guideOpen(open){guide.hidden=!open;guideButton.setAttribute('aria-expanded',String(open));if(open){document.querySelector('#guide-close').focus();import('/mozzie-search.js').catch(()=>{})}else guideButton.focus()}
guideButton?.addEventListener('click',()=>guideOpen(guide.hidden));document.querySelector('#guide-close')?.addEventListener('click',()=>guideOpen(false));
guide?.addEventListener('click',e=>{if(e.target.closest('a')&&!e.target.closest('.mozzie-hit[href^="#"]'))guideOpen(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&guide&&!guide.hidden)guideOpen(false)});
document.querySelector('.footer-bottom')?.insertAdjacentHTML('beforeend','<span><a href="/index.html#page-directory">All pages</a> · <a href="/image-gallery.html">Image gallery</a> · <a href="/sources.html">Sources & credits</a> · <a href="/LICENCE.md">Interim licence</a> · <a href="https://auraofintelligence.github.io/strange-but-true/">Strange But True</a></span>');
document.body.insertAdjacentHTML('beforeend','<button class="back-to-top" type="button" aria-label="Back to top" title="Back to top" hidden>↑<span>Top</span></button>');
const backToTop=document.querySelector('.back-to-top');
function updateBackToTop(){backToTop.hidden=window.scrollY<450}
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
if(['club-admin.html','club-login.html','member-home.html','social-studio.html','constitution.html'].includes(here)){
 const helper=document.createElement('script');helper.src='/club-mozzie.js?v=20261124';helper.defer=true;
 document.body.append(helper);
}
// Show or hide the password in every password box, including forms drawn after the page loads.
(()=>{
 const eye='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
 const style=document.createElement('style');
 style.textContent='.password-wrap{position:relative;display:block;width:100%}.password-wrap input{padding-right:2.8rem!important}.password-eye{position:absolute;right:.35rem;top:50%;transform:translateY(-50%);display:inline-flex;align-items:center;justify-content:center;width:2.2rem;height:2.2rem;min-height:0;padding:0;margin:0;border:0!important;border-radius:6px;background:transparent!important;color:#102d40!important;box-shadow:none!important;cursor:pointer}.password-eye[aria-pressed="true"]{color:#0a7481!important}.password-eye:focus-visible{outline:3px solid #0a7481}';
 document.head.append(style);
 const enhance=()=>{for(const input of document.querySelectorAll('input[type="password"]:not([data-eye])')){
  input.dataset.eye='1';const wrap=document.createElement('span');wrap.className='password-wrap';
  const button=document.createElement('button');button.type='button';button.className='password-eye';button.innerHTML=eye;
  button.setAttribute('aria-label','Show password');button.setAttribute('aria-pressed','false');
  button.addEventListener('click',()=>{const show=input.type==='password';input.type=show?'text':'password';button.setAttribute('aria-pressed',String(show));button.setAttribute('aria-label',show?'Hide password':'Show password')});
  input.replaceWith(wrap);wrap.append(input,button);
 }};
 enhance();new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
})();

// Live broadcast banner: one small cached check per page; shows only while the Film Club is streaming.
if(!/^(club-admin|club-login)\.html$/.test(here))fetch('/api/news?live=1',{credentials:'omit'}).then(r=>r.ok?r.json():null).then(d=>{
 const b=d?.live?.[0];if(!b||!b.streamUrl)return;
 const bar=document.createElement('div');bar.className='live-banner';bar.setAttribute('role','status');
 bar.style.cssText='display:flex;gap:.6rem;align-items:center;justify-content:center;flex-wrap:wrap;background:#c62828;color:#fff;padding:.45rem 1rem;font-weight:800;font-size:.92rem;text-align:center';
 const txt=document.createElement('span');txt.textContent='● LIVE NOW: '+b.title+(b.place?' · '+b.place:'');
 const a=document.createElement('a');a.href='/news.html#live';a.textContent='Watch';a.style.cssText='color:#fff;text-decoration:underline';
 bar.append(txt,a);document.querySelector('[data-site-header]')?.prepend(bar);
}).catch(()=>{});

// Meet Mozzie (home page): pause and play the buzz (a paused Mozzie is the frame on screen, held still),
// still from the start for anyone who prefers reduced motion; the Ask Mozzie button opens the helper.
(()=>{const img=document.getElementById('mozzie-motion'),still=document.querySelector('.mozzie-still'),btn=document.querySelector('.mozzie-toggle');
 document.querySelectorAll('[data-open-mozzie]').forEach(b=>b.addEventListener('click',()=>document.getElementById('guide-button')?.click()));
 if(!img||!still||!btn)return;
 const hold=on=>{if(on){const c=still.getContext('2d');c.clearRect(0,0,still.width,still.height);c.drawImage(img,0,0,still.width,still.height);}still.hidden=!on;img.hidden=on;btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'Play Mozzie':'Pause Mozzie';};
 btn.hidden=false;btn.addEventListener('click',()=>hold(btn.getAttribute('aria-pressed')!=='true'));
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){img.loading='eager';img.complete?hold(true):img.addEventListener('load',()=>hold(true),{once:true});}
})();
