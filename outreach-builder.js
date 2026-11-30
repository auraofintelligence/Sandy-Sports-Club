// Session builder › Post builder and Outreach builder.
// Built for speed on the beach: one tap per step, facts (date, time, beach, sunset, forecast, school
// holidays) come from the records rather than being retyped, anything missing is flagged and holds the
// Copy buttons back, and every channel is written at once. Outreach keeps a contact list with
// "last sent" so nobody gets the same ask twice. Nothing is sent from here.
import {islandDates} from '/island-dates.js';
const $=id=>document.getElementById(id);
if($('pb')){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SITE='sandysportsclub.com';
const today=()=>new Date(Date.now()+36e6).toISOString().slice(0,10);
const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const longDay=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const shortDay=d=>d===today()?'Today':d===addDays(today(),1)?'Tomorrow':new Date(d+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const dayWord=d=>d===today()?'today':d===addDays(today(),1)?'tomorrow':'on '+longDay(d);
const clock=iso=>iso?new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Brisbane',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(iso)).replace(' ',''):'';
const api=async(path,body)=>{const r=await fetch(path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'That didn’t work.');return d};
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('sandy-builder-'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('sandy-builder-'+k,JSON.stringify(v))}catch{}}};

// ---------- Local knowledge: beaches, places, words ----------
const PLACE={'Cylinder Beach':'point-lookout','Home Beach':'point-lookout','Main Beach':'point-lookout','Frenchmans Beach':'point-lookout','Flinders Beach':'flinders','Amity Point':'amity','Dunwich':'dunwich'};
const TOWN={'point-lookout':'Point Lookout',flinders:'Flinders Beach',amity:'Amity Point',dunwich:'Dunwich'};
const TAG={'point-lookout':'PointLookout',amity:'AmityPoint',dunwich:'Dunwich',flinders:'FlindersBeach'};
const BEACHES=Object.keys(PLACE);
const where=loc=>PLACE[loc]==='point-lookout'?loc+', Point Lookout':loc;
const getThere={'point-lookout':'Coming over on the ferry? The island bus runs from Dunwich to Point Lookout.',amity:'Coming over on the ferry? The island bus runs from Dunwich to Amity Point.'};
const windWords=k=>k<12?'light':k<20?'gentle':k<29?'moderate':k<39?'fresh':'strong';
const windFrom=d=>['northerly','north-easterly','easterly','south-easterly','southerly','south-westerly','westerly','north-westerly'][Math.round(d/45)%8];
let sessions=[],forecasts={},contacts=[];

// ---------- Pick rows: one pressed button per row ----------
const keyOf=b=>Object.values(b.dataset)[0];
function pickRow(row,value){for(const b of row.querySelectorAll('.pick'))b.setAttribute('aria-pressed',String(keyOf(b)===value))}
const picked=row=>{const b=row.querySelector('.pick[aria-pressed=true]');return b?keyOf(b):''};
function sessionChips(row,{optional,label='No particular session'}){
 const cur=picked(row);
 row.innerHTML=sessions.map(s=>'<button type="button" class="pick" data-sid="'+esc(s.id)+'" aria-pressed="false"><b>'+esc(shortDay(s.date)+' · '+s.shiftLabel)+'</b><small>'+esc(s.time+' · '+s.location)+'</small></button>').join('')+
  (optional?'<button type="button" class="pick" data-sid="none" aria-pressed="false">'+esc(label)+'</button>':'')+
  (!sessions.length?'<span class="planner-meta">No sessions posted yet. <a href="#post">Post one</a> first'+(optional?', or carry on without one.':'.')+'</span>':'');
 pickRow(row,cur&&(cur==='none'&&optional||sessions.some(s=>s.id===cur))?cur:sessions[0]?.id||(optional?'none':''));
}
const sessionOf=row=>sessions.find(s=>s.id===picked(row))||null;

