import {guideLoops,guideNeighbours,SITE_PAGES,SECTIONS,DOORS,ROLE_LABELS,pageFor} from './site-map-data.js';
import {esc} from './site-map-view.js';
export function startNavigation(sessionPromise){
const here=(location.pathname.split('/').filter(Boolean).pop()||'alt-home.html').replace(/^(?!.*\.).+$/,s=>s+'.html');
const current=pageFor(here),area=current&&DOORS.find(d=>d.key===current.area);
window.SANDY_SITE_MAP={primary:DOORS.map(d=>[d.url,d.title]),groups:SECTIONS.map(s=>[s.title,SITE_PAGES.filter(p=>p.section===s.id).map(p=>[p.url,p.title])])};
const main=document.getElementById('main');
if(current&&!['index.html','alt-home.html','site-map.html'].includes(here)&&!document.querySelector('.sandy-breadcrumbs'))main?.insertAdjacentHTML('afterbegin',`<nav class="sandy-breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="crumb-divider" aria-hidden="true">/</span><a href="/site-map.html?area=${current.area}#map-pages">All ${esc(area.title)} pages</a><span class="crumb-divider" aria-hidden="true">/</span><span aria-current="page">${esc(current.title)}</span></nav>`);

// Keep browser history independent of the named Previous and Next links.
const footer=document.querySelector('[data-site-footer] footer');
const guide=document.createElement('nav');
guide.className='guide-pager';
guide.setAttribute('aria-label','Previous and next pages');
const preview=document.createElement('div');
preview.className='walkthrough-bar';
let directory={};
function drawGuide(access={}){
 if(!footer)return;
 directory=access;
 const loops=guideLoops(access);
 const member=loops.some(l=>l.pages.some(p=>p.key==='member-home'));
 document.querySelectorAll('[data-membership-link],[data-member-door]').forEach(a=>{
  a.href=member?'/member-home.html':'/member-join.html';
 });
 const office=loops.find(l=>l.key==='office');
 document.querySelectorAll('[data-office-link]').forEach(a=>{
  const match=office?.pages.find(p=>p.key===a.dataset.officeLink);
  a.hidden=!match;
  if(match)a.href='/'+match.url;
  else a.removeAttribute('href');
 });
 const demo=loops.find(l=>l.key==='demo');
 const page=here.startsWith('cheat-sheet-')?here:current?.url;
 const desk=page==='club-admin.html'&&demo?.pages.find(p=>p.url===page+location.hash);
 const route=desk?.url||page;
 const pair=guideNeighbours(loops,route,new URLSearchParams(location.search).get('browse'));
 const href=(loop,p)=>{
  const [path,hash]=p.url.split('#');
  const query=loop.key==='club'&&!demo?'':'?browse='+loop.key;
  return '/'+path+query+(hash?'#'+hash:'');
 };
 if(access.mode==='walkthrough'){
  preview.innerHTML='<strong>Read-only walkthrough</strong><span>Fictional records only</span>';
  if(demo){
   const inTour=pair?.active===demo;
   const target=inTour?pair.next:demo.pages[0];
   const label=inTour?'Next · '+target.title+' →':'Open walkthrough →';
   preview.insertAdjacentHTML('beforeend',`<a href="${href(demo,target)}">${esc(label)}</a>`);
  }
  document.querySelector('.site-header')?.after(preview);
 }else preview.remove();
 if(!pair){guide.remove();return}
 const {active,previous,next,position}=pair;
 const edge=(p,rel,label)=>`<a rel="${rel}" href="${href(active,p)}"><span>${label}</span><strong>${esc(p.title)}</strong></a>`;
 const switches=loops.filter(l=>l!==active).map(l=>{
  const start=l.pages.find(p=>p.url===route)||l.pages[0];
  return `<a href="${href(l,start)}">${esc(l.title)}</a>`;
 });
 guide.innerHTML=edge(previous,'prev','← Previous')+
  `<div class="guide-position"><span>${esc(active.title)} · ${position} of ${active.pages.length}</span><div>Switch to ${switches.join(' · ')}</div></div>`+
  edge(next,'next','Next →');
 footer.before(guide);
}
if(here==='club-admin.html'){
 const update=()=>drawGuide(directory);
 addEventListener('hashchange',update);
 addEventListener('sandy:clubhouse-section-change',update);
}
const fetchMapAccess=async()=>{
 const session=await sessionPromise;
 if(!session)throw Error('Session check unavailable');
 const headers={'X-Sandy-View':session.viewContext||'live'};
 const response=await fetch('/api/site-map',{credentials:'same-origin',cache:'no-store',headers});
 if(!response.ok)throw Error('Directory unavailable');
 return response.json();
};
drawGuide();
if(footer&&!document.querySelector('[data-map-controls]')){
 let version=0;
 function clear(){version++;drawGuide()}
 async function refreshGuide(){
  const request=++version;
  try{
   const access=await fetchMapAccess();
   if(version===request)drawGuide(access);
  }catch{if(version===request)clear()}
 }
 addEventListener('pagehide',clear);
 addEventListener('pageshow',event=>{if(event.persisted)refreshGuide()});
 document.addEventListener('visibilitychange',()=>document.hidden?clear():refreshGuide());
 refreshGuide();
}

if(document.querySelector('[data-home-next]'))import('/home-next.js').catch(()=>{});
const form=document.querySelector('[data-map-controls]');
if(form){
 const search=form.querySelector('[name="q"]'),role=form.querySelector('[name="role"]'),status=document.querySelector('[data-map-status]'),empty=document.querySelector('[data-map-empty]'),areaNav=document.querySelector('[data-map-areas]');
 let selectedArea='',selectedSection='',showAll=false;
 function readState(){const p=new URLSearchParams(location.search);search.value=p.get('q')||'';role.value=Object.hasOwn(ROLE_LABELS,p.get('role'))?p.get('role'):'';selectedArea=DOORS.some(d=>d.key===p.get('area'))?p.get('area'):'';selectedSection=!selectedArea&&SECTIONS.some(s=>'#'+s.id===location.hash)?location.hash.slice(1):'';showAll=p.get('all')==='1'}
 const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const indexed=SITE_PAGES.map(p=>({p,node:document.querySelector(`[data-map-page="${p.key}"]`),text:norm([p.title,p.description,p.url,p.access,...p.jobs.flatMap(j=>[j.who,j.task]),...p.roles.map(r=>ROLE_LABELS[r])].join(' '))}));
 function filter(sync=true){
  const terms=norm(search.value).split(' ').filter(Boolean),chosen=role.value,active=Boolean(terms.length||chosen||selectedArea||selectedSection||showAll);let count=0;
  for(const {p,node,text}of indexed){const show=(!selectedArea||p.area===selectedArea)&&(!selectedSection||p.section===selectedSection)&&(!chosen||p.roles.includes(chosen))&&terms.every(t=>text.includes(t));if(node)node.hidden=!show;if(show)count++}
  document.querySelectorAll('[data-map-section]').forEach(s=>s.hidden=!s.querySelector('[data-map-page]:not([hidden])'));
  areaNav.classList.toggle('map-area-picker--compact',active);areaNav.querySelectorAll('[data-map-area]').forEach(a=>a.dataset.mapArea===selectedArea?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const label=DOORS.find(d=>d.key===selectedArea)?.title;
  status.textContent=active?`Showing ${count} of ${SITE_PAGES.length} pages${label?' in '+label:''}${chosen?' involving '+ROLE_LABELS[chosen]:''}.`:`Browse all ${SITE_PAGES.length} pages or narrow the list.`;
  empty.hidden=!active||count!==0;
  document.querySelectorAll('[data-desk-roles]').forEach(d=>d.hidden=Boolean(chosen)&&!d.dataset.deskRoles.split(' ').includes(chosen));
  const n=document.querySelectorAll('[data-desk-roles]:not([hidden])').length;document.querySelector('[data-desk-status]').textContent=chosen?`${n} planning desks list this office. Access is separate from who leads each job.`:'29 planning desks. Shared access does not choose the person who leads each job.';
  if(sync){const u=new URL(location.href);for(const [key,value]of [['q',search.value.trim()],['role',chosen],['area',selectedArea],['all',showAll?'1':'']])value?u.searchParams.set(key,value):u.searchParams.delete(key);if(!selectedSection&&SECTIONS.some(s=>'#'+s.id===u.hash))u.hash='';history.replaceState(null,'',u.pathname+u.search+u.hash)}
 }
 form.addEventListener('submit',e=>{e.preventDefault();filter()});search.addEventListener('input',()=>filter());role.addEventListener('change',()=>filter());
 form.addEventListener('reset',()=>queueMicrotask(()=>{search.value='';role.value='';selectedArea='';selectedSection='';showAll=false;filter();search.focus()}));
 addEventListener('popstate',()=>{readState();filter(false)});
 document.querySelectorAll('[data-role-filter]').forEach(a=>a.addEventListener('click',()=>{selectedArea='';selectedSection='';showAll=false;role.value=a.dataset.roleFilter;filter()}));
 readState();filter(false);
}

// Access comes only from the current server session. The directory role selector is descriptive.
if(form){
 const find=selector=>document.querySelector(selector);
 const session=find('[data-map-session]'),mine=find('[data-my-pages]'),desks=find('[data-my-desks]');
 const tour=find('[data-tour-start]'),route=find('#tour-route'),stops=find('[data-tour-stops]');
 const tourStart=tour.innerHTML,originalStops=stops.innerHTML;
 const destinations=[...document.querySelectorAll('a[data-destination]')].map(node=>({
  node,key:node.closest('[data-map-page]').dataset.mapPage,label:node.textContent,action:node.classList.contains('map-page-link')
 }));
 const link=(holder,href,text)=>{
  const a=document.createElement('a');a.href=href;a.textContent=text;holder.append(a);
 };
 function clearAccess(){
  drawGuide();
  for(const {node,label,action} of destinations){
   node.removeAttribute('href');
   if(action)node.textContent=label;
  }
  mine.replaceChildren();desks.replaceChildren();
  find('[data-personal-desks]').hidden=true;
  find('[data-map-login]').hidden=false;
  tour.innerHTML=tourStart;stops.innerHTML=originalStops;
  session.textContent='Showing the public directory while we check your access.';
 }
 let revision=0;
 async function refresh(){
  const version=++revision;
  clearAccess();
  try{
   const data=await fetchMapAccess();
   if(version!==revision)return;
   drawGuide(data);
   const demo=data.mode==='walkthrough',visitor=data.mode==='visitor';
   const office=ROLE_LABELS[data.role]||'Club account';
   const allowed=new Set(data.pages);
   session.textContent=demo?'Fictional walkthrough · '+office+' · View only. No changes can be saved.':
    visitor?'You’re browsing public pages. Sign in to see your own tools.':'Club records · '+office+'. Each tool checks your permission before opening records.';
   find('[data-map-login]').hidden=!visitor;
   for(const {node,key,action} of destinations){
    if(!allowed.has(key))continue;
    node.href=node.dataset.destination;
    if(action)node.textContent=demo?'View example':'Open page';
   }
   if(!visitor){
    tour.textContent=demo?'Fictional walkthrough active':'Use a separate signed-out browser profile to demonstrate Sandy.';
    if(demo){
     stops.replaceChildren();route.open=true;
     const stop=(href,label)=>{const li=document.createElement('li');link(li,href,label);stops.append(li)};
     const demo=guideLoops(data).find(l=>l.key==='demo');
     for(const page of demo?.pages||[]){
      if(page.key!=='site-map')stop('/'+page.url,page.title);
     }
    }
    for(const key of allowed){
     const page=SITE_PAGES.find(p=>p.key===key);
     if(!page||key==='club-login'||key==='sessions')continue;
     const label=key==='store-admin'?(data.manageStock?'Store orders & stock':'Store orders & reports'):
      key==='member-card'&&data.role!=='member'?'Card helper desk':page.title;
     link(mine,'/'+page.url,label);
    }
    for(const d of data.desks)link(desks,d.href,d.label);
    for(const sheet of data.sheets){
     link(desks,sheet.href,sheet.title);
     if(sheet.key==='webmaster')link(mine,sheet.href+'#walkthrough','Database & walkthrough guide');
    }
    find('[data-personal-desks]').hidden=!desks.childElementCount;
    if(data.pages.includes('club-admin')&&!demo)link(mine,'/club-admin.html#committee','Committee room');
   }
  }catch{
   if(version!==revision)return;
   clearAccess();
   session.textContent='Access could not be verified. Only public links are available. Reload to check your session.';
  }
 }
 find('[data-tour-link]').addEventListener('click',()=>{route.open=true});
 if(location.hash==='#tour-route')route.open=true;
 addEventListener('pagehide',()=>{revision++;clearAccess()});
 addEventListener('pageshow',event=>{if(event.persisted)refresh()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){revision++;clearAccess()}else refresh()});
 refresh();
}
}
