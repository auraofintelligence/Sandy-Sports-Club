// Venue hire: the conference room, function area, courts and lawn, and the bookings for them.
// The events and entertainment manager runs bookings day to day (with the club manager), the
// committee's "people" offices can too. A booking goes enquiry -> held -> confirmed -> completed
// (or declined / cancelled). Clashes count setup and pack-down time. One click puts draft shifts
// on the roster for the bar, kitchen and a function supervisor, linked to the booking.
// No payments are taken here: quotes and deposits are recorded, the Treasurer invoices.
import {fail,json,now,id,dbFor,payload,field,verifySameOrigin} from './shared.mjs';
import {publicFormAllowed} from './people.mjs';

export const SPACE_KINDS={room:'Meeting or conference room',function:'Function area',court:'Sand court',field:'Sand field',lawn:'Lawn or outdoor area',kitchen:'Kitchen'};
export const BOOKING_KINDS={meeting:'Meeting or conference',function:'Party or function',wedding:'Wedding or celebration',sport:'Sport hire',community:'Community group',club:'Club event'};
export const CATERING={none:'No catering',platters:'Platters and light food',buffet:'Buffet',seated:'Sit-down meal',bbq:'Barbecue'};
export const BAR={none:'No bar',cash:'Cash bar',tab:'Bar tab',package:'Drinks package'};
export const ENTERTAINMENT={none:'None',dj:'DJ',band:'Live band',acoustic:'Acoustic act',mc:'MC or host',screen:'Big screen or film',other:'Something else'};
export const STATES={enquiry:'New enquiry',held:'On hold',confirmed:'Confirmed',completed:'Done',declined:'Declined',cancelled:'Cancelled'};
const LIVE=['enquiry','held','confirmed'];
const DDL=[
 `CREATE TABLE IF NOT EXISTS club_venue_spaces(id TEXT PRIMARY KEY,name TEXT NOT NULL,kind TEXT NOT NULL,seated INTEGER NOT NULL DEFAULT 0,standing INTEGER NOT NULL DEFAULT 0,hourly_cents INTEGER NOT NULL DEFAULT 0,day_cents INTEGER NOT NULL DEFAULT 0,features TEXT NOT NULL DEFAULT '',public INTEGER NOT NULL DEFAULT 1,active INTEGER NOT NULL DEFAULT 1,sort INTEGER NOT NULL DEFAULT 0,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_bookings(id TEXT PRIMARY KEY,ref TEXT NOT NULL UNIQUE,spaces_json TEXT NOT NULL DEFAULT '[]',day TEXT NOT NULL,starts TEXT NOT NULL,ends TEXT NOT NULL,setup_mins INTEGER NOT NULL DEFAULT 30,packdown_mins INTEGER NOT NULL DEFAULT 30,kind TEXT NOT NULL,title TEXT NOT NULL,guests INTEGER NOT NULL DEFAULT 0,kids INTEGER NOT NULL DEFAULT 0,
  contact_name TEXT NOT NULL,contact_email TEXT NOT NULL DEFAULT '',contact_phone TEXT NOT NULL DEFAULT '',organisation TEXT NOT NULL DEFAULT '',catering TEXT NOT NULL DEFAULT 'none',bar TEXT NOT NULL DEFAULT 'none',entertainment TEXT NOT NULL DEFAULT 'none',entertainment_notes TEXT NOT NULL DEFAULT '',av TEXT NOT NULL DEFAULT '',notes TEXT NOT NULL DEFAULT '',run_sheet TEXT NOT NULL DEFAULT '',
  quote_cents INTEGER NOT NULL DEFAULT 0,deposit_cents INTEGER NOT NULL DEFAULT 0,deposit_paid INTEGER NOT NULL DEFAULT 0,state TEXT NOT NULL DEFAULT 'enquiry',source TEXT NOT NULL DEFAULT 'staff',state_note TEXT NOT NULL DEFAULT '',created_by TEXT NOT NULL DEFAULT '',created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 'CREATE INDEX IF NOT EXISTS club_bookings_day ON club_bookings(day,state)'
];
const ready=new WeakSet();
export async function ensureVenue(env,db){if(ready.has(env))return;for(const s of DDL)await db.prepare(s).run();ready.add(env)}
const parse=(s,d=[])=>{try{return JSON.parse(s||'')??d}catch{return d}};
const day=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&!isNaN(Date.parse(v+'T00:00:00Z'))?v:'';
const hhmm=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||'')?v:'';
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const fmt=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const today=()=>new Date(Date.now()+10*36e5).toISOString().slice(0,10);
const cents=v=>{const s=String(v??'').replace(/[$,\s]/g,'');if(s==='')return 0;if(!/^\d{1,6}(\.\d{1,2})?$/.test(s))return null;return Math.round(Number(s)*100)};
const money=c=>(c/100).toFixed(2);
// Setup and pack-down default to half an hour each when left blank.
const buffer=v=>v===undefined||v===null||v===''?30:Math.max(0,Math.min(480,parseInt(v,10)||0));
const email=v=>{const s=field(v,120).toLowerCase();return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s)?s:''};
const phone=v=>field(v,30).replace(/[^\d+ ()-]/g,'');
const span=b=>{const a=mins(b.starts)-(b.setup_mins||0);let e=mins(b.ends);if(e<=mins(b.starts))e+=1440;return [a,e+(b.packdown_mins||0)]};
const ref=()=>'SS-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(6,'0').slice(-6);

export function spaceOut(s,{full=false}={}){
 return {id:s.id,name:s.name,kind:s.kind,kindLabel:SPACE_KINDS[s.kind]||s.kind,seated:s.seated,standing:s.standing,hourly:money(s.hourly_cents),day:money(s.day_cents),features:s.features,...(full?{public:!!s.public,active:!!s.active,sort:s.sort}:{})}
}
export function bookingOut(b,spaces,{contact=true}={}){
 const names=parse(b.spaces_json).map(x=>spaces.find(s=>s.id===x)?.name).filter(Boolean);
 return {id:b.id,ref:b.ref,spaceIds:parse(b.spaces_json),spaces:names,day:b.day,starts:b.starts,ends:b.ends,setupMins:b.setup_mins,packdownMins:b.packdown_mins,kind:b.kind,kindLabel:BOOKING_KINDS[b.kind]||b.kind,title:b.title,guests:b.guests,kids:!!b.kids,
  catering:b.catering,cateringLabel:CATERING[b.catering],bar:b.bar,barLabel:BAR[b.bar],entertainment:b.entertainment,entertainmentLabel:ENTERTAINMENT[b.entertainment],entertainmentNotes:b.entertainment_notes,av:b.av,notes:b.notes,runSheet:b.run_sheet,
  state:b.state,stateLabel:STATES[b.state],stateNote:b.state_note,source:b.source,quote:money(b.quote_cents),deposit:money(b.deposit_cents),depositPaid:!!b.deposit_paid,
  ...(contact?{contactName:b.contact_name,contactEmail:b.contact_email,contactPhone:b.contact_phone,organisation:b.organisation}:{})};
}
// Plain checks for a booking: clashes, capacity, and what it needs from the roster.
export function bookingChecks(b,all,spaces,shifts){
 const out=[],[a,e]=span(b);
 for(const o of all){
  if(o.id===b.id||o.day!==b.day||!LIVE.includes(o.state)||!LIVE.includes(b.state))continue;
  const shared=parse(o.spaces_json).filter(x=>parse(b.spaces_json).includes(x));if(!shared.length)continue;
  const [x,y]=span(o);if(a<y&&x<e)out.push({level:o.state==='confirmed'||b.state==='confirmed'?'stop':'check',text:'Clashes with '+o.ref+' ('+o.title+') in '+shared.map(s=>spaces.find(z=>z.id===s)?.name).join(', ')+', counting setup and pack-down.'});
 }
 const cap=parse(b.spaces_json).map(x=>spaces.find(s=>s.id===x)).filter(Boolean).reduce((n,s)=>n+Math.max(s.seated,s.standing),0);
 if(cap&&b.guests>cap)out.push({level:'stop',text:b.guests+' guests is more than the '+cap+' these spaces hold.'});
 if(!parse(b.spaces_json).length)out.push({level:'check',text:'No space chosen yet.'});
 const mine=shifts.filter(s=>s.booking_id===b.id&&s.state!=='cancelled');
 if(b.state==='confirmed'){
  if(b.bar!=='none'&&!mine.some(s=>s.area==='bar'))out.push({level:'check',text:'Bar needed: no bar shift on the roster yet.'});
  if(b.catering!=='none'&&b.catering!=='bbq'&&!mine.some(s=>s.area==='kitchen'))out.push({level:'check',text:'Catering needed: no kitchen shift on the roster yet.'});
  if(!mine.some(s=>s.area==='events'))out.push({level:'check',text:'No function supervisor on the roster yet.'});
  if(b.deposit_cents&&!b.deposit_paid)out.push({level:'check',text:'Deposit of $'+money(b.deposit_cents)+' not marked as paid.'});
 }
 if(b.kids&&b.state!=='cancelled')out.push({level:'check',text:'Children attending: anyone working with them needs a current blue card.'});
 if(b.bar!=='none'&&b.kids)out.push({level:'check',text:'Bar and children at the same function: plan the bar area and RSA staffing.'});
 return out;
}
function suggestQuote(b,spaces){
 const hrs=Math.max(1,(span({...b,setup_mins:0,packdown_mins:0})[1]-mins(b.starts))/60);
 return parse(b.spaces_json).map(x=>spaces.find(s=>s.id===x)).filter(Boolean).reduce((n,s)=>n+(s.day_cents&&hrs>=6?s.day_cents:s.hourly_cents*Math.ceil(hrs)),0);
}

// ---------- Actions used by the events manager, club manager and the committee ----------
export async function venueAction(db,actor,b,action,at){
 const spacesAll=(await db.prepare('SELECT * FROM club_venue_spaces').all()).results||[];
 if(action==='space-save'){
  const name=field(b.name,60),kind=field(b.kind,20);if(!name||!(kind in SPACE_KINDS))fail(400,'A space needs a name and a type.','space_required');
  const hourly=cents(b.hourly),dayRate=cents(b.day);if(hourly===null||dayRate===null)fail(400,'Prices should be dollars, like 60 or 450.00.','invalid_price');
  const vals=[name,kind,Math.max(0,parseInt(b.seated,10)||0),Math.max(0,parseInt(b.standing,10)||0),hourly,dayRate,field(b.features,400),b.public===false?0:1,b.active===false?0:1,parseInt(b.sort,10)||0];
  if(b.id){const r=await db.prepare('UPDATE club_venue_spaces SET name=?,kind=?,seated=?,standing=?,hourly_cents=?,day_cents=?,features=?,public=?,active=?,sort=?,updated_utc=? WHERE id=?').bind(...vals,at,field(b.id,40)).run();if(!r.meta.changes)fail(404,'That space isn’t on the list.','not_found');return field(b.id,40)}
  const nid=id();await db.prepare('INSERT INTO club_venue_spaces(id,name,kind,seated,standing,hourly_cents,day_cents,features,public,active,sort,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(nid,...vals,at,at).run();return nid;
 }
 if(action==='booking-save'){
  const d=day(b.day),s=hhmm(b.starts),e=hhmm(b.ends),kind=field(b.kind,20),title=field(b.title,90),name=field(b.contactName,80);
  if(!d||!s||!e||s===e||!(kind in BOOKING_KINDS)||!title||!name)fail(400,'A booking needs a day, start and finish, what it is, a name for it and who to contact.','booking_required');
  const spaces=Array.isArray(b.spaceIds)?[...new Set(b.spaceIds.map(x=>field(x,40)).filter(x=>spacesAll.some(s=>s.id===x)))]:[];
  const pick=(v,list)=>{const k=field(v,20)||'none';if(!(k in list))fail(400,'Choose from the list.','invalid_option');return k};
  const quote=cents(b.quote),deposit=cents(b.deposit);if(quote===null||deposit===null)fail(400,'Quote and deposit should be dollars, like 450 or 1200.50.','invalid_price');
  const mail=b.contactEmail?email(b.contactEmail):'';if(b.contactEmail&&!mail)fail(400,'That email address doesn’t look right.','invalid_email');
  const vals=[JSON.stringify(spaces),d,s,e,buffer(b.setupMins),buffer(b.packdownMins),kind,title,Math.max(0,parseInt(b.guests,10)||0),b.kids?1:0,
   name,mail,phone(b.contactPhone),field(b.organisation,80),pick(b.catering,CATERING),pick(b.bar,BAR),pick(b.entertainment,ENTERTAINMENT),field(b.entertainmentNotes,400),field(b.av,300),field(b.notes,1000),field(b.runSheet,3000),quote,deposit,b.depositPaid?1:0];
  if(b.id){
   const r=await db.prepare('UPDATE club_bookings SET spaces_json=?,day=?,starts=?,ends=?,setup_mins=?,packdown_mins=?,kind=?,title=?,guests=?,kids=?,contact_name=?,contact_email=?,contact_phone=?,organisation=?,catering=?,bar=?,entertainment=?,entertainment_notes=?,av=?,notes=?,run_sheet=?,quote_cents=?,deposit_cents=?,deposit_paid=?,updated_utc=? WHERE id=?').bind(...vals,at,field(b.id,40)).run();
   if(!r.meta.changes)fail(404,'That booking isn’t on the list.','not_found');return field(b.id,40);
  }
  const nid=id();
  await db.prepare('INSERT INTO club_bookings(spaces_json,day,starts,ends,setup_mins,packdown_mins,kind,title,guests,kids,contact_name,contact_email,contact_phone,organisation,catering,bar,entertainment,entertainment_notes,av,notes,run_sheet,quote_cents,deposit_cents,deposit_paid,id,ref,state,source,created_by,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
   .bind(...vals,nid,ref(),'enquiry','staff',actor,at,at).run();
  return nid;
 }
 if(action==='booking-state'){
  const bk=await db.prepare('SELECT * FROM club_bookings WHERE id=?').bind(field(b.id,40)).first();if(!bk)fail(404,'That booking isn’t on the list.','not_found');
  const to=field(b.state,20),ok={enquiry:['held','confirmed','declined'],held:['confirmed','enquiry','declined','cancelled'],confirmed:['completed','cancelled','held'],completed:[],declined:['enquiry'],cancelled:['enquiry']}[bk.state]||[];
  if(!ok.includes(to))fail(409,'That booking can’t go from '+STATES[bk.state].toLowerCase()+' to '+(STATES[to]||to).toLowerCase()+'.','booking_state');
  if(to==='confirmed'){
   if(!parse(bk.spaces_json).length)fail(409,'Choose the space before confirming.','space_required');
   const all=(await db.prepare("SELECT * FROM club_bookings WHERE day=? AND state='confirmed' AND id<>?").bind(bk.day,bk.id).all()).results||[];
   const clash=bookingChecks({...bk,state:'confirmed'},all,spacesAll.map(s=>spaceOut(s)),[]).find(c=>/^Clashes/.test(c.text));
   if(clash)fail(409,clash.text+' Move one of them first.','booking_clash');
  }
  await db.prepare('UPDATE club_bookings SET state=?,state_note=?,updated_utc=? WHERE id=?').bind(to,field(b.note,300),at,bk.id).run();
  if(to==='cancelled'||to==='declined')await db.prepare("UPDATE club_shifts SET state='cancelled',updated_utc=? WHERE booking_id=? AND state<>'cancelled' AND id NOT IN (SELECT shift_id FROM club_timesheets)").bind(at,bk.id).run().catch(()=>{});
  return bk.id;
 }
 if(action==='booking-staff'){
  const bk=await db.prepare('SELECT * FROM club_bookings WHERE id=?').bind(field(b.id,40)).first();if(!bk)fail(404,'That booking isn’t on the list.','not_found');
  if(!['held','confirmed'].includes(bk.state))fail(409,'Hold or confirm the booking before rostering for it.','booking_state');
  const have=(await db.prepare("SELECT area FROM club_shifts WHERE booking_id=? AND state<>'cancelled'").bind(bk.id).all().catch(()=>({results:[]}))).results||[];
  const [a,e]=span(bk),start=fmt(a),finish=fmt(e),want=[['events','Function supervisor']];
  if(bk.bar!=='none')want.push(['bar','Bar'],...(bk.guests>80?[['bar','Bar']]:[]));
  if(bk.catering!=='none'&&bk.catering!=='bbq')want.push(['kitchen','Kitchen'],...(bk.guests>60?[['kitchen','Kitchen']]:[]));
  if(['seated','buffet'].includes(bk.catering))want.push(['front','Floor and service']);
  const toAdd=want.filter(([area],i)=>want.slice(0,i+1).filter(w=>w[0]===area).length>have.filter(h=>h.area===area).length);
  if(!toAdd.length)fail(409,'This booking already has its shifts on the roster.','already_staffed');
  for(const [area,label] of toAdd)await db.prepare("INSERT INTO club_shifts(id,day,starts,ends,area,title,staff_id,duty,public_holiday,booking_id,note,state,created_by,created_utc,updated_utc) VALUES(?,?,?,?,?,?,NULL,0,0,?,?,'draft',?,?,?)")
   .bind(id(),bk.day,start,finish,area,(bk.title+' · '+label).slice(0,80),bk.id,'Booking '+bk.ref,actor,at,at).run();
  return toAdd.length;
 }
 return undefined;
}
export const VENUE_ACTIONS=['space-save','booking-save','booking-state','booking-staff'];
export const venueOptions={spaceKinds:SPACE_KINDS,bookingKinds:BOOKING_KINDS,catering:CATERING,bar:BAR,entertainment:ENTERTAINMENT,states:STATES};
export async function venueData(db){
 const spaces=((await db.prepare('SELECT * FROM club_venue_spaces ORDER BY active DESC,sort,name').all()).results||[]).map(s=>spaceOut(s,{full:true}));
 const rows=(await db.prepare("SELECT * FROM club_bookings WHERE day>=? OR state IN ('enquiry','held') ORDER BY day,starts LIMIT 300").bind(new Date(Date.parse(today()+'T00:00:00Z')-30*864e5).toISOString().slice(0,10)).all()).results||[];
 const shifts=(await db.prepare("SELECT id,area,state,booking_id,staff_id FROM club_shifts WHERE booking_id IS NOT NULL").all().catch(()=>({results:[]}))).results||[];
 const raw=(await db.prepare('SELECT * FROM club_venue_spaces').all()).results||[];
 return {spaces,bookings:rows.map(b=>({...bookingOut(b,spaces),suggestedQuote:money(suggestQuote(b,raw)),checks:bookingChecks(b,rows,spaces,shifts),shifts:shifts.filter(s=>s.booking_id===b.id&&s.state!=='cancelled').length})),venueOptions};
}
// What every staff member sees on Today: the bookings on, without contact details.
export async function bookingsToday(db,d){
 const spaces=((await db.prepare('SELECT * FROM club_venue_spaces').all()).results||[]).map(s=>spaceOut(s));
 return ((await db.prepare("SELECT * FROM club_bookings WHERE day=? AND state='confirmed' ORDER BY starts").bind(d).all()).results||[]).map(b=>{const o=bookingOut(b,spaces,{contact:false});return {ref:o.ref,title:o.title,spaces:o.spaces,starts:o.starts,ends:o.ends,guests:o.guests,kids:o.kids,bar:o.barLabel,catering:o.cateringLabel,entertainment:o.entertainmentLabel,runSheet:o.runSheet}});
}

// ---------- Public: what can be hired, and the enquiry form (switched on when the clubhouse is ready) ----------
export const enquiriesOpen=env=>env.SANDY_VENUE_ENQUIRIES==='enabled';
export async function publicVenueEndpoint(req,env){
 const db=dbFor(env);await ensureVenue(env,db);
 if(req.method==='GET'){
  const spaces=((await db.prepare('SELECT * FROM club_venue_spaces WHERE active=1 AND public=1 ORDER BY sort,name').all()).results||[]).map(s=>spaceOut(s));
  return json({open:enquiriesOpen(env),spaces,options:{bookingKinds:BOOKING_KINDS,catering:CATERING,bar:BAR,entertainment:ENTERTAINMENT}},200,{'Cache-Control':'no-store'});
 }
 if(req.method!=='POST')fail(405,'Use the venue hire form.','method_not_allowed');
 verifySameOrigin(req);
 if(!enquiriesOpen(env))fail(503,'Venue enquiries open once the clubhouse is ready.','enquiries_closed');
 if(!await publicFormAllowed(env,req,'venue',5))fail(429,'Too many enquiries from this connection. Please try again in 15 minutes.','rate_limited');
 const b=await payload(req,6000);
 if(field(b.website,200))return json({ok:true},202);// hidden field filled: quietly ignored
 const d=day(b.day),s=hhmm(b.starts),e=hhmm(b.ends),kind=field(b.kind,20),name=field(b.contactName,80),mail=email(b.contactEmail);
 if(!d||d<today()||!s||!e||s===e)fail(400,'Pick a date and a start and finish time.','when_required');
 if(!(kind in BOOKING_KINDS)||kind==='club')fail(400,'Tell us what kind of event it is.','kind_required');
 if(!name||!mail)fail(400,'We need your name and email to get back to you.','contact_required');
 if(!b.privacy)fail(400,'Tick the box so we can keep your details to reply about this booking.','privacy_required');
 const pick=(v,list)=>{const k=field(v,20)||'none';return k in list?k:'none'};
 const spaceIds=((await db.prepare('SELECT id FROM club_venue_spaces WHERE active=1 AND public=1').all()).results||[]).map(r=>r.id);
 const chosen=Array.isArray(b.spaceIds)?b.spaceIds.map(x=>field(x,40)).filter(x=>spaceIds.includes(x)):[];
 const at=now(),r=ref();
 await db.prepare("INSERT INTO club_bookings(id,ref,spaces_json,day,starts,ends,kind,title,guests,kids,contact_name,contact_email,contact_phone,organisation,catering,bar,entertainment,entertainment_notes,notes,state,source,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'enquiry','public',?,?)")
  .bind(id(),r,JSON.stringify(chosen),d,s,e,kind,(field(b.title,90)||BOOKING_KINDS[kind]),Math.max(0,Math.min(2000,parseInt(b.guests,10)||0)),b.kids?1:0,name,mail,phone(b.contactPhone),field(b.organisation,80),pick(b.catering,CATERING),pick(b.bar,BAR),pick(b.entertainment,ENTERTAINMENT),field(b.entertainmentNotes,400),field(b.notes,1000),at,at).run();
 return json({ok:true,ref:r,notice:'Thanks! Your reference is '+r+'. Our events manager will get back to you, usually within two working days. Nothing is booked until we confirm it with you.'},202);
}