// ---------- Facts for a session: forecast, sunset, tide, holidays, getting there ----------
async function forecastFor(loc){const key=PLACE[loc];if(!key||key in forecasts)return;forecasts[key]=null;try{forecasts[key]=await api('/api/conditions?place='+key)}catch{}}
function factsFor(s){
 const out={heads:[]},key=PLACE[s.location],fc=forecasts[key],day=fc?.days?.find(d=>d.date===s.date),c=day?.shifts?.[s.shift];
 if(c&&Number.isFinite(c.temp))out.weather='Looking like '+Math.round(c.temp)+'° with a '+windWords(c.wind)+' '+windFrom(c.dir)+(c.rain>=40?', and a chance of a shower':'')+'.';
 if(s.shift==='afternoon'&&day?.sunset)out.sunset='Sunset’s at '+clock(day.sunset)+'.';
 const win={morning:[5,11],midday:[10,15],afternoon:[13,20]}[s.shift],hr=t=>new Date(Date.parse(t.time)+36e6).getUTCHours();
 const low=(day?.tides||[]).find(t=>t.type==='low'&&hr(t)>=win[0]&&hr(t)<=win[1]);if(low)out.tide='Low tide around '+clock(low.time)+'.';
 const hol=islandDates(s.date,s.date),qld=hol.some(x=>x.kind==='school'&&x.where==='qld'),nsw=hol.some(x=>x.kind==='school'&&x.where==='nsw'),pub=hol.some(x=>x.kind==='public');
 if(qld||nsw)out.holidays=(qld&&nsw?'Queensland and New South Wales':qld?'Queensland':'New South Wales')+' school holidays are on, so bring the kids.';
 else if(pub)out.holidays='It’s a public holiday, so come down for a hit.';
 if(getThere[key])out.travel=getThere[key];
 if(c){if(c.gust>=45)out.heads.push('Gusts to '+Math.round(c.gust)+' km/h forecast for that shift.');if(c.rain>=60)out.heads.push(Math.round(c.rain)+'% chance of rain that shift.');if(c.uv>=11)out.heads.push('UV '+Math.round(c.uv)+', extreme. Shade and water at the stall.')}
 return out;
}
const ADD_LABELS={weather:'Forecast',sunset:'Sunset',tide:'Low tide',holidays:'Holidays',travel:'Getting there'};

