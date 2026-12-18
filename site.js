const slug = (location.pathname.split('/').pop() || 'alt-home.html');
const here = slug.includes('.') ? slug : slug + '.html';
const pages = [
  ['index.html','Vision'],['sport-mixed-beach-volleyball.html','Beach volleyball'],['sports.html','All sand sports'],
  ['places.html','Three towns'],['programme.html','Events'],['film-club.html','Film club'],['news.html','Island news and live'],
  ['facilities.html','Facilities & assets'],['venue-hire.html','Hire the club'],['club-builder.html','Club builder'],['space-planner.html','Space planner'],
  ['grants.html','Grants & investment'],['store.html','Store'],['sponsors.html','Sponsors'],['donate.html','Donate & screen'],['join.html','Join / nominate'],
  ['clubhouse.html','Clubhouse'],['member-home.html','My membership'],['club-admin.html','My Clubhouse'],
  ['webmaster-members.html','Members & onboarding'],['constitution.html','Constitution'],['sources.html','Sources']
];
// Visual entry points lead to the complete responsive page and responsibility map.
const primaryPages = [
 ['alt-home.html','Home'],['sports.html','Play & learn'],['calendar.html','Pop-ups & events'],
 ['film-club.html','Film Club'],['member-home.html','Membership'],['session-volunteer.html','Volunteer'],
 ['facilities.html','Clubhouse & gear'],['store.html','Store & fundraising'],['how-it-works.html','How we run it'],['site-map.html','All pages'],['image-gallery.html','Gallery']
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
 if(page==='alt-home.html')return page;
 if(page.startsWith('sport-')||['sports.html','member-sports.html','member-training.html','committee-sport.html'].includes(page))return 'sports.html';
 if(['calendar.html','programme.html','sessions.html','member-calendar.html','committee-events.html','session-builder.html'].includes(page))return 'calendar.html';
 if(['film-club.html','led-panels.html','news.html','member-film.html','committee-film.html'].includes(page))return 'film-club.html';
 if(['member-join.html','member-home.html','member-card.html','interest.html','committee-members.html','webmaster-members.html','verify-members.html'].includes(page))return 'member-home.html';
 if(['join.html','session-volunteer.html','member-crew.html','committee-requests.html'].includes(page))return 'session-volunteer.html';
 if(['places.html','facilities.html','club-builder.html','space-planner.html','assets.html','member-equipment.html','venue-hire.html','committee-assets.html'].includes(page))return 'facilities.html';
 if(['grants.html','store.html','sponsors.html','sponsor.html','donate.html','committee-funding.html','committee-sponsors.html','store-admin.html','design-vote-results.html'].includes(page))return 'store.html';
 return 'how-it-works.html';
};
const navLink=(url,label)=>`<a href="/${url}" ${here===url?'aria-current="page"':mainSectionFor(here)===url?'data-section-active="true"':''}>${label}</a>`;
const nav = primaryPages.map(([url,label])=>url==='sports.html'?`<div class="nav-group">${navLink(url,label)}<button type="button" class="nav-sub-toggle" aria-expanded="false" aria-controls="nav-sports" aria-label="Show the sports menu"></button>${sportsSub}</div>`:navLink(url,label)).join('');
document.querySelector('[data-site-header]')?.insertAdjacentHTML('afterbegin',`<a class="skip" href="#main">Skip to content</a><div class="proposal-strip"><strong>CLUB PROPOSAL</strong><span>We're just getting started. Venues and events here are ideas until we say they're on.</span></div><header class="site-header"><a class="brand" href="/"><img class="brand-mark" src="/assets/sandy-original-logo.png" alt=""><span>SANDY SPORTS<small>MINJERRIBAH · STRADDIE</small></span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main navigation">${nav}</nav><a class="header-signin" id="club-header-account" href="/club-login.html" ${here==='club-login.html'?'aria-current="page"':''}>Sign in</a><a class="header-cta" href="/member-join.html" ${here==='member-join.html'?'aria-current="page"':''}>Join free</a></header>`);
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
 if(kind==='member'){entry.href='/member-home.html';entry.textContent='My Membership'}else{entry.href='/club-admin.html';entry.textContent='Club administration'}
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
  entry.setAttribute('aria-label',kind==='member'?'Open my membership':'Open club administration');
  if(here==='club-admin.html')entry.setAttribute('aria-current','page');
  else entry.removeAttribute('aria-current');
 })
 .catch(()=>{});
