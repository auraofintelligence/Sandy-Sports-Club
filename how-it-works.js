// Public guide drawn from the existing draft roles, jobs and workflow catalogue.
import {ROLE_CARDS} from './site-map-data.js';
import {doorCards,esc} from './site-map-view.js';
import {OFFICES,ACCESS_GROUPS,ACCESS_SCHEDULE} from './studio/sandy-access.js';
import {ACTORS,MEMBER_TABS,WORKFLOWS} from './studio/sandy-processes.js';
import {DESKS} from './committee-desks.js';
const spriteIndex={public:6,member:4,guardian:6,filmMember:3,kitOwner:14,nominee:6,committee:13,webmaster:13,surveyReaders:13,volunteer:2,site:7,sponsor:15,staff:6,clubManager:13,eventsManager:7,dutyManager:14,payroll:15,provider:6,hirer:12,steward:8,officers:6,memberRecords:4,secretariat:13,safeguarding:6,people:6,money:15,allocators:13,accounts:14,president:6,vice_president:6,secretary:13,assistant_secretary:13,treasurer:15,cardHelper:4,worker:6};
export const sprite=who=>`<span class="ss-icon how-sprite ss-${spriteIndex[who]??13}" aria-hidden="true"></span>`;
export function actor(who){
 if(ACTORS[who])return {...ACTORS[who],detail:''};
 const s=ACCESS_SCHEDULE.find(x=>x.group===who);if(!s)throw Error('Unknown workflow actor '+who);
 return {label:s.title,kind:who==='officers'?'officer':'group',detail:ACCESS_GROUPS[who].map(r=>OFFICES[r]).join(', ')};
}
export function flowCards(flow){return flow.steps.map(([task,who],i)=>{const a=actor(who);return `<li class="how-step${i===0?' is-current':''}" data-flow-step="${i}" ${i===0?'aria-current="step"':''}><div class="how-step-head">${sprite(who)}<span>Step ${i+1} of ${flow.steps.length}</span></div><h3>${esc(task)}</h3><p class="how-person">${esc(a.label)}</p>${a.detail?`<details class="how-offices"><summary>Which offices?</summary><p>${esc(a.detail)}</p></details>`:''}</li>`}).join('')}
const formation=`<details class="how-formation" id="now-and-later"><summary>Now, founding meeting and handover</summary><div class="how-formation-grid"><article>${sprite('webmaster')}<h3>Now: preparation</h3><p>Luke Hayes, trading as Strange But True, prepares the site, draft rules and tools. The club is still a proposal.</p></article><article>${sprite('committee')}<h3>Founding meeting</h3><p>Members settle the rules and elect the first committee. Each agreed handover is recorded with its date.</p></article><article>${sprite('accounts')}<h3>Once the club forms</h3><p>The committee runs the club. The Webmaster maintains the site and acts on the agreed access schedule.</p></article></div></details>`;
function init(){
 const root=document.querySelector('[data-how-guide]');if(!root)return;
 const params=new URLSearchParams(location.search),flowSelect=root.querySelector('[name="process"]'),roleSelect=root.querySelector('[name="guide-role"]');
 const groupOf=key=>['joining','sessions','event','survey','safeguarding','kit'].includes(key)?'Taking part':(['story','broadcast','notice','newsletter','outreach'].includes(key)?'Stories & communication':(['hiring','roster','duty','pay','booking'].includes(key)?'Future clubhouse work':'Running the club'));
 flowSelect.innerHTML=[...new Set(WORKFLOWS.map(f=>groupOf(f.key)))].map(group=>`<optgroup label="${group}">${WORKFLOWS.filter(f=>groupOf(f.key)===group).map(f=>`<option value="${f.key}">${esc(f.title)}</option>`).join('')}</optgroup>`).join('');
 const requested=params.get('process')||(location.hash.startsWith('#flow-')?location.hash.slice(6):'sessions');flowSelect.value=WORKFLOWS.some(f=>f.key===requested)?requested:'sessions';
 roleSelect.innerHTML=ROLE_CARDS.map(r=>`<option value="${r.id}">${esc(r.title)}</option>`).join('');roleSelect.value=ROLE_CARDS.some(r=>r.id===params.get('role'))?params.get('role'):'member';
 const panels=['processes','roles','areas'];let step=0,activeFlow;
 function showPanel(name,sync=true){
  if(!panels.includes(name))name='processes';
  root.querySelectorAll('[data-how-tab]').forEach(b=>{const on=b.dataset.howTab===name;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});
  root.querySelectorAll('[data-how-panel]').forEach(p=>p.hidden=p.dataset.howPanel!==name);
  if(sync){const u=new URL(location.href);u.searchParams.set('view',name);history.replaceState(null,'',u.pathname+u.search+u.hash)}
 }
 function setStep(next){
  step=Math.max(0,Math.min(activeFlow.steps.length-1,next));
  root.querySelectorAll('[data-flow-step]').forEach((e,i)=>{e.classList.toggle('is-current',i===step);i===step?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current')});
  root.querySelector('[data-step-status]').textContent=`Step ${step+1} of ${activeFlow.steps.length}`;
  root.querySelector('[data-step-prev]').disabled=step===0;root.querySelector('[data-step-next]').disabled=step===activeFlow.steps.length-1;
 }
 function showFlow(sync=true){
  activeFlow=WORKFLOWS.find(f=>f.key===flowSelect.value);root.querySelector('[data-flow-title]').textContent=activeFlow.key==='sessions'?'Pop-up sessions':activeFlow.title;
  root.querySelector('[data-hw-flows]').innerHTML=flowCards(activeFlow);
  root.querySelector('[data-flow-overview]').innerHTML=activeFlow.steps.map(([task,who])=>`<li><strong>${esc(task)}</strong><span>${esc(actor(who).label)}</span></li>`).join('');setStep(0);
  if(sync){const u=new URL(location.href);u.searchParams.set('process',activeFlow.key);history.replaceState(null,'',u.pathname+u.search+u.hash)}
 }
 function showRole(sync=true){
  const r=ROLE_CARDS.find(r=>r.id===roleSelect.value);
  root.querySelector('[data-role-card]').innerHTML=`<article class="how-role-card"><div class="how-role-heading">${sprite(r.id)}<div><p class="how-role-type">${esc(r.type)}</p><h2>${esc(r.title)}</h2></div></div><ul>${r.jobs.map(j=>`<li>${esc(j)}</li>`).join('')}</ul><p>${esc(r.note)}</p><a href="/site-map.html?role=${r.id}#map-pages">Find this role’s pages</a></article>`;
  const access=ACCESS_SCHEDULE.filter(s=>ACCESS_GROUPS[s.group].includes(r.id));
  root.querySelector('[data-hw-access]').innerHTML=access.length?`<h3>Functions this office can open</h3><p>Access allows the office to help. A named person still leads each job.</p>${access.map(s=>`<details class="how-access-item"><summary>${sprite(s.group)}${esc(s.title)}</summary><p>${esc(s.does)}</p><p><strong>Authorised offices:</strong> ${esc(ACCESS_GROUPS[s.group].map(r=>OFFICES[r]).join(', '))}</p></details>`).join('')}`:'<p class="how-choice-note">This role uses its own account or an agreed activity appointment. It does not gain committee access by appearing in this guide.</p>';
  if(sync){const u=new URL(location.href);u.searchParams.set('role',r.id);history.replaceState(null,'',u.pathname+u.search+u.hash)}
 }
 root.querySelector('[data-hw-map]').innerHTML=`<nav class="sandy-doors how-area-doors" aria-label="Club areas">${doorCards(true)}</nav><div class="how-section-details"><details><summary>${sprite('public')}Public pages</summary><p>Explore activities, the proposal and public guides.</p><a href="/site-map.html">All pages in the visual map</a></details><details><summary>${sprite('member')}My Membership</summary><ul>${MEMBER_TABS.map(([,label,detail])=>`<li><strong>${esc(label)}</strong>: ${esc(detail)}</li>`).join('')}</ul><a href="/member-home.html">Open My Membership</a></details><details><summary>${sprite('officers')}Committee desks</summary><ul>${[...new Set(DESKS.map(d=>d.group))].map(g=>`<li><strong>${esc(g)}</strong>: ${esc(DESKS.filter(d=>d.group===g).map(d=>d.label).join(', '))}</li>`).join('')}</ul><a href="/club-admin.html">Open My Clubhouse</a></details></div>`;
 root.querySelector('[data-formation]').innerHTML=formation;
 root.querySelectorAll('[data-how-tab]').forEach(b=>{b.addEventListener('click',()=>showPanel(b.dataset.howTab));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const at=panels.indexOf(b.dataset.howTab),next=e.key==='Home'?0:e.key==='End'?2:(at+(e.key==='ArrowRight'?1:2))%3;showPanel(panels[next]);root.querySelector(`[data-how-tab="${panels[next]}"]`).focus()})});
 flowSelect.addEventListener('change',()=>showFlow());roleSelect.addEventListener('change',()=>showRole());
 root.querySelector('[data-step-prev]').addEventListener('click',()=>setStep(step-1));root.querySelector('[data-step-next]').addEventListener('click',()=>setStep(step+1));
 showFlow(false);showRole(false);showPanel(params.get('view')||(params.has('role')?'roles':'processes'),false);
}
if(typeof document!=='undefined')init();
