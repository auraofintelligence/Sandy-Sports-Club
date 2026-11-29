// Shared "What's on" list for the public calendar page and the member Calendar tab.
// Each event can be saved on its own (.ics); the whole calendar can be subscribed to or downloaded.
// A month grid sits on top with school and public holidays, moons and seasons, so it's useful
// for planning even before there are club events.
import {islandDates,SCHOOL_KNOWN_TO} from './island-dates.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const monthName=d=>new Intl.DateTimeFormat('en-AU',{month:'long',year:'numeric',timeZone:'Australia/Brisbane'}).format(new Date(d+'T12:00:00+10:00'));
const dayParts=d=>{const x=new Date(d+'T12:00:00+10:00'),f=o=>new Intl.DateTimeFormat('en-AU',{...o,timeZone:'Australia/Brisbane'}).format(x);return {wd:f({weekday:'short'}),day:f({day:'numeric'}),mon:f({month:'short'})}};
const TAGS={public:'Open to everyone',members:'Members',film:'Film Club',tickets:'Tickets'};
const REPLIES={going:'Going',maybe:'Maybe',not_going:'Can’t make it'};

export function singleIcs(e){
 const d=s=>s.replaceAll('-',''),t=s=>s.replace(':','')+'00',x=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 const next=new Date(Date.parse(e.date+'T00:00:00Z')+864e5).toISOString().slice(0,10);
 const when=e.start?['DTSTART;TZID=Australia/Brisbane:'+d(e.date)+'T'+t(e.start),e.end?'DTEND;TZID=Australia/Brisbane:'+d(e.date)+'T'+t(e.end):'DURATION:PT2H']:['DTSTART;VALUE=DATE:'+d(e.date),'DTEND;VALUE=DATE:'+d(next)];
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sandy Sports Club//Calendar//EN','BEGIN:VTIMEZONE','TZID:Australia/Brisbane','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+1000','TZOFFSETTO:+1000','TZNAME:AEST','END:STANDARD','END:VTIMEZONE',
  'BEGIN:VEVENT','UID:'+e.id+'@sandy-sports-club','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',...when,'SUMMARY:'+x(e.title),e.location?'LOCATION:'+x(e.location):'',
  'DESCRIPTION:'+x([e.time&&!e.start?'Time: '+e.time:'',e.summary,e.link?'Details: '+location.origin+e.link:''].filter(Boolean).join('\n')),e.link?'URL:'+location.origin+e.link:'','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
}
function save(e){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([singleIcs(e)],{type:'text/calendar'}));
 a.download=(e.title.replace(/[^\w .-]+/g,'').trim()||'event')+'.ics';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
