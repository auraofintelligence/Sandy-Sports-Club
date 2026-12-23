// Session builder (Webmaster): conditions and who's free for the next 3 days, presets, posting by shift,
// players vs volunteers on each session, change or call off (people affected are told), ready-to-paste posts,
// volunteers' offers, and the switch that makes the visitor Sessions page public.
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date(Date.now()+36e6).toISOString().slice(0,10);
const dayLabel=(d,long)=>new Date(d+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:long?'long':'short',day:'numeric',month:long?'long':'short',timeZone:'UTC'});
const clock=iso=>iso?new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Brisbane',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(iso)).replace(' ',''):'';
const api=async(path,body)=>{
 const r=await fetch(path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'That didn’t work ('+r.status+').');return d;
};
const say=t=>{$('session-msg').textContent=t};
let data=null,outlook=null,offerInUse='';

// ---------- Desk: tiles switch frames; the frame is kept in the address (#post, #outreach…) ----------
const FRAMES=[...document.querySelectorAll('[data-frame]')].map(x=>x.dataset.frame);
function frame(name,focus){
 if(!FRAMES.includes(name))name='conditions';
 for(const el of document.querySelectorAll('[data-frame]'))el.hidden=el.dataset.frame!==name;
 for(const b of document.querySelectorAll('[data-frame-tab]'))b.setAttribute('aria-selected',String(b.dataset.frameTab===name));
 if(location.hash.slice(1)!==name)history.replaceState(null,'','#'+name);
 if(focus)document.querySelector('.desk-tiles').scrollIntoView({behavior:'smooth',block:'start'});
}
document.querySelector('.desk-tiles').addEventListener('click',ev=>{const b=ev.target.closest('[data-frame-tab]');if(b)frame(b.dataset.frameTab)});
addEventListener('hashchange',()=>frame(location.hash.slice(1)));
frame(location.hash.slice(1));
const counts=()=>{const set=(k,n)=>{const el=document.querySelector('[data-count="'+k+'"]');if(el)el.textContent=n?String(n):''};set('posted',data?.sessions.length);set('offers',data?.offers.length)};

// ---------- Sprites and small visuals (from the PLFC Clubhouse fishing board, tweaked for the beach) ----------
const weatherCell=code=>!Number.isFinite(code)?2:code>=95?4:code>=51?3:code>=3?2:code>=1?1:0;
const weatherArt=code=>'<span class="cond-art weather-art ws-'+weatherCell(code)+'" aria-hidden="true"></span>';
const beachArt=n=>'<span class="cond-art beach-art bc-'+n+'" aria-hidden="true"></span>';
const compass=d=>Number.isFinite(d)?['N','NE','E','SE','S','SW','W','NW'][Math.round(d/45)%8]:'';
const weatherLabel=c=>!Number.isFinite(c)?'':c===0?'Clear':c<3?'Sun and cloud':c<45?'Cloudy':c<50?'Fog':c<70?'Rain':c<80?'Wintry':c<95?'Showers':'Storms';
// Moon phase from the mean synodic month (good enough for planning a sunset session).
function moon(date){const days=(Date.parse(date+'T12:00:00+10:00')-Date.UTC(2000,0,6,18,14))/864e5,age=((days%29.530588)+29.530588)%29.530588,angle=age/29.530588*360;
 const names=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];return {angle,name:names[Math.floor((angle+22.5)/45)%8]}}
function moonSvg(angle){const a=((angle%360)+360)%360,c=Math.cos(a*Math.PI/180),s=a<180?1:0,back=a<180?(c>=0?0:1):(c>=0?1:0);
 return '<svg class="moon" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#2c7070"/><path d="M50 3 A47 47 0 0 '+s+' 50 97 A'+Math.max(.01,Math.abs(c)*47)+' 47 0 0 '+back+' 50 3Z" fill="#f1dc9c"/></svg>'}