// Shared navigation is assembled once for every page.
const footerSections = [
  ['Explore',[['sports.html','Sports catalogue'],['sports.html#survey','Sports survey'],['places.html','Three towns'],['facilities.html','Facilities & sites'],['venue-hire.html','Hire the club'],['club-builder.html','Club builder'],['space-planner.html','Space planner'],['calendar.html','What’s on'],['programme.html','Events & programme'],['film-club.html','Film club'],['image-gallery.html','Image gallery']]],
  ['Build & back',[['member-join.html','Join free'],['join.html','Get involved'],['interest.html','Express interest'],['grants.html','Grants & funding'],['sponsors.html','Sponsors'],['assets.html','Equipment wish list'],['donate.html','Donate & screen'],['constitution.html','Draft constitution']]],
  ['Clubhouse & tools',[['clubhouse.html','Club proposal (illustrated)'],['how-it-works.html','How the club would work'],['member-home.html','My membership'],['club-admin.html','My Clubhouse (working dashboard)'],['club-login.html','Secure sign-in'],['social-studio.html','Social Studio'],['sources.html','Sources and credits']]]
];
const footerNavItems = footerSections.map(([title,items])=>`<nav aria-label="${title}"><strong>${title}</strong>${items.map(([url,label])=>`<a href="/${url}" ${here===url?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`).join('');
const footerNav='<details class="footer-links"><summary>More club links</summary><div class="footer-links-grid">'+footerNavItems+'</div></details>';
document.querySelector('[data-site-footer]')?.insertAdjacentHTML('afterbegin',`<footer><div class="footer-top"><div><a class="brand" href="/"><img class="brand-mark" src="/assets/sandy-original-logo.png" alt=""><span>SANDY SPORTS<small>CLUB PROPOSAL</small></span></a><p>A proposed community club for sand sport, film and good times on Straddie.</p><a class="footer-social" href="https://www.facebook.com/StraddieSandySports" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg><span>Follow us on Facebook</span></a></div>${footerNav}</div><div class="footer-bottom"><span>Still a proposal · Not an incorporated club yet, and no site is locked in.</span><span>Quandamooka Country · Minjerribah / North Stradbroke Island</span></div></footer><button class="guide-button" id="guide-button" aria-expanded="false" aria-controls="guide-panel"><img src="/assets/mozzie.webp" alt=""><span>Ask Mozzie</span></button><aside class="guide-panel" id="guide-panel" hidden><button class="guide-close" id="guide-close" aria-label="Close guide">×</button><img src="/assets/mozzie.webp" alt="Mozzie, Sandy Sports mascot"><h2>G'day, I'm Mozzie.</h2><p>Have a look at the sports and the three towns, or tell us what you reckon.</p><a href="/sports.html">Sports catalogue</a><a href="/places.html">Three towns</a><a href="/film-club.html">Film club</a><a href="/clubhouse.html">Clubhouse</a><a href="/join.html">Get involved</a></aside>`);
// The compact home keeps the full catalogue behind eight visual entry points.
if(here==='alt-home.html'){
 const shortFooter=document.querySelector('footer');
 if(shortFooter){shortFooter.className='sandy-front-footer';shortFooter.innerHTML='<a class="wildlife-home-link" href="https://wildlife-rescue-minjerribah.auraofintelligence.workers.dev/" target="_blank" rel="noopener">Wildlife Rescue Minjerribah</a><a href="/sources.html">Sources & credits</a>'}
}
// The visual map owns page groups, role descriptions and related destinations.
window.SANDY_SITE_MAP={primary:primaryPages,groups:[]};
if(!document.querySelector('link[href="/site-map.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/site-map.css';document.head.append(css)}
import('/site-map.js').catch(()=>{});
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
let guideReturnFocus=guideButton;
function guideOpen(open){if(open)guideReturnFocus=document.activeElement;guide.hidden=!open;guideButton.setAttribute('aria-expanded',String(open));if(open){document.querySelector('#guide-close').focus();import('/mozzie-search.js').catch(()=>{})}else(guideReturnFocus?.isConnected?guideReturnFocus:guideButton)?.focus()}
guideButton?.addEventListener('click',()=>guideOpen(guide.hidden));document.querySelector('#guide-close')?.addEventListener('click',()=>guideOpen(false));
guide?.addEventListener('click',e=>{if(e.target.closest('a')&&!e.target.closest('.mozzie-hit[href^="#"]'))guideOpen(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&guide&&!guide.hidden)guideOpen(false)});
document.querySelector('.footer-bottom')?.insertAdjacentHTML('beforeend','<span><a href="/site-map.html">All pages</a> · <a href="/image-gallery.html">Image gallery</a> · <a href="/sources.html">Sources & credits</a> · <a href="/LICENCE.md">Interim licence</a> · <a href="https://auraofintelligence.github.io/strange-but-true/">Strange But True</a></span>');
document.body.insertAdjacentHTML('beforeend','<button class="back-to-top" type="button" aria-label="Back to top" title="Back to top" hidden>↑<span>Top</span></button>');
const backToTop=document.querySelector('.back-to-top');
function updateBackToTop(){backToTop.hidden=window.scrollY<450}
window.addEventListener('scroll',updateBackToTop,{passive:true});updateBackToTop();
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
if(guide){
 const helper=document.createElement('script');helper.src='/club-mozzie.js?v=20261202';helper.defer=true;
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
