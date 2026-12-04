import {SITE_PAGES,SECTIONS,ROLE_LABELS,pageFor} from './site-map-data.js';
import {doorCards,relatedCard,esc} from './site-map-view.js';
const here=(location.pathname.split('/').filter(Boolean).pop()||'alt-home.html').replace(/^(?!.*\.).+$/,s=>s+'.html');
const current=pageFor(here);
// Public metadata only. The Worker remains responsible for access to working records.
window.SANDY_SITE_MAP={primary:[['alt-home.html','Visual home'],['site-map.html','Whole Sandy system'],['sports.html','All sand sports'],['calendar.html','What’s on'],['join.html','Get involved']],groups:SECTIONS.map(s=>[s.title,SITE_PAGES.filter(p=>p.section===s.id).map(p=>[p.url,p.title])])};
const main=document.getElementById('main');
if(current&&!['index.html','alt-home.html','site-map.html'].includes(here)&&!document.querySelector('.sandy-breadcrumbs')){
 const section=SECTIONS.find(s=>s.id===current.section);
 main?.insertAdjacentHTML('afterbegin',`<nav class="sandy-breadcrumbs" aria-label="Breadcrumb"><a href="/site-map.html">Whole system</a><span class="crumb-divider" aria-hidden="true">/</span><a href="/site-map.html#${section.id}">${esc(section.title)}</a><span class="crumb-divider" aria-hidden="true">/</span><span aria-current="page">${esc(current.title)}</span></nav>`);
}
const matchKeys=()=>{
 if(current?.related.length)return current.related;
 if(current?.key.startsWith('sport-'))return ['calendar','session-volunteer','sports'];
 if(['member-home','member-card','member-join'].includes(current?.key))return ['member-home','member-card','session-volunteer','member-join'];
 if(current?.section==='organise')return ['how-it-works','club-admin','join','constitution'];
 if(current?.section==='join')return ['member-join','session-volunteer','facilities','grants'];
 return ['calendar','session-volunteer','sports'];
};
const footer=document.querySelector('footer');
if(footer&&here!=='alt-home.html'&&!document.querySelector('.sandy-footer-nav')){
 const related=matchKeys().filter(k=>k!==current?.key).map(k=>SITE_PAGES.find(p=>p.key===k)).filter(Boolean).slice(0,3);
 const compact=['alt-home.html','site-map.html'].includes(here);
 footer.querySelector('.footer-top')?.insertAdjacentHTML('beforebegin',`<section class="sandy-footer-nav" id="page-directory" aria-label="Explore Sandy"><div class="sandy-system-heading"><h2>${compact?'Keep exploring Sandy':'Where next?'}</h2><a href="/site-map.html${current?'#'+current.section:''}">Open the whole system map</a></div>${compact?'':`<nav class="sandy-related-grid" aria-label="Related pages">${related.map(relatedCard).join('')}</nav>`}${compact?'':`<h3>Explore the whole Sandy system</h3><nav class="sandy-doors" aria-label="Ways to explore Sandy">${doorCards()}</nav>`}<a class="sandy-footer-map-link" href="/site-map.html">All ${SITE_PAGES.length} pages, roles and jobs</a></section>`);
}

const form=document.querySelector('[data-map-controls]');
if(form){
 const search=form.querySelector('[name="q"]'),role=form.querySelector('[name="role"]'),status=document.querySelector('[data-map-status]'),empty=document.querySelector('[data-map-empty]');
 const params=new URLSearchParams(location.search);
 search.value=params.get('q')||'';
 if(Object.hasOwn(ROLE_LABELS,params.get('role')))role.value=params.get('role');
 const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const indexed=SITE_PAGES.map(p=>({p,node:document.querySelector(`[data-map-page="${p.key}"]`),text:norm([p.title,p.description,p.url,p.access,...p.jobs.flatMap(j=>[j.who,j.task]),...p.roles.map(r=>ROLE_LABELS[r])].join(' '))}));
 function filter(sync=true){
  const terms=norm(search.value).split(' ').filter(Boolean),chosen=role.value;let count=0;
  for(const {p,node,text}of indexed){const show=(!chosen||p.roles.includes(chosen))&&terms.every(t=>text.includes(t));if(node)node.hidden=!show;if(show)count++}
  document.querySelectorAll('[data-map-section]').forEach(s=>{s.hidden=!s.querySelector('[data-map-page]:not([hidden])')});
  status.textContent=`Showing ${count} of ${SITE_PAGES.length} pages${chosen?' involving '+ROLE_LABELS[chosen]:''}.`;
  empty.hidden=count!==0;
  document.querySelectorAll('[data-desk-roles]').forEach(d=>{d.hidden=Boolean(chosen)&&!d.dataset.deskRoles.split(' ').includes(chosen)});
  const deskCount=document.querySelectorAll('[data-desk-roles]:not([hidden])').length;
  document.querySelector('[data-desk-status]').textContent=chosen?`${deskCount} planning desks list this office. Desk access is separate from who leads each job.`:'29 planning desks. Shared access does not choose the person who leads each job.';
  if(sync){const u=new URL(location.href);search.value.trim()?u.searchParams.set('q',search.value.trim()):u.searchParams.delete('q');chosen?u.searchParams.set('role',chosen):u.searchParams.delete('role');history.replaceState(null,'',u.pathname+u.search+u.hash)}
 }
 form.addEventListener('submit',e=>{e.preventDefault();filter()});search.addEventListener('input',()=>filter());role.addEventListener('change',()=>filter());
 form.addEventListener('reset',()=>{queueMicrotask(()=>{search.value='';role.value='';filter();search.focus()})});
 addEventListener('popstate',()=>{const p=new URLSearchParams(location.search);search.value=p.get('q')||'';role.value=Object.hasOwn(ROLE_LABELS,p.get('role'))?p.get('role'):'';filter(false)});
 document.querySelectorAll('[data-role-filter]').forEach(a=>a.addEventListener('click',()=>{role.value=a.dataset.roleFilter;filter()}));
 filter(false);
}