// ---------- Outlook: conditions per shift, tides, sun, moon, who's free, what's posted ----------
function renderOutlook(){
 const box=$('outlook-days');
 if(!outlook||!data){return}
 const shifts=Object.values(data.shifts);
 box.innerHTML=outlook.days.map(d=>{const m=moon(d.date),posted=data.sessions.filter(s=>s.date===d.date),free=data.free[d.date]||{};
  const tides=d.tides.map(t=>'<span class="tide-chip '+t.type+'">'+(t.type==='high'?'High':'Low')+' '+esc(clock(t.time))+' · '+t.height.toFixed(1)+'m</span>').join('');
  return '<article class="outlook-day"><header><h3>'+esc(dayLabel(d.date))+'</h3><span class="sun-chip">'+beachArt(0)+'↑'+esc(clock(d.sunrise))+' ↓'+esc(clock(d.sunset))+'</span><span class="moon-chip" title="'+esc(m.name)+'">'+moonSvg(m.angle)+esc(m.name)+'</span></header>'+
   '<div class="tide-row">'+beachArt(2)+(tides||'<span class="planner-meta">No tide reference</span>')+'</div>'+
   '<div class="shift-rows">'+shifts.map(s=>{const c=d.shifts[s.key],on=posted.find(p=>p.shift===s.key),who=free[s.key]||[];
    return '<div class="shift-row'+(on?' posted':'')+'"><strong class="shift-name">'+esc(s.label)+'</strong>'+
     (c?weatherArt(c.code)+'<span class="shift-wx"><b>'+Math.round(c.temp)+'°</b> '+esc(weatherLabel(c.code))+'<br><small>Wind '+Math.round(c.wind)+' km/h '+compass(c.dir)+', gusts '+Math.round(c.gust)+' · Rain '+Math.round(c.rain)+'%'+(c.uv!==null?' · UV '+Math.round(c.uv):'')+(c.wave!==null?' · Waves '+c.wave.toFixed(1)+'m':'')+'</small></span>':'<span class="shift-wx planner-meta">No forecast</span>')+
     '<span class="shift-free">'+(who.length?'<b>'+who.length+' free</b><small>'+esc(who.join(', '))+'</small>':'<small>Nobody free yet</small>')+'</span>'+
     (on?'<span class="posted-chip">Posted · '+esc(on.location)+'</span>':'<button type="button" class="button small outline" data-plan="'+d.date+'|'+s.key+'">Post this</button>')+'</div>'}).join('')+'</div></article>'}).join('');
 $('outlook-notes').innerHTML=(outlook.notes||[]).map(n=>'<p>'+esc(n)+'</p>').join('')+'<p><a href="'+esc(outlook.warningsUrl)+'" target="_blank" rel="noopener">BOM warnings</a> · <a href="'+esc(outlook.radarUrl)+'" target="_blank" rel="noopener">Rain radar</a> · Data: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0), <a href="https://www.msq.qld.gov.au/tides/open-data" target="_blank" rel="noopener">Maritime Safety Queensland</a> (CC BY 4.0).</p>';
}
// Who's free over the next 2 weeks, from volunteers' own "I'm free" taps, so sessions can be planned around them.
function renderFree(){
 const box=$('free-ahead');if(!box||!data)return;
 const shifts=Object.entries(data.shifts),days=[...Array(14)].map((_,i)=>new Date(Date.parse(today()+'T00:00:00Z')+i*864e5).toISOString().slice(0,10));
 const withPeople=days.filter(d=>Object.values(data.free[d]||{}).some(w=>w.length));
 if(!withPeople.length){box.innerHTML='<p class="planner-meta">Nobody has tapped a free day yet. Ask volunteers to open Volunteer at a session and tap when they’re free.</p>';return}
 box.innerHTML='<ul class="free-list">'+withPeople.map(d=>{const free=data.free[d]||{},posted=data.sessions.filter(s=>s.date===d);
  return '<li><strong>'+esc(dayLabel(d,true))+'</strong>'+shifts.filter(([k])=>(free[k]||[]).length).map(([k,sh])=>{const who=free[k],on=posted.find(p=>p.shift===k);
   return '<div class="free-shift"><span><b>'+esc(sh.label)+':</b> '+esc(who.join(', '))+' <small>('+who.length+' free)</small></span>'+
    (on?'<span class="posted-chip">Posted</span>':'<button type="button" class="button small outline" data-plan="'+d+'|'+k+'">Post this</button>')+'</div>'}).join('')+'</li>'}).join('')+'</ul>'+
  '<p class="planner-meta">'+(14-withPeople.length)+' other day'+(14-withPeople.length===1?'':'s')+' in the next 2 weeks with nobody free yet.</p>';
}
// Members' usual pattern from their profiles, grouped by time of week.
function renderUsual(){
 const box=$('usual-free');if(!box||!data)return;const usual=data.usual||[];
 if(!usual.length){box.innerHTML='<p class="planner-meta">No one has filled in “When I’m free” or “I can help with” on their profile yet.</p>';return}
 const groups=new Map();for(const u of usual)for(const a of u.availability)(groups.get(a)||groups.set(a,[]).get(a)).push(u.name);
 const helpers=usual.filter(u=>u.helping.length);
 box.innerHTML=(groups.size?'<ul class="free-list">'+[...groups].map(([a,names])=>'<li><strong>'+esc(a)+'</strong><div class="free-shift"><span>'+esc(names.join(', '))+' <small>('+names.length+')</small></span></div></li>').join('')+'</ul>':'')+
  (helpers.length?'<p class="planner-meta"><b>Can help with:</b> '+helpers.map(u=>esc(u.name)+' ('+esc(u.helping.join(', '))+')').join('; ')+'</p>':'');
}
function renderWhatsapp(){const f=$('whatsapp-form');if(f&&data&&document.activeElement!==f.elements.url)f.elements.url.value=data.whatsapp||''}
$('whatsapp-form')?.addEventListener('submit',async ev=>{ev.preventDefault();const f=ev.target,out=$('whatsapp-status');
 try{const r=await api('/api/committee/sessions',{action:'whatsapp',url:f.elements.url.value.trim()});data.whatsapp=r.whatsapp;out.textContent=r.whatsapp?'Saved. Members can now see the Join the WhatsApp group button.':'Link removed. The button is hidden.'}
 catch(e){out.textContent=e.message}});
