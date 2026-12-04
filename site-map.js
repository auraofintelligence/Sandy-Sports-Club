import {SITE_PAGES,SECTIONS,DOORS,ROLE_LABELS,pageFor} from './site-map-data.js';
import {doorCards,esc} from './site-map-view.js';
const here=(location.pathname.split('/').filter(Boolean).pop()||'alt-home.html').replace(/^(?!.*\.).+$/,s=>s+'.html');
const current=pageFor(here),area=current&&DOORS.find(d=>d.key===current.area);
window.SANDY_SITE_MAP={primary:DOORS.map(d=>[d.url,d.title]),groups:SECTIONS.map(s=>[s.title,SITE_PAGES.filter(p=>p.section===s.id).map(p=>[p.url,p.title])])};
const main=document.getElementById('main');
if(current&&!['index.html','alt-home.html','site-map.html'].includes(here)&&!document.querySelector('.sandy-breadcrumbs'))main?.insertAdjacentHTML('afterbegin',`<nav class="sandy-breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span class="crumb-divider" aria-hidden="true">/</span><a href="/site-map.html?area=${current.area}#map-pages">${esc(area.title)}</a><span class="crumb-divider" aria-hidden="true">/</span><span aria-current="page">${esc(current.title)}</span></nav>`);
const relatedByArea={play:['calendar','session-volunteer','sports'],events:['calendar','programme','session-volunteer'],film:['film-club','member-film','news'],membership:['member-join','member-home','member-card'],help:['session-volunteer','member-crew','join'],build:['facilities','assets','places'],fund:['store','grants','sponsors'],run:['how-it-works','club-admin','constitution']};
const footer=document.querySelector('footer');
if(footer&&here!=='alt-home.html'&&!document.querySelector('.sandy-footer-nav')){
 const keys=current?.related.length?current.related:(relatedByArea[current?.area]||relatedByArea.play);
 const related=keys.filter(k=>k!==current?.key).map(k=>SITE_PAGES.find(p=>p.key===k)).filter(Boolean).slice(0,3);
 footer.querySelector('.footer-top')?.insertAdjacentHTML('beforebegin',`<section class="sandy-footer-nav sandy-footer-nav-compact" id="page-directory" aria-label="Explore Sandy"><nav class="sandy-related-links" aria-label="Related pages">${related.map(p=>`<a href="/${p.url}">${esc(p.title)}</a>`).join('')}</nav><details class="sandy-footer-explore"><summary>Explore all club areas</summary><nav class="sandy-doors" aria-label="Club areas">${doorCards(true)}</nav></details><a class="sandy-footer-map-link" href="/site-map.html">All ${SITE_PAGES.length} pages, roles and jobs</a></section>`);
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
  for(const {p,node,text}of indexed){const show=active&&(!selectedArea||p.area===selectedArea)&&(!selectedSection||p.section===selectedSection)&&(!chosen||p.roles.includes(chosen))&&terms.every(t=>text.includes(t));if(node)node.hidden=!show;if(show)count++}
  document.querySelectorAll('[data-map-section]').forEach(s=>s.hidden=!s.querySelector('[data-map-page]:not([hidden])'));
  areaNav.classList.toggle('map-area-picker--compact',active);areaNav.querySelectorAll('[data-map-area]').forEach(a=>a.dataset.mapArea===selectedArea?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const label=DOORS.find(d=>d.key===selectedArea)?.title;
  status.textContent=active?`Showing ${count} of ${SITE_PAGES.length} pages${label?' in '+label:''}${chosen?' involving '+ROLE_LABELS[chosen]:''}.`:`Choose a club area or search all ${SITE_PAGES.length} pages.`;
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
