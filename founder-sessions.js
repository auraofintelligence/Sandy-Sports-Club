// Sandy Sports Sessions page: real sessions from the club calendar, and for the Webmaster (or the
// member-records committee) a planner to post a session on the day, call one off, and see who's free to help.
// Sessions are club announcements titled "Sandy Sports Session…", shown on the public calendar.
(()=>{
const $=id=>document.getElementById(id);
const PREFIX='Sandy Sports Session';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brisbaneToday=()=>new Date(Date.now()+36e6).toISOString().slice(0,10);
const api=async(path,body)=>{
 const r=await fetch(path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'That didn’t work ('+r.status+').');return d;
};
const isSession=e=>String(e.title||'').startsWith(PREFIX);
const day=iso=>{const d=new Date(iso+'T00:00:00');return {dow:d.toLocaleDateString('en-AU',{weekday:'short'}).toUpperCase(),n:d.getDate(),mon:d.toLocaleDateString('en-AU',{month:'short'}).toUpperCase(),long:d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'})}};
const card=(e,extra='')=>{const d=day(e.date||e.eventDate);
 return '<article class="cal-event"><div class="cal-date" aria-hidden="true"><span>'+d.dow+'</span><strong>'+d.n+'</strong><span>'+d.mon+'</span></div><div class="cal-body"><h4>'+esc(e.title)+'</h4>'+
  '<p class="cal-when">'+esc([d.long,e.time||e.eventTime,e.location].filter(Boolean).join(' · '))+'</p>'+(e.summary||e.body?'<p class="cal-sum">'+esc(e.summary||e.body)+'</p>':'')+
  '<p class="cal-tags"><span class="cal-tag cal-public">Open to everyone</span></p>'+extra+'</div></article>'};

// ---------- What everyone sees: real upcoming sessions ----------
async function showSessions(){
 const live=$('session-live'),examples=$('session-examples');if(!live)return;
 try{
  const {events=[]}=await api('/api/calendar');const list=events.filter(isSession);
  if(!list.length){live.hidden=true;examples.hidden=false;return}
  live.innerHTML=list.map(e=>card(e,'<p><a class="button small outline" href="/api/calendar.ics">Add the club calendar</a></p>')).join('');
  live.hidden=false;examples.hidden=true;
 }catch{live.hidden=true}
}

// ---------- Planner (Webmaster / member-records committee) ----------
let mine=[];
async function loadMine(){
 const {announcements=[]}=await api('/api/committee/announcements');const today=brisbaneToday();
 mine=announcements.filter(a=>a.title.startsWith(PREFIX)&&a.eventDate&&a.eventDate>=today).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
 const box=$('session-mine');
 box.innerHTML=mine.length?'<h3>Posted sessions</h3>'+mine.map(a=>{const c=a.counts||{going:0,maybe:0};
  return card(a,'<p class="planner-meta">'+(a.rsvp?c.going+' coming · '+c.maybe+' maybe':'No RSVPs')+(a.reach?' · '+a.reach+' members told':'')+'</p><p><button type="button" class="button small outline" data-calloff="'+esc(a.id)+'">Call it off</button></p>')}).join('')
  :'<p class="planner-meta">No sessions posted yet. When the conditions look good, post one above.</p>';
}
function planner(){
 const form=$('session-form'),msg=$('session-msg');
 form.elements.eventDate.value=brisbaneToday();form.elements.eventDate.min=brisbaneToday();
 const beach=form.elements.beach,other=form.elements.otherPlace;
 beach.addEventListener('change',()=>{other.hidden=beach.value!=='Other';other.required=!other.hidden});
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();const f=form.elements,btn=form.querySelector('button[type=submit]');btn.disabled=true;msg.textContent='Posting…';
  const extra=f.extra.value.trim(),place=f.beach.value==='Other'?f.otherPlace.value.trim():f.beach.value;
  try{
   await api('/api/committee/announcements',{action:'create',title:PREFIX+(extra?': '+extra:''),body:f.body.value.trim(),eventDate:f.eventDate.value,eventTime:f.eventTime.value.trim(),location:place,
    audience:'all',publicCalendar:true,rsvp:f.rsvp.checked});
   msg.textContent='Posted. It’s on the calendar and this page, and members who want updates get a heads-up.';
   f.extra.value='';await loadMine();await showSessions();
  }catch(e){msg.textContent=e.message}finally{btn.disabled=false}
 });
 $('session-mine').addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-calloff]');if(!b)return;
  if(!b.dataset.sure){b.dataset.sure='1';b.textContent='Sure? Call it off';return}
  b.disabled=true;
  try{const r=await api('/api/committee/announcements',{action:'archive',id:b.dataset.calloff});msg.textContent='Called off.'+(r.told?' '+r.told+' people who said they were coming have been told.':'');await loadMine();await showSessions()}
  catch(e){msg.textContent=e.message;b.disabled=false}
 });
 return loadMine();
}

// ---------- Volunteer availability from member profiles ----------
const SLOTS=[['Weekend morning','Weekend mornings'],['Weekend afternoon','Weekend arvos'],['Weekday morning','Weekday mornings'],['Weekday afternoon','Weekday arvos'],['Weekday evening','Weekday evenings'],['School holidays','School holidays'],['Occasional events','Now and then, for events']];
async function availability(){
 const {members=[]}=await api('/api/committee/member-profiles');
 const helpers=members.filter(m=>m.profile&&(m.profile.helping||[]).length);
 const name=m=>m.preferredName||m.name||m.username;
 const box=$('avail-live');
 const cards=SLOTS.map(([v,label])=>{const who=helpers.filter(m=>(m.profile.availability||[]).includes(v));
  const help=[...new Set(who.flatMap(m=>m.profile.helping))];
  return '<article class="avail-slot"><div><h3>'+label+'</h3><span>'+(who.length?esc(who.map(name).join(', ')):'Nobody yet')+'</span></div><p class="avail-count"><strong>'+who.length+'</strong> free</p>'+(help.length?'<p class="avail-help">'+esc(help.join(', '))+'</p>':'')+'</article>'}).join('');
 const unsure=helpers.filter(m=>!(m.profile.availability||[]).length);
 box.innerHTML='<p class="avail-head"><strong>From member profiles</strong><span class="planner-meta">'+helpers.length+' member'+(helpers.length===1?'':'s')+' keen to help'+(unsure.length?' · '+unsure.length+' haven’t said when':'')+'</span></p><div class="avail-board">'+cards+'</div>';
 box.hidden=false;$('avail-example').hidden=true;
}

(async()=>{
 showSessions();
 try{
  const s=await api('/api/session');const role=s?.identity?.role;
  if(!s.authenticated||s.viewContext!=='live'||!['webmaster','president','vice_president','secretary','assistant_secretary','treasurer'].includes(role))return;
  $('session-planner').hidden=false;
  await Promise.allSettled([planner(),availability()]);
 }catch{}
})();
})();