async function loadOutlook(){
 try{outlook=await api('/api/conditions?place='+encodeURIComponent($('outlook-place').value));renderOutlook()}
 catch(e){$('outlook-days').innerHTML='<p class="planner-meta">The forecast didn’t load: '+esc(e.message)+'</p>'}
}
$('outlook-place').addEventListener('change',loadOutlook);
for(const id of ['outlook-days','free-ahead'])$(id).addEventListener('click',ev=>{
 const b=ev.target.closest('[data-plan]');if(!b)return;const [date,shift]=b.dataset.plan.split('|'),f=$('session-form').elements;
 f.eventDate.value=date;for(const x of f.shift)x.checked=x.value===shift;say('Ready to post a '+data.shifts[shift].label.toLowerCase()+' session for '+dayLabel(date)+'. Pick the beach and hit Post.');
 frame('post',true);
});

// ---------- Public switch ----------
function renderSwitch(){
 const on=data.public;
 $('public-switch').innerHTML='<p><strong>Public Sessions page:</strong> '+(on?'on. Anyone can open it.':'off. Only you can open it. The home page still shows posted sessions.')+'</p>'+
  (data.publicLocked?'<p class="planner-meta">Switched on in Cloudflare settings, so it can’t be turned off here.</p>':'<button type="button" class="button small '+(on?'outline':'coral')+'" data-public="'+(!on)+'">'+(on?'Make it private again':'Make it public')+'</button>');
}
$('public-switch').addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-public]');if(!b)return;
 if(b.dataset.public==='true'&&!b.dataset.sure){b.dataset.sure='1';b.textContent='Sure? Anyone will be able to see it';return}
 b.disabled=true;try{const r=await api('/api/committee/sessions',{action:'public',on:b.dataset.public==='true'});data.public=r.public;renderSwitch()}catch(e){b.disabled=false;b.textContent=e.message}
});