// ================= POST BUILDER =================
const pb=$('pb');
const pbVal=n=>(pb.querySelector('[name='+n+']')?.value||'').trim();
const NEEDS_SESSION={session:'required',volunteers:'optional',chipin:'optional'};
let adds=store.get('adds',{weather:true,sunset:true,tide:false,holidays:true,travel:false});
const pbType=()=>picked($('pb-type'))||'session';
function buildPost(){
 const type=pbType(),need=NEEDS_SESSION[type];
 $('pb-step-session').hidden=!need;
 for(const el of pb.querySelectorAll('[data-for]'))el.hidden=!el.dataset.for.split(' ').includes(type);
 $('pb-step-details').querySelector('.flow-fields').classList.toggle('only-extra',type==='session');
 const s=need?sessionOf($('pb-sessions')):null,f=s?factsFor(s):{heads:[]};
 const avail=type==='session'?Object.keys(ADD_LABELS).filter(k=>f[k]):[];
 $('pb-step-adds').hidden=!avail.length;
 $('pb-adds').innerHTML=avail.map(k=>'<label class="add'+(adds[k]?' on':'')+'"><input type="checkbox" data-add="'+k+'"'+(adds[k]?' checked':'')+'><b>'+ADD_LABELS[k]+'</b><small>'+esc(f[k])+'</small></label>').join('');
 const local=avail.filter(k=>adds[k]).map(k=>f[k]);
 const missing=[];let p;
 const at=s?where(s.location):'';
 const tags=['Straddie','Minjerribah','NorthStradbrokeIsland',...(s&&TAG[PLACE[s.location]]?[TAG[PLACE[s.location]]]:[]),'SandySports','BeachSports'];
 if(type==='session'){
  if(!s)missing.push('Pick a session, or post one first.');
  p={title:s?(s.date===today()?'Sandy Sports Session today!':'Come down for a hit '+dayWord(s.date)):'Come down for a hit',
   lines:[s?s.shiftLabel+' session at '+at+', '+s.time+'.':'',...local,'Two courts, balls and music. Pairs, fours or a social six, whatever turns up. First time? Even better, we’ll show you how.','Free, everyone welcome to play.'],
   short:s?'Sandy Sports '+(s.date===today()?'today':shortDay(s.date))+' '+s.time+', '+s.location+'. Free, all welcome.':'Sandy Sports Session'};
 }else if(type==='volunteers'){
  const n=picked($('pb-hands'))||'two or three';
  p={title:'Keen to help start the club?',lines:['We’re after '+n+' extra '+(n==='one'?'pair of hands':'hands')+(s?' for the '+s.shiftLabel.toLowerCase()+' session '+dayWord(s.date)+' at '+at:'')+': setting up, the music and the stall, or showing first-timers how to play.','Even one shift helps. Tick when you’re free on the Volunteer page.'],
   short:'Sandy Sports is after '+n+' volunteer'+(n==='one'?'':'s')+(s?' '+(s.date===today()?'today':shortDay(s.date))+' at '+s.location:'')+'. '+SITE+'/session-volunteer',link:SITE+'/session-volunteer'};
 }else if(type==='chipin'){
  const amt=pbVal('amount').replace(/\D/g,'')||'10';
  p={title:'Chip in $'+amt+', take home a bracelet',lines:['Every donation helps start Straddie’s sand sports club. First stop: getting the word out. Next: the gear on the club’s wish lists.',s?'Find the stall at the '+s.shiftLabel.toLowerCase()+' session '+dayWord(s.date)+' at '+at+'.':'Find the stall at the next Sandy Sports Session.'],
   short:'Chip in $'+amt+' for a Sandy Sports bracelet and help start Straddie’s sand sports club. '+SITE};
 }else if(type==='thanks'){
  const who=pbVal('sponsor'),prize=pbVal('prize');if(!who)missing.push('Add who donated.');
  p={title:'Thank you, '+(who||'…')+'!',lines:['A big thanks to '+(who||'…')+(prize?' for donating '+prize:'')+' for the prize wheel.','Support the local businesses who back the club.'],short:'Thanks '+(who||'…')+(prize?' for '+prize:'')+' for the Sandy Sports prize wheel!'};
 }else if(type==='wrap'){
  const off=Number(picked($('pb-wrapday'))||0),loc=pbVal('wrapBeach'),n=pbVal('played').replace(/\D/g,'');
  p={title:'Thanks for coming down to '+loc,lines:[(n?n+' people had a go':'What a session')+' '+(off===0?'today':'yesterday')+'. Thanks to everyone who played, and to the volunteers who set up and packed down.','Keep an eye out for the next pop-up. They go up when the weather, tides and sand line up.'],
   short:'Thanks to everyone at Sandy Sports '+(off===0?'today':'yesterday')+' at '+loc+'! Next pop-up: '+SITE};
 }else{
  const venue=pbVal('venue'),d=pbVal('drawDate'),t=pbVal('drawTime');if(!venue)missing.push('Add the venue.');if(!d)missing.push('Add the draw date.');
  p={title:'Prize wheel draw'+(venue?' at '+venue:''),lines:['The prize wheel draw is on '+(d?dayWord(d).replace(/^on /,''):'…')+(t?' at '+t:'')+(venue?' at '+venue:'')+'.','Thanks to the local businesses who donated prizes.'],short:'Sandy Sports prize wheel draw '+(d?shortDay(d):'…')+(t?' '+t:'')+(venue?' at '+venue:'')+'.'};
 }
 const extra=pbVal('extra');if(extra)p.lines.push(extra);
 const link=p.link||SITE,lines=p.lines.filter(Boolean);
 const out=[['Facebook',[p.title,...lines,link].join('\n\n')],
  ['Instagram',['🏐 '+p.title,...lines,'Link in bio: '+link,tags.map(t=>'#'+t).join(' ')].join('\n\n')],
  ['Noticeboard or flyer',[p.title.toUpperCase(),...lines,link].join('\n')],
  ['Text or bus board',p.short.replace(/\s+/g,' ').trim()]];
 const heads=[...missing.map(m=>'<p class="miss"><b>Missing:</b> '+esc(m)+'</p>'),...f.heads.map(h=>'<p><b>Heads-up:</b> '+esc(h)+'</p>')];
 const len=out[3][1].length;if(len>160)heads.push('<p class="miss"><b>Too long:</b> the text version is '+len+' characters.</p>');
 $('pb-heads').innerHTML=heads.join('');
 $('pb-out').innerHTML=out.map(([k,t],i)=>'<div class="out-card"><div class="out-head"><strong>'+k+'</strong>'+(i===3?'<span class="'+(len>160?'over':'')+'">'+len+'/160</span>':'')+'</div><textarea id="pb-out-'+i+'" rows="'+(i===3?3:9)+'">'+esc(t)+'</textarea><button type="button" class="button small '+(i?'outline':'coral')+'" data-copy-from="pb-out-'+i+'" data-label="Copy"'+(missing.length?' disabled':'')+'>Copy</button></div>').join('');
}
pb.addEventListener('click',ev=>{const b=ev.target.closest('.pick');if(!b)return;pickRow(b.parentElement,keyOf(b));if(b.dataset.type)sessionChips($('pb-sessions'),{optional:pbType()!=='session'});buildPost()});
pb.addEventListener('change',ev=>{
 const a=ev.target.closest('[data-add]');if(a){adds[a.dataset.add]=a.checked;store.set('adds',adds)}
 if(ev.target.name==='venue'&&ev.target.value.trim()){store.set('venues',[ev.target.value.trim(),...store.get('venues',[]).filter(x=>x!==ev.target.value.trim())].slice(0,6));venues()}
 buildPost();
});
pb.addEventListener('input',ev=>{if(!ev.target.matches('[data-add]'))buildPost()});
const venues=()=>{$('pb-venues').innerHTML=store.get('venues',[]).map(v=>'<option value="'+esc(v)+'">').join('')};
pb.querySelector('[name=wrapBeach]').innerHTML=BEACHES.map(b=>'<option>'+esc(b)+'</option>').join('');
pb.querySelector('[name=drawDate]').min=today();