export function howTo({feed,subscribe}){
 const webcal=subscribe?subscribe.replace(/^https?:/,'webcal:'):'';
 return '<div class="cal-get"><h3>Put it in your calendar</h3>'+
  '<div class="cal-get-buttons">'+(subscribe?'<a class="cal-btn" href="'+esc(webcal)+'">Subscribe (stays up to date)</a>':'')+'<a class="cal-btn ghost" href="'+esc(feed)+'" download>Download all (.ics)</a>'+
  (subscribe?'<button type="button" class="cal-btn ghost" data-cal-copy="'+esc(subscribe)+'">Copy calendar link</button>':'')+'</div>'+
  '<p class="cal-small">'+(subscribe?'Subscribing keeps new and changed events coming through on their own. A downloaded file is a one-off copy.':'This is a one-off copy. Download it again after changes.')+' Every event also has its own “Add to my calendar” button.</p>'+
  '<details class="cal-help"><summary>How to add it: iPhone, Android, Google, Outlook</summary>'+
  '<h4>iPhone or iPad</h4><p>'+(subscribe?'Tap <strong>Subscribe</strong>, then <strong>Subscribe</strong> again. ':'')+'Or tap a downloaded .ics file and choose <strong>Add All</strong>.</p>'+
  '<h4>Mac (Apple Calendar)</h4><p>'+(subscribe?'Click <strong>Subscribe</strong>, or in Calendar choose File, New Calendar Subscription and paste the copied link. ':'')+'Or double-click a downloaded .ics file.</p>'+
  '<h4>Google Calendar (and most Android phones)</h4><p>On a computer, open calendar.google.com. '+(subscribe?'Next to “Other calendars” click <strong>+</strong>, choose <strong>From URL</strong>, paste the copied link and click Add calendar. It then shows on your phone too. ':'')+'For a downloaded file: Settings, <strong>Import &amp; export</strong>, choose the .ics file, then Import.</p>'+
  '<h4>Outlook</h4><p>'+(subscribe?'Outlook.com: Add calendar, <strong>Subscribe from web</strong>, paste the copied link. ':'')+'Desktop Outlook: File, Open &amp; Export, Import/Export, then choose the .ics file. Or open the file and choose Save &amp; Close.</p>'+
  '<h4>Samsung or other Android calendar</h4><p>Open the downloaded .ics file from your Downloads and choose your calendar app. If nothing happens, add it to Google Calendar first and it will sync.</p>'+
  '</details></div>';
}
const ICON={
 full:'<svg viewBox="0 0 16 16" class="cal-ico" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="#fff6cf" stroke="#b08a14" stroke-width="1.3"/></svg>',
 new:'<svg viewBox="0 0 16 16" class="cal-ico" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="#24384a" stroke="#24384a" stroke-width="1.3"/></svg>',
 sun:'<svg viewBox="0 0 16 16" class="cal-ico" aria-hidden="true"><circle cx="8" cy="8" r="3.4" fill="#f2a516"/><g stroke="#f2a516" stroke-width="1.4" stroke-linecap="round"><path d="M8 1.2v2M8 12.8v2M1.2 8h2M12.8 8h2M3.2 3.2l1.4 1.4M11.4 11.4l1.4 1.4M3.2 12.8l1.4-1.4M11.4 4.6l1.4-1.4"/></g></svg>',
 clock:'<svg viewBox="0 0 16 16" class="cal-ico" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="#5b6b78" stroke-width="1.4"/><path d="M8 4.4V8l2.6 1.6" fill="none" stroke="#5b6b78" stroke-width="1.4" stroke-linecap="round"/></svg>'
};
const LAYERS=[['events','Club events'],['qld','QLD school holidays'],['nsw','NSW school holidays'],['holiday','Public holidays'],['moon','Full and new moons'],['season','Seasons and clocks']];
const todayIso=()=>new Date(Date.now()+10*36e5).toISOString().slice(0,10);
const addDays=(s,n)=>new Date(Date.parse(s+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const shortDate=d=>{const p=dayParts(d);return p.wd+' '+p.day+' '+p.mon};
const layerOf=x=>x.kind==='school'?x.where:x.kind;
function loadLayers(){try{const v=JSON.parse(localStorage.getItem('sandy-cal-layers')||'null');if(v&&typeof v==='object')return v}catch{}return {}}
function saveLayers(v){try{localStorage.setItem('sandy-cal-layers',JSON.stringify(v))}catch{}}

// One month as a Monday-first grid, plus a plain list of what's in it.
function monthView(ym,events,on){
 const first=ym+'-01',lead=(new Date(first+'T00:00:00Z').getUTCDay()+6)%7,start=addDays(first,-lead);
 const nextFirst=new Date(Date.UTC(+ym.slice(0,4),+ym.slice(5,7),1)).toISOString().slice(0,10),last=addDays(nextFirst,-1);
 const cells=Math.ceil((lead+ +last.slice(8))/7)*7,end=addDays(start,cells-1),today=todayIso();
 const extra=islandDates(start,end).filter(x=>on[layerOf(x)]!==false);
 const evs=on.events===false?[]:events.filter(e=>e.date>=start&&e.date<=end);
 let grid='';
 for(let i=0;i<cells;i++){
  const d=addDays(start,i),here=extra.filter(x=>x.date===d),mine=evs.filter(e=>e.date===d);
  const qld=here.some(x=>x.kind==='school'&&x.where==='qld'),nsw=here.some(x=>x.kind==='school'&&x.where==='nsw'),hol=here.filter(x=>x.kind==='holiday');
  const marks=here.filter(x=>x.icon).map(x=>'<span title="'+esc(x.title+'. '+x.detail)+'">'+ICON[x.icon]+'</span>').join('');
  const label=[shortDate(d),...here.map(x=>x.title),...mine.map(e=>e.title)].join('. ');
  grid+='<div class="cal-day'+(d.slice(0,7)!==ym?' is-out':'')+(d===today?' is-today':'')+(hol.length?' is-holiday':'')+'" role="gridcell" aria-label="'+esc(label)+'">'+
   '<span class="cal-num">'+(+d.slice(8))+'</span>'+(marks?'<span class="cal-marks">'+marks+'</span>':'')+
   hol.map(h=>'<span class="cal-chip cal-chip-hol cal-w-'+h.where+'" title="'+esc(h.detail)+'">'+esc(h.title)+'</span>').join('')+
   mine.map(e=>'<a class="cal-chip cal-chip-ev" href="#cal-ev-'+esc(e.id)+'">'+esc(e.start?e.start.slice(0,5)+' ':'')+esc(e.title)+'</a>').join('')+
   ((qld||nsw)?'<span class="cal-bands">'+(qld?'<i class="cal-b-qld" title="QLD school holidays"></i>':'')+(nsw?'<i class="cal-b-nsw" title="NSW school holidays"></i>':'')+'</span>':'')+
   '</div>';
 }
 // The plain list: school holidays as one line per break, everything else by day.
 const inMonth=extra.filter(x=>x.date.slice(0,7)===ym),seen=new Set(),items=[];
 for(const x of inMonth){
  if(x.kind==='school'){const k=x.where+x.start;if(seen.has(k))continue;seen.add(k);items.push({date:x.date,html:'<span class="cal-key cal-k-'+x.where+'"></span><strong>'+esc(x.title)+'</strong> '+esc(shortDate(x.start)+' to '+shortDate(x.end))});continue}
  items.push({date:x.date,html:(x.icon?ICON[x.icon]:'<span class="cal-key cal-k-holiday"></span>')+'<strong>'+esc(shortDate(x.date))+':</strong> '+esc(x.title)+' <small>'+esc(x.detail)+'</small>'});
 }
 for(const e of evs.filter(e=>e.date.slice(0,7)===ym))items.push({date:e.date,html:'<span class="cal-key cal-k-events"></span><strong>'+esc(shortDate(e.date))+':</strong> <a href="#cal-ev-'+esc(e.id)+'">'+esc(e.title)+'</a>'});
 items.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
 const beyond=last>SCHOOL_KNOWN_TO?'<p class="cal-small">School and public holiday dates after January 2028 aren’t out yet. Moons and seasons keep going.</p>':'';
 return '<div class="cal-grid" role="grid" aria-label="'+esc(monthName(ym+'-15'))+'">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(w=>'<div class="cal-wd" role="columnheader">'+w+'</div>').join('')+grid+'</div>'+
  '<div class="cal-glance"><h4>This month</h4>'+(items.length?'<ul>'+items.map(i=>'<li>'+i.html+'</li>').join('')+'</ul>':'<p class="cal-small">Nothing marked this month.</p>')+beyond+'</div>';
}

export function renderCalendar(root,{events,feed,subscribe,member=false,onReply,empty='Nothing on the calendar yet. Check back soon.'}){
 const groups=new Map();for(const e of events){const k=e.date.slice(0,7);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(e)}
 const card=e=>{const p=dayParts(e.date),tags=[e.kind==='tickets'?'tickets':e.audience].filter(Boolean);
  return '<article class="cal-event" id="cal-ev-'+esc(e.id)+'" data-cal-id="'+esc(e.id)+'"><div class="cal-date" aria-hidden="true"><span>'+esc(p.wd)+'</span><strong>'+esc(p.day)+'</strong><span>'+esc(p.mon)+'</span></div>'+
   '<div class="cal-body"><h4>'+esc(e.title)+'</h4><p class="cal-when">'+esc([p.wd+' '+p.day+' '+p.mon,e.time].filter(Boolean).join(' · '))+(e.location?' · '+esc(e.location):'')+'</p>'+
   (e.summary?'<p class="cal-sum">'+esc(e.summary)+'</p>':'')+
   '<p class="cal-tags">'+tags.map(t=>'<span class="cal-tag cal-'+t+'">'+TAGS[t]+'</span>').join('')+(e.myResponse?'<span class="cal-tag cal-mine">You: '+esc(REPLIES[e.myResponse]||e.myResponse)+'</span>':'')+'</p>'+
   '<div class="cal-actions"><button type="button" data-cal-save>Add to my calendar</button>'+(e.link?'<a href="'+esc(e.link)+'">'+esc(e.linkLabel||'Details')+'</a>':'')+
   (member&&e.rsvp?'<span class="cal-reply" role="group" aria-label="Your reply">'+Object.entries(REPLIES).map(([k,l])=>'<button type="button" data-cal-reply="'+k+'" aria-pressed="'+(e.myResponse===k)+'">'+l+'</button>').join('')+'</span>':'')+'</div></div></article>'};
 let ym=todayIso().slice(0,7);const on=loadLayers();
 root.innerHTML='<section class="cal-planner"><div class="cal-nav"><button type="button" data-cal-move="-1" aria-label="Previous month">‹</button><h3 data-cal-title aria-live="polite"></h3><button type="button" data-cal-move="1" aria-label="Next month">›</button><button type="button" class="cal-today" data-cal-today>This month</button></div>'+
  '<div class="cal-layers" role="group" aria-label="Show on the calendar">'+LAYERS.map(([k,l])=>'<label class="cal-layer"><input type="checkbox" data-cal-layer="'+k+'"'+(on[k]===false?'':' checked')+'><span class="cal-key cal-k-'+k+'"></span>'+l+'</label>').join('')+'</div>'+
  '<div data-cal-month></div></section>'+
  '<section class="cal-upcoming"><h3>'+(member?'Coming up for you':'Club events coming up')+'</h3>'+(events.length?[...groups].map(([k,list])=>'<section class="cal-month"><h4>'+esc(monthName(k+'-15'))+'</h4>'+list.map(card).join('')+'</section>').join(''):'<p class="cal-empty">'+esc(empty)+'</p>')+'</section>'+howTo({feed,subscribe});
 const draw=()=>{root.querySelector('[data-cal-title]').textContent=monthName(ym+'-15');root.querySelector('[data-cal-month]').innerHTML=monthView(ym,events,on)};
 draw();
 root.onchange=ev=>{const k=ev.target.dataset?.calLayer;if(!k)return;on[k]=ev.target.checked;saveLayers(on);draw()};
 root.onclick=async ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.calMove){const [y,m]=ym.split('-').map(Number),d=new Date(Date.UTC(y,m-1+ +b.dataset.calMove,1));ym=d.toISOString().slice(0,7);draw();return}
  if(b.hasAttribute('data-cal-today')){ym=todayIso().slice(0,7);draw();return}
  if(b.dataset.calCopy!==undefined){try{await navigator.clipboard.writeText(b.dataset.calCopy);b.textContent='Link copied'}catch{prompt('Copy this calendar link:',b.dataset.calCopy)}return}
  const e=events.find(x=>x.id===b.closest('[data-cal-id]')?.dataset.calId);if(!e)return;
  if(b.hasAttribute('data-cal-save')){save(e);return}
  if(b.dataset.calReply&&onReply){b.disabled=true;try{await onReply(e,b.dataset.calReply)}finally{b.disabled=false}}
 };
}