// ---------- Presets ----------
function renderPresets(){
 $('presets').innerHTML=data.presets.length?'<span class="planner-meta">Presets:</span> '+data.presets.map(p=>'<span class="preset"><button type="button" class="button small outline" data-preset="'+esc(p.id)+'">'+esc(p.label)+'</button><button type="button" class="link-button" data-unpreset="'+esc(p.id)+'" aria-label="Remove '+esc(p.label)+'">×</button></span>').join(''):'<span class="planner-meta">Save the setups you use most as presets, then it’s one tap and Post.</span>';
}
$('presets').addEventListener('click',async ev=>{
 const use=ev.target.closest('[data-preset]'),del=ev.target.closest('[data-unpreset]');
 if(use){const p=data.presets.find(x=>x.id===use.dataset.preset),f=$('session-form').elements;
  if(!f.eventDate.value||f.eventDate.value<today())f.eventDate.value=today();
  for(const x of f.shift)x.checked=x.value===p.shift;setBeach(p.location);f.eventTime.value=p.time;if(p.body)f.body.value=p.body;say(p.label+' loaded. Check the date, then Post.')}
 if(del){if(!del.dataset.sure){del.dataset.sure='1';del.textContent='Remove?';return}await api('/api/committee/sessions',{action:'unpreset',presetId:del.dataset.unpreset});await load()}
});
$('save-preset').addEventListener('click',async()=>{
 const f=$('session-form').elements,shift=[...f.shift].find(x=>x.checked)?.value||'afternoon',where=place();
 const label=(where.split(' ')[0]+' · '+data.shifts[shift].label);
 try{await api('/api/committee/sessions',{action:'preset',label,shift,time:f.eventTime.value,location:where,body:f.body.value});say('Saved "'+label+'" as a preset.');await load()}catch(e){say(e.message)}
});

// ---------- Post ----------
const form=$('session-form');
function setBeach(name){const f=form.elements,known=[...f.beach.options].some(o=>o.value===name);f.beach.value=known?name:'Other';f.otherPlace.hidden=known;f.otherPlace.value=known?'':name}
const place=()=>form.elements.beach.value==='Other'?form.elements.otherPlace.value.trim():form.elements.beach.value;
form.elements.eventDate.value=today();form.elements.eventDate.min=today();
form.elements.beach.addEventListener('change',()=>setBeach(form.elements.beach.value==='Other'?'':form.elements.beach.value));
form.addEventListener('submit',async ev=>{
 ev.preventDefault();const f=form.elements,btn=form.querySelector('button[type=submit]'),shifts=[...f.shift].filter(x=>x.checked).map(x=>x.value);
 if(!shifts.length){say('Tick at least one shift.');return}
 btn.disabled=true;say('Posting…');
 try{
  const r=await api('/api/committee/sessions',{action:'post',date:f.eventDate.value,shifts,time:shifts.length===1?f.eventTime.value.trim():'',location:place(),name:f.extra.value.trim(),body:f.body.value.trim(),offerId:offerInUse});
  offerInUse='';f.extra.value='';say('Posted. It’s on the home page and the calendar'+(r.reach?', and '+r.reach+' members got a heads-up':'')+'. Make the posts from Posted.');await load();
 }catch(e){say(e.message)}finally{btn.disabled=false}
});