// ================= OUTREACH BUILDER =================
const ob=$('ob');
const KIND_NEEDS_SESSION={reps:true,bus:true,volunteer:true};
let contactId='',editing=false;
const obKind=()=>picked($('ob-kind'))||'reps';
const contact=()=>contacts.find(c=>c.id===contactId)||null;
const sentLabel=iso=>new Date(iso).toLocaleDateString('en-AU',{day:'numeric',month:'short'});
function contactChips(){
 const list=contacts.filter(c=>c.kind===obKind());
 if(contactId&&!list.some(c=>c.id===contactId))contactId='';
 $('ob-contacts').innerHTML=list.map(c=>'<button type="button" class="pick'+(c.lastSent?' was-sent':'')+'" data-cid="'+esc(c.id)+'" aria-pressed="'+(c.id===contactId)+'"><b>'+esc(c.name||c.org)+'</b><small>'+esc([c.name?c.org:'',c.email?'':'no email',c.lastSent?'sent '+sentLabel(c.lastSent):''].filter(Boolean).join(' · ')||'not contacted yet')+'</small></button>').join('')+
  '<button type="button" class="pick add-pick" data-cid="new" aria-pressed="false">+ New contact</button>'+(contactId?'<button type="button" class="link-button" data-edit-contact>Edit this contact</button>':'');
}
function openContactForm(c){const f=$('ob-new');editing=!!c;f.hidden=false;for(const k of ['name','org','email','note'])f.elements[k].value=c?.[k]||'';const rm=f.querySelector('[data-remove-contact]');rm.hidden=!c;rm.textContent='Remove this contact';delete rm.dataset.sure;f.elements.name.focus()}
function buildOutreach(){
 const kind=obKind(),c=contact(),s=KIND_NEEDS_SESSION[kind]?sessionOf($('ob-sessions')):null;
 $('ob-step-session').hidden=!KIND_NEEDS_SESSION[kind];
 const to=c?.name||'there',org=c?.org||'',sign=$('ob-sign').value.trim()||'Luke, Sandy Sports',extra=$('ob-extra').value.trim();
 const at=s?where(s.location):'',when=s?dayWord(s.date)+', '+s.time:'';
 const T={
  reps:{subject:'An invitation to a Sandy Sports Session',paras:['We’d love you to come down to a Sandy Sports Session and see what a sand sports club could bring to Straddie. Two courts, music, and locals and visitors keen for a game.',s?'The next one is '+when+' at '+at+'.':'Sessions pop up when the weather, tides and sand line up. Happy to let you know when the next one’s on.','A paddle or a serve is optional.'],close:'Cheers,'},
  ferry:{subject:'Flyer for passengers heading to Straddie',paras:['I’m starting Sandy Sports, a sand sports club on Straddie, with free pop-up sessions on the beach: beginners welcome, balls supplied.','Would '+(org||'you')+' be open to a small flyer or a slot on your screens for passengers heading over? Something like:','“Heading to Straddie? Bring your swimmers and your serve. Free Sandy Sports Sessions on the beach. See what’s on at '+SITE+'.”'],close:'Thanks for considering it,'},
  bus:{subject:'Digital noticeboard: Sandy Sports Sessions',paras:['Could Sandy Sports put a short notice on '+(org?org+'’s':'your')+' digital noticeboards when a beach session is on? For example:','“Sandy Sports Session '+(s?(s.date===today()?'today':shortDay(s.date))+' '+s.time+' at '+s.location:'today at Cylinder Beach, 3pm to sunset')+'. Free, all welcome. Look for the stall.”','Sessions are free and pop up when the weather lines up, so they’d usually be on the day.'],close:'Thanks,'},
  shop:{subject:'A Sandy Sports poster for the shop?',paras:['Would '+(org||'you')+' be happy to put a Sandy Sports poster up in the shop? Something like:','“Grab your gear, then grab a court. Sandy Sports Sessions are on this summer. Pick up a ball, a hat or some sunnies here, then come down for a hit and help start the club.”','We’d happily thank the shop on the day, on our socials and on the website.'],close:'Cheers,'},
  prize:{subject:'Donate a prize for the Sandy Sports prize wheel?',paras:['I’m starting Sandy Sports, a sand sports club on Straddie. Would '+(org||'your business')+' like to donate a voucher, a meal or a goodie for our prize wheel?','We’d thank you on the day, on our socials and on the website, and every bit helps start the club.'],close:'Thanks so much,'},
  volunteer:{subject:'Keen to help at a Sandy Sports Session?',paras:['We’re after a few extra hands'+(s?' for the '+s.shiftLabel.toLowerCase()+' session '+when+' at '+at:'')+': setting up, the music and the stall, or showing first-timers how to play. Even one shift helps.','If you’re keen, tick when you’re free on the Volunteer page: '+SITE+'/session-volunteer'],close:'Cheers,'},
 }[kind];
 const paras=extra?[extra,...T.paras]:T.paras;
 const body=['Hi '+to+',',paras.join('\n\n'),T.close+'\n'+sign+'\n'+SITE].join('\n\n');
 $('outreach-subject').value=T.subject;$('outreach-out').value=body;
 const heads=[];
 if(!c)heads.push('<p class="miss"><b>Missing:</b> pick or add who it’s going to.</p>');
 else{if(!c.email)heads.push('<p><b>No email saved</b> for '+esc(c.name||c.org)+'. Copy the message, or edit the contact to add one.</p>');
  if(c.lastSent){const days=Math.floor((Date.now()-Date.parse(c.lastSent))/864e5);heads.push('<p class="miss"><b>Already contacted</b> '+(days?days+' day'+(days===1?'':'s')+' ago':'today')+(c.sentCount>1?' ('+c.sentCount+' times)':'')+'.</p>')}}
 $('ob-heads').innerHTML=heads.join('');
 const mail=$('outreach-mail');mail.href='mailto:'+encodeURIComponent(c?.email||'')+'?subject='+encodeURIComponent(T.subject)+'&body='+encodeURIComponent(body);
 mail.classList.toggle('disabled',!c?.email);mail.setAttribute('aria-disabled',String(!c?.email));
 $('ob-sent').disabled=!c;
 for(const b of ob.querySelectorAll('[data-copy-from]'))b.disabled=!c;
}
ob.addEventListener('click',async ev=>{
 if(ev.target.closest('#outreach-mail.disabled')){ev.preventDefault();return}
 const b=ev.target.closest('.pick');
 if(b?.dataset.cid==='new'){contactId='';contactChips();openContactForm(null);return}
 if(b?.dataset.cid){contactId=b.dataset.cid;$('ob-new').hidden=true;contactChips();buildOutreach();return}
 if(b){pickRow(b.parentElement,keyOf(b));if(b.dataset.kind){$('ob-new').hidden=true;contactChips()}buildOutreach();return}
 if(ev.target.closest('[data-edit-contact]')){openContactForm(contact());return}
 if(ev.target.closest('[data-cancel-contact]')){$('ob-new').hidden=true;return}
 const rm=ev.target.closest('[data-remove-contact]');
 if(rm){if(!rm.dataset.sure){rm.dataset.sure='1';rm.textContent='Sure? Remove it';return}await api('/api/committee/outreach',{action:'remove',id:contactId});contactId='';$('ob-new').hidden=true;await loadContacts()}
});
$('ob-new').addEventListener('submit',async ev=>{
 ev.preventDefault();const f=ev.target;
 try{const r=await api('/api/committee/outreach',{action:'save',id:editing?contactId:'',kind:obKind(),name:f.elements.name.value,org:f.elements.org.value,email:f.elements.email.value,note:f.elements.note.value});
  contactId=r.id;f.hidden=true;await loadContacts()}catch(e){$('ob-heads').innerHTML='<p class="miss"><b>Couldn’t save:</b> '+esc(e.message)+'</p>'}
});
$('ob-sent').addEventListener('click',async()=>{const c=contact();if(!c)return;try{await api('/api/committee/outreach',{action:'sent',id:c.id});await loadContacts();$('ob-sent').textContent='Marked as sent';setTimeout(()=>{$('ob-sent').textContent='Mark as sent'},1800)}catch(e){$('ob-heads').innerHTML='<p class="miss">'+esc(e.message)+'</p>'}});
$('ob-sign').value=store.get('sign','Luke, Sandy Sports');
$('ob-sign').addEventListener('change',()=>store.set('sign',$('ob-sign').value.trim()));
for(const id of ['ob-extra','ob-sign'])$(id).addEventListener('input',buildOutreach);
async function loadContacts(){try{contacts=(await api('/api/committee/outreach')).contacts}catch{contacts=[]}contactChips();buildOutreach()}

