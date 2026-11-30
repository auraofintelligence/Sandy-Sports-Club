// Session builder › Post builder and Outreach builder: pick what it's for, fill a few fields,
// get text ready to copy (and, for outreach, open in email). Nothing is sent or saved from here.
(()=>{
const $=id=>document.getElementById(id);
if(!$('post-builder'))return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SITE='sandysportsclub.com';
const longDay=d=>d?new Date(d+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}):'';
let sessions=[];

// ---------- Shared field helpers ----------
const val=(form,name)=>(form.elements[name]?.value||'').trim();
function sessionFields(form){
 const pick=sessions.find(s=>s.id===val(form,'session'));
 const when=pick?longDay(pick.date)+', '+pick.time:[longDay(val(form,'date')),val(form,'time')].filter(Boolean).join(', ');
 const where=pick?pick.location:val(form,'where');
 return {when,where,day:pick?longDay(pick.date):longDay(val(form,'date')),shift:pick?.shiftLabel||''};
}
function fillSessions(){
 for(const sel of document.querySelectorAll('select[name=session]')){
  const keep=sel.value;
  sel.innerHTML='<option value="">Type the details instead</option>'+sessions.map(s=>'<option value="'+esc(s.id)+'">'+esc(new Date(s.date+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})+' · '+s.shiftLabel+' · '+s.location)+'</option>').join('');
  sel.value=keep;
 }
}
function show(form){
 const type=val(form,'type');
 for(const el of form.querySelectorAll('[data-for]'))el.hidden=!el.dataset.for.split(' ').includes(type);
 const manual=!val(form,'session');for(const el of form.querySelectorAll('[data-manual]'))el.hidden=el.hidden||!manual;
}

// ---------- Post builder ----------
const POSTS={
 session:f=>{const s=sessionFields(f),extra=val(f,'extra');return {
  title:'Come down for a hit'+(s.day?' '+s.day:''),
  lines:[(s.shift?s.shift+' session':'Sandy Sports Session')+(s.where?' at '+s.where:'')+(s.when?', '+s.when:'')+'.','Two courts, balls and music. Pairs, fours or a social six, whatever turns up. First time? Even better, we’ll show you how.',extra,'Free, everyone welcome to play.'],
  tags:['Straddie','Minjerribah','BeachVolleyball','SandySports'],link:SITE}},
 chipin:f=>({title:'Chip in $'+(val(f,'amount')||'10')+', take home a bracelet',
  lines:['Every donation helps start Straddie’s sand sports club. First stop: getting the word out. Next: the gear on the club’s wish lists.',val(f,'extra'),'Find the stall at the next Sandy Sports Session.'],tags:['Straddie','SandySports','CommunityClub'],link:SITE}),
 volunteers:f=>{const s=sessionFields(f),n=val(f,'count')||'two or three';return {title:'Keen to help start the club?',
  lines:['We’re after '+n+' extra hands'+(s.when?' for '+s.when:'')+(s.where?' at '+s.where:'')+': setting up, the music and the stall, or showing first-timers how to play.','Even one shift helps. Volunteers come to help, and you can tick when you’re free on the Volunteer page.',val(f,'extra')],tags:['Straddie','Volunteers','SandySports'],link:SITE+'/session-volunteer'}},
 thanks:f=>{const who=val(f,'sponsor')||'our local legends',prize=val(f,'prize');return {title:'Thank you, '+who+'!',
  lines:['A big thanks to '+who+(prize?' for donating '+prize:'')+' for the prize wheel.','Support the businesses who back the club.',val(f,'extra')],tags:['Straddie','ShopLocal','SandySports'],link:SITE}},
 wrap:f=>{const s=sessionFields(f),n=val(f,'played');return {title:'Thanks for coming down'+(s.where?' to '+s.where:''),
  lines:[(n?n+' people had a go':'What a session')+(s.day?' on '+s.day:'')+'. Thanks to everyone who played, and to the volunteers who set up and packed down.',val(f,'extra'),'Keep an eye out for the next pop-up. They go up when the weather, tides and sand line up.'],tags:['Straddie','SandySports','BeachVolleyball'],link:SITE}},
 draw:f=>{const venue=val(f,'venue')||'the club',when=[longDay(val(f,'drawDate')),val(f,'drawTime')].filter(Boolean).join(', ');return {title:'Prize wheel draw at '+venue,
  lines:['The prize wheel draw is on'+(when?' '+when:'')+' at '+venue+'.','Thanks to the local businesses who donated prizes.',val(f,'extra')],tags:['Straddie','SandySports'],link:SITE}},
};
const CHANNELS={
 facebook:p=>[p.title,...p.lines.filter(Boolean),p.link].join('\n\n'),
 instagram:p=>['🏐 '+p.title,...p.lines.filter(Boolean),'Link in bio · '+p.link,p.tags.map(t=>'#'+t).join(' ')].join('\n\n'),
 noticeboard:p=>[p.title.toUpperCase(),...p.lines.filter(Boolean),p.link].join('\n'),
 short:p=>(p.title+(/[.!?]$/.test(p.title)?' ':'. ')+(p.lines.find(Boolean)||'')+' '+p.link).replace(/\s+/g,' ').slice(0,160),
};
const LIMITS={facebook:63206,instagram:2200,noticeboard:600,short:160};
function buildPost(){
 const f=$('post-builder');show(f);
 const text=CHANNELS[val(f,'channel')](POSTS[val(f,'type')](f));
 $('post-out').value=text;$('post-count').textContent=text.length+' / '+LIMITS[val(f,'channel')]+' characters';
}

