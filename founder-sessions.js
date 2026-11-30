// Sandy Sports Sessions page (display): real upcoming sessions from the public club calendar,
// or a short note when none are posted. Sessions are posted from /session-builder.html.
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
 const live=$('session-live'),none=$('session-none');if(!live)return;
 try{
  const {events=[]}=await api('/api/calendar');const list=events.filter(isSession);
  if(!list.length){live.hidden=true;none.hidden=false;return}
  live.innerHTML=list.map(e=>card(e)).join('');
  live.hidden=false;none.hidden=true;
 }catch{live.hidden=true;none.hidden=false}
}

showSessions();
})();
