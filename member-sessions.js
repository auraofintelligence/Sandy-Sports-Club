// Volunteer page: volunteers say which shifts they're free, put their hand up to help at a posted
// session (by job), or offer to run one. Playing is separate: members RSVP in My Clubhouse › What's on.
(()=>{
const $=id=>document.getElementById(id);
if(!$('member-sessions-list'))return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date(Date.now()+36e6).toISOString().slice(0,10);
const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const dayLabel=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const api=async(body)=>{
 const r=await fetch('/api/member/sessions',{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.error||'That didn’t work.'),{status:r.status});return d;
};
const ticks=(roles,chosen=[])=>roles.map(r=>'<label class="session-role"><input type="checkbox" name="roles" value="'+esc(r)+'"'+(chosen.includes(r)?' checked':'')+'> '+esc(r)+'</label>').join('');
let data=null;

function freeGrid(){
 const shifts=Object.values(data.shifts),rows=[];
 for(let i=0;i<14;i++){const d=addDays(today(),i),mine=data.free[d]||[],weekend=[0,6].includes(new Date(d+'T00:00:00Z').getUTCDay());
  rows.push('<div class="free-day'+(weekend?' weekend':'')+'"><strong>'+esc(dayLabel(d))+'</strong>'+shifts.map(s=>'<button type="button" class="free-chip'+(mine.includes(s.key)?' on':'')+'" aria-pressed="'+mine.includes(s.key)+'" data-free-date="'+d+'" data-free-shift="'+s.key+'">'+esc(s.label)+'</button>').join('')+'</div>')}
 $('free-grid').innerHTML=rows.join('');
}
function sessions(){
 const list=$('member-sessions-list');
 list.innerHTML=data.sessions.length?data.sessions.map(s=>{const mine=s.myHelp;
  return '<form class="session-help" data-session="'+esc(s.id)+'"><h3>'+esc(s.shiftLabel+' session'+(s.name?': '+s.name:''))+'</h3><p class="cal-when">'+esc([dayLabel(s.date),s.time,s.location].filter(Boolean).join(' · '))+'</p>'+
   '<p class="session-hint">'+(mine?'You’re down to help. Thanks!':'What could you do?')+(s.helpers?' '+s.helpers+' volunteer'+(s.helpers===1?'':'s')+' so far.':'')+'</p>'+
   '<div class="session-roles">'+ticks(data.roles,mine?.roles||[])+'</div>'+
   '<label>Note<input name="note" maxlength="300" value="'+esc(mine?.note||'')+'" placeholder="Can stay till pack-down"></label>'+
   '<p><button type="submit" class="button small coral">'+(mine?'Update':'I’ll help')+'</button>'+(mine?' <button type="button" class="link-button" data-cant>I can’t make it now</button>':'')+' <span role="status" class="planner-meta"></span></p></form>'}).join('')
  :'<p class="session-none">No sessions posted right now. Tap when you’re free above, and the Webmaster can plan around you.</p>';
}
function offers(){
 const sel=document.querySelector('#member-offer-form [name=beach]');
 if(!sel.options.length)sel.innerHTML=[...data.beaches,'Other'].map(b=>'<option>'+esc(b)+'</option>').join('');
 const box=document.querySelector('#member-offer-form [data-roles]');if(!box.childElementCount)box.innerHTML=ticks(data.roles);
 $('member-offers').innerHTML=data.offers.length?'<h3>Your offers</h3>'+data.offers.map(o=>'<p class="session-offer"><strong>'+esc([dayLabel(o.date),data.shifts[o.shift]?.label,o.location].filter(Boolean).join(' · '))+'</strong> · '+(o.state==='posted'?'Posted, thank you!':'Waiting on the Webmaster')+
  (o.state==='open'?' <button type="button" class="link-button" data-withdraw="'+esc(o.id)+'">Withdraw</button>':'')+'</p>').join(''):'';
}
async function load(){
 try{data=await api();$('vol-signin').hidden=true;{const w=$('vol-whatsapp');if(w&&data.whatsapp){w.href=data.whatsapp;w.hidden=false}}freeGrid();sessions();offers()}
 catch(e){
  const msg=e.status===401||e.status===403?'<a href="/club-login.html?next=/session-volunteer.html">Sign in</a> or <a href="/join.html">join free</a> to volunteer.':esc(e.message);
  $('vol-signin').innerHTML=msg;$('vol-signin').hidden=false;
  for(const id of ['vol-free','vol-sessions','member-offer'])$(id).hidden=true;
 }
}
$('free-grid').addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-free-date]');if(!b)return;
 const d=b.dataset.freeDate,cur=new Set(data.free[d]||[]);cur.has(b.dataset.freeShift)?cur.delete(b.dataset.freeShift):cur.add(b.dataset.freeShift);
 b.disabled=true;
 try{const r=await api({action:'free',date:d,shifts:[...cur]});data.free[d]=r.shifts;freeGrid()}catch(e){b.disabled=false;b.title=e.message}
});
$('member-sessions-list').addEventListener('submit',async ev=>{
 const f=ev.target.closest('form[data-session]');if(!f)return;ev.preventDefault();
 const out=f.querySelector('[role=status]'),pick=[...f.querySelectorAll('input[name=roles]:checked')].map(x=>x.value);
 if(!pick.length){out.textContent='Tick at least one thing you could do.';return}
 try{await api({action:'help',sessionId:f.dataset.session,roles:pick,note:f.elements.note.value});await load()}catch(e){out.textContent=e.message}
});
$('member-sessions-list').addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-cant]');if(!b)return;const f=b.closest('form');
 try{await api({action:'help',sessionId:f.dataset.session,roles:[]});await load()}catch(e){f.querySelector('[role=status]').textContent=e.message}
});
const form=$('member-offer-form');
form.elements.date.min=today();
form.elements.beach.addEventListener('change',()=>{const o=form.elements.otherPlace;o.hidden=form.elements.beach.value!=='Other';o.required=!o.hidden});
form.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=form.elements,out=$('member-offer-status');
 try{
  await api({action:'offer',date:f.date.value,shift:f.shift.value,time:f.time.value,location:f.beach.value==='Other'?f.otherPlace.value:f.beach.value,
   roles:[...form.querySelectorAll('input[name=roles]:checked')].map(x=>x.value),note:f.note.value});
  out.textContent='Sent. The Webmaster will post it if the conditions line up.';form.reset();await load();
 }catch(e){out.textContent=e.message}
});
$('member-offers').addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-withdraw]');if(!b)return;
 try{await api({action:'withdraw',offerId:b.dataset.withdraw});await load()}catch(e){$('member-offer-status').textContent=e.message}
});
load();
})();