// ---------- Outreach builder ----------
const sign=f=>val(f,'from')||'Luke, Sandy Sports';
const hi=f=>'Hi '+(val(f,'to')||'there')+',';
const OUTREACH={
 reps:f=>{const s=sessionFields(f);return {subject:'An invitation to a Sandy Sports Session',
  body:[hi(f),'','We’d love you to come down to a Sandy Sports Session and see what a sand sports club could bring to Straddie. Two courts, music, and locals and visitors keen for a game.',s.when?'The next one is '+s.when+(s.where?' at '+s.where:'')+'.':'Sessions pop up when the weather, tides and sand line up. Happy to let you know when the next one’s on.','A paddle or a serve is optional.',val(f,'extra'),'','Cheers,',sign(f),SITE]}},
 ferry:f=>({subject:'Flyer for passengers heading to Straddie',
  body:[hi(f),'','I’m starting Sandy Sports, a sand sports club on Straddie, with free pop-up sessions on the beach: beginners welcome, balls supplied.','Would you be open to a small flyer or a slot on your screens for passengers heading over? Something like:','“Heading to Straddie? Bring your swimmers and your serve. Free Sandy Sports Sessions on the beach. See what’s on at '+SITE+'.”',val(f,'extra'),'','Thanks for considering it,',sign(f),SITE]}),
 bus:f=>{const s=sessionFields(f);return {subject:'Digital noticeboard: Sandy Sports Sessions',
  body:[hi(f),'','Could Sandy Sports put a short notice on your digital noticeboards when a beach session is on? For example:','“Sandy Sports Session today'+(s.where?' at '+s.where:'')+(s.when?', '+s.when.split(', ').slice(1).join(', '):'')+'. Free, all welcome. Look for the stall.”','Sessions are free and pop up when the weather lines up, so they’d usually be on the day.',val(f,'extra'),'','Thanks,',sign(f),SITE]}},
 shop:f=>({subject:'A Sandy Sports poster for the shop?',
  body:[hi(f),'','Would you be happy to put a Sandy Sports poster up in the shop? Something like:','“Grab your gear, then grab a court. Sandy Sports Sessions are on this summer. Pick up a ball, a hat or some sunnies here, then come down for a hit and help start the club.”','We’d happily thank the shop on the day, on our socials and on the website.',val(f,'extra'),'','Cheers,',sign(f),SITE]}),
 prize:f=>({subject:'Donate a prize for the Sandy Sports prize wheel?',
  body:[hi(f),'','I’m starting Sandy Sports, a sand sports club on Straddie. Would '+(val(f,'org')||'your business')+' like to donate a voucher, a meal or a goodie for our prize wheel?','We’d thank you on the day, on our socials and on the website, and every bit helps start the club.',val(f,'extra'),'','Thanks so much,',sign(f),SITE]}),
 volunteer:f=>{const s=sessionFields(f);return {subject:'Keen to help at a Sandy Sports Session?',
  body:[hi(f),'','We’re after a few extra hands'+(s.when?' for '+s.when:'')+(s.where?' at '+s.where:'')+': setting up, the music and the stall, or showing first-timers how to play. Even one shift helps.','If you’re keen, tick when you’re free on the Volunteer page: '+SITE+'/session-volunteer',val(f,'extra'),'','Cheers,',sign(f)]}},
};
function buildOutreach(){
 const f=$('outreach-builder');show(f);
 const o=OUTREACH[val(f,'type')](f),b=o.body,first=b.indexOf(''),last=b.lastIndexOf('');
 // Greeting, then paragraphs with a blank line between, then the sign-off.
 const body=[b.slice(0,first).join('\n'),b.slice(first+1,last).filter(Boolean).join('\n\n'),b.slice(last+1).filter(Boolean).join('\n')].join('\n\n');
 $('outreach-subject').value=o.subject;$('outreach-out').value=body;
 const to=val(f,'email');
 $('outreach-mail').href='mailto:'+encodeURIComponent(to)+'?subject='+encodeURIComponent(o.subject)+'&body='+encodeURIComponent(body);
}

// ---------- Wiring ----------
for(const [id,fn] of [['post-builder',buildPost],['outreach-builder',buildOutreach]]){$(id).addEventListener('input',fn);$(id).addEventListener('change',fn)}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-copy-from]');if(!b)return;const t=$(b.dataset.copyFrom);
 try{await navigator.clipboard.writeText(t.value)}catch{t.select();document.execCommand('copy')}
 b.textContent='Copied';setTimeout(()=>{b.textContent=b.dataset.label||'Copy'},1500);
});
fetch('/api/sessions',{cache:'no-store'}).then(r=>r.ok?r.json():{sessions:[]}).then(d=>{sessions=d.sessions||[];fillSessions()}).catch(()=>{}).finally(()=>{buildPost();buildOutreach()});
})();