// ---------- Posted sessions: players, volunteers, change, call off, social posts ----------
function renderMine(){
 const box=$('session-mine');
 if(!data.sessions.length){box.innerHTML='<p class="planner-meta">Nothing posted. When the conditions look good, post one above.</p>';return}
 box.innerHTML=data.sessions.map(s=>'<article class="posted-card" data-id="'+esc(s.id)+'"><header><h3>'+esc(dayLabel(s.date)+' · '+s.shiftLabel+(s.name?': '+s.name:''))+'</h3><p class="cal-when">'+esc(s.time+' · '+s.location)+'</p></header>'+
  '<div class="who-split"><div><h4>Coming to play</h4><p><b>'+s.players.going+'</b> coming · '+s.players.maybe+' maybe'+(s.players.kids?' · '+s.players.kids+' kids':'')+'</p><p class="planner-meta">Members reply in My Clubhouse. Anyone can just turn up.</p></div>'+
  '<div><h4>Volunteers helping</h4>'+(s.helpers.length?'<ul class="helper-list">'+s.helpers.map(h=>'<li><strong>'+esc(h.name)+'</strong> · '+esc(h.roles.join(', '))+(h.note?' · <em>'+esc(h.note)+'</em>':'')+'</li>').join('')+'</ul>':'<p class="planner-meta">No volunteers yet.</p>')+'</div></div>'+
  '<p class="posted-actions"><button type="button" class="button small outline" data-change>Change it</button> <button type="button" class="button small outline" data-calloff>Call it off</button> <button type="button" class="button small coral" data-make-posts>Make posts</button></p>'+
  '<form class="change-form planner-form" hidden><label>Date<input type="date" name="date" value="'+esc(s.date)+'" min="'+today()+'"></label><label>Shift<select name="shift">'+Object.values(data.shifts).map(x=>'<option value="'+x.key+'"'+(x.key===s.shift?' selected':'')+'>'+esc(x.label)+'</option>').join('')+'</select></label>'+
  '<label>Time<input name="time" maxlength="40" value="'+esc(s.time)+'"></label><label>Where<input name="location" maxlength="140" value="'+esc(s.location)+'"></label>'+
  '<p class="planner-wide"><button type="submit" class="button small coral">Save and tell people</button> <span class="planner-meta">Players who said they’re coming and the volunteers get a “Change” email.</span></p></form></article>').join('');
}
$('session-mine').addEventListener('click',async ev=>{
 const card=ev.target.closest('.posted-card');if(!card)return;const id=card.dataset.id;
 if(ev.target.closest('[data-change]'))card.querySelector('.change-form').hidden^=1;
 if(ev.target.closest('[data-make-posts]')){frame('posts',true);dispatchEvent(new CustomEvent('sandy:post-for',{detail:id}))}
 const off=ev.target.closest('[data-calloff]');
 if(off){if(!off.dataset.sure){off.dataset.sure='1';off.textContent='Sure? Call it off';return}
  off.disabled=true;try{const r=await api('/api/committee/sessions',{action:'calloff',id});say('Called off.'+(r.told?' '+r.told+(r.told===1?' person has':' people have')+' been told.':''));await load()}catch(e){say(e.message);off.disabled=false}}
});
$('session-mine').addEventListener('submit',async ev=>{
 const f=ev.target.closest('.change-form');if(!f)return;ev.preventDefault();const id=f.closest('.posted-card').dataset.id;
 try{const r=await api('/api/committee/sessions',{action:'change',id,date:f.elements.date.value,shift:f.elements.shift.value,time:f.elements.time.value,location:f.elements.location.value});
  say('Changed.'+(r.told?' '+r.told+(r.told===1?' person has':' people have')+' been told.':''));await load()}catch(e){say(e.message)}
});

// ---------- Offers from volunteers ----------
function renderOffers(){
 $('session-offers').innerHTML=data.offers.length?data.offers.map(o=>'<article class="offer-card"><h3>'+esc(o.name)+'</h3><p class="cal-when">'+esc([dayLabel(o.date),data.shifts[o.shift]?.label,o.time,o.location].filter(Boolean).join(' · '))+'</p>'+
  (o.roles.length?'<p>Could do: '+esc(o.roles.join(', '))+'</p>':'')+(o.note?'<p><em>'+esc(o.note)+'</em></p>':'')+
  '<p><button type="button" class="button small coral" data-use-offer="'+esc(o.id)+'">Use this</button> <button type="button" class="button small outline" data-decline-offer="'+esc(o.id)+'">Not this time</button></p></article>').join('')
  :'<p class="planner-meta">No offers yet. Volunteers can offer to run a session from the Volunteer page.</p>';
}
$('session-offers').addEventListener('click',async ev=>{
 const use=ev.target.closest('[data-use-offer]'),no=ev.target.closest('[data-decline-offer]');
 if(use){const o=data.offers.find(x=>x.id===use.dataset.useOffer),f=form.elements;f.eventDate.value=o.date;for(const x of f.shift)x.checked=x.value===o.shift;f.eventTime.value=o.time;setBeach(o.location);
  offerInUse=o.id;say('Using '+o.name+'’s offer. Check the details, then Post.');frame('post',true)}
 if(no){no.disabled=true;try{await api('/api/committee/sessions',{action:'decline',offerId:no.dataset.declineOffer});await load()}catch(e){say(e.message);no.disabled=false}}
});

async function load(){
 try{data=await api('/api/committee/sessions');renderSwitch();renderPresets();renderMine();renderOffers();renderOutlook();renderFree();renderUsual();renderWhatsapp();counts();dispatchEvent(new Event('sandy:sessions-changed'))}
 catch(e){say(e.message)}
}
load().then(loadOutlook);
})();