// ---------- Copy buttons (both builders) ----------
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-copy-from]');if(!b||b.disabled)return;const t=$(b.dataset.copyFrom);
 try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand('copy')}
 b.textContent='Copied';setTimeout(()=>{b.textContent=b.dataset.label||'Copy'},1500);
});

// ---------- Start: sessions, forecasts for their beaches, defaults ----------
async function start(){
 try{sessions=(await (await fetch('/api/sessions',{cache:'no-store'})).json()).sessions||[]}catch{sessions=[]}
 await Promise.all([...new Set(sessions.map(s=>s.location))].map(forecastFor));
 sessionChips($('pb-sessions'),{optional:pbType()!=='session'});sessionChips($('ob-sessions'),{optional:true,label:'No session yet'});
 buildPost();buildOutreach();
}
pickRow($('pb-type'),'session');pickRow($('pb-hands'),'two or three');pickRow($('pb-wrapday'),'0');pickRow($('ob-kind'),'reps');venues();
// "Make posts" on a posted session jumps here with that session picked; posting or calling off refreshes.
addEventListener('sandy:post-for',ev=>{pickRow($('pb-type'),'session');sessionChips($('pb-sessions'),{optional:false});pickRow($('pb-sessions'),ev.detail);buildPost()});
addEventListener('sandy:sessions-changed',start);
start();loadContacts();
}
