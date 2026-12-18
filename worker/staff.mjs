// Staff, rosters, duty managers and timesheets for a licensed club with a kitchen, a bar and coaches
// (no gaming machines).
//
// Pay itself runs in ATO Single Touch Payroll (STP) software. This site doesn’t store tax file
// numbers, bank or super account details, or card and licence numbers: for credentials it keeps
// only the kind, the expiry date and who sighted it. Approved timesheets are kept (Fair Work
// requires time and wage records for 7 years) and corrections keep the earlier values.
//
// Who can do what:
//  - the committee's "people" offices (Webmaster, President, Vice President, Treasurer) (studio/sandy-access.js) hire and end staff, set pay rates,
//    appoint the club manager and events manager, and tick off the employer set-up list;
//  - the club manager and the events and entertainment manager build rosters, approve timesheets,
//    record sighted credentials and see duty logs; the club manager exports approved hours for payroll;
//  - staff see their shifts, put a hand up for open shifts, enter their hours and keep the duty log
//    when they are duty manager.
import {fail,json,now,id,dbFor,payload,field,requireRole,ACCESS_GROUPS,audit} from './shared.mjs';
import {requireMember} from './profiles.mjs';
import {ensureNotify,enqueue} from './notify.mjs';
import {ensureVenue,venueAction,VENUE_ACTIONS,venueData,bookingsToday} from './venue.mjs';

export const AREAS={manage:'Management',bar:'Bar',kitchen:'Kitchen',coaching:'Coaching',events:'Events and functions',front:'Front desk',grounds:'Grounds and setup'};
export const KINDS={full_time:'Full time',part_time:'Part time',casual:'Casual',contractor:'Contractor (invoices the club)',volunteer:'Volunteer (unpaid)'};
export const PAID=['full_time','part_time','casual'];
// Who employs them. If the club gets going it could employ its own people, or a committee decision
// could hand some or all of it to Ready SET Co-op (Ready Sustainable Employment and Training Cooperative,
// https://readysetco-op.com/), the proposed co-op for employment, volunteering, training and compliance. The
// decision, and which of them it is, is recorded on the set-up list; until then nobody can be
// marked as placed. Whoever places workers needs a Queensland labour hire licence.
export const EMPLOYERS={club:'The club employs them',provider:'Placed by Ready SET Co-op (they’d employ and pay them)'};
export const VETTED={club:'We sighted it',provider:'Pre-vetted by Ready SET Co-op'};
export const PROVIDER_DEFAULT='Ready SET Co-op';
export const AWARDS={clubs:'Registered and Licensed Clubs Award [MA000058]',other:'Another award (checked with Fair Work)',none:'Award free (checked with Fair Work)',na:'Not an employee'};
// Credentials: kind and expiry only. No card numbers or copies.
export const CREDS={blue_card:'Blue card',rsa:'RSA (responsible service of alcohol)',rmlv:'RMLV (licensed venue managers)',approved_manager:'Approved manager (liquor)',fss:'Food safety supervisor',food_handler:'Food handler training',first_aid:'First aid',coach:'Coaching accreditation'};
export const DUTY_OPEN={site:'Walked the site: paths, courts, lights and furniture safe',firstaid:'First aid kit stocked, first aider on',bar:'Bar: RSA staff on, approved manager here or reachable, signs up',kitchen:'Kitchen: food safety supervisor reachable, fridges checked',kids:'Kids sessions: every coach has a current blue card',cash:'Cash float counted'};
export const DUTY_CLOSE={cashup:'Cash-up done and locked away',barlock:'Bar locked and stock secure',kitchenclean:'Kitchen clean, fridges and freezers checked',site:'Site locked, lights off, alarm set',handover:'Handover note written'};
// Employer set-up list, in plain words, with where to check.
export const SETUP=[
 ['abn','The club is incorporated and has an ABN','https://www.business.gov.au/registrations/register-for-an-australian-business-number-abn'],
 ['labourhire','If we bring Ready SET Co-op in to place staff: check its Queensland labour hire licence on the register, and write down who does what','https://www.labourhire.qld.gov.au/licensing'],
 ['paygw','Registered for PAYG withholding with the ATO, before the first pay','https://www.ato.gov.au/businesses-and-organisations/hiring-and-paying-your-workers/engaging-a-worker/before-you-hire-your-first-worker','provider'],
 ['stp','Payroll software that reports to the ATO through Single Touch Payroll each payday','https://www.ato.gov.au/businesses-and-organisations/hiring-and-paying-your-workers/single-touch-payroll','provider'],
 ['tfn','New staff fill in their TFN declaration in the payroll software, not on this site','https://www.ato.gov.au/forms-and-instructions/tfn-declaration','provider'],
 ['super','Super paid every payday and in their fund within 7 business days (Payday Super)','https://www.ato.gov.au/businesses-and-organisations/super-for-employers/payday-super/about-payday-super','provider'],
 ['workcover','WorkCover Queensland accident insurance, within 5 business days of hiring','https://www.worksafe.qld.gov.au/claims-and-insurance/workcover-insurance/types-of-insurance/accident-insurance','provider'],
 ['award','Award and pay level checked for every job','https://www.fairwork.gov.au/employment-conditions/awards/find-my-award','provider'],
 ['statements','Fair Work Information Statement for everyone, plus the casual statement for casuals','https://www.fairwork.gov.au/employment-conditions/information-statements','provider'],
 ['payslips','Pay slips out within one working day of payday','https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips','provider'],
 ['records','Time and wage records kept for 7 years','https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips-and-record-keeping/record-keeping'],
 ['bluecard','Blue cards for anyone working with kids, before they start','https://www.qld.gov.au/law/laws-regulated-industries-and-accountability/queensland-laws-and-regulations/regulated-industries-and-licensing/blue-card/required/individuals-businesses/sport-active-recreation'],
 ['liquor','Liquor licence: RSA for all bar staff, and an approved manager if our licence needs one','https://www.business.qld.gov.au/industries/hospitality-tourism-sport/liquor-gaming/liquor/licensing/responsibilities/staff-training'],
 ['food','Food business licence from Redland City Council, with a food safety supervisor','https://www.redland.qld.gov.au/Community-safety-and-health/Food-health-and-safety/Food-safety-supervisors']
];
const DDL=[
 `CREATE TABLE IF NOT EXISTS club_staff(id TEXT PRIMARY KEY,account_id TEXT NOT NULL UNIQUE REFERENCES club_accounts(id),position TEXT NOT NULL DEFAULT '',areas_json TEXT NOT NULL DEFAULT '[]',kind TEXT NOT NULL DEFAULT 'casual',award TEXT NOT NULL DEFAULT 'clubs',level TEXT NOT NULL DEFAULT '',rate_cents INTEGER NOT NULL DEFAULT 0,payroll_id TEXT NOT NULL DEFAULT '',is_manager INTEGER NOT NULL DEFAULT 0,is_events INTEGER NOT NULL DEFAULT 0,can_duty INTEGER NOT NULL DEFAULT 0,availability TEXT NOT NULL DEFAULT '',started_on TEXT NOT NULL DEFAULT '',ended_on TEXT NOT NULL DEFAULT '',state TEXT NOT NULL DEFAULT 'active' CHECK(state IN ('active','ended')),created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_staff_creds(id TEXT PRIMARY KEY,staff_id TEXT NOT NULL,kind TEXT NOT NULL,expires_on TEXT NOT NULL DEFAULT '',note TEXT NOT NULL DEFAULT '',sighted_by TEXT NOT NULL,sighted_utc TEXT NOT NULL,removed_utc TEXT)`,
 `CREATE TABLE IF NOT EXISTS club_shifts(id TEXT PRIMARY KEY,day TEXT NOT NULL,starts TEXT NOT NULL,ends TEXT NOT NULL,area TEXT NOT NULL,title TEXT NOT NULL DEFAULT '',staff_id TEXT,duty INTEGER NOT NULL DEFAULT 0,public_holiday INTEGER NOT NULL DEFAULT 0,booking_id TEXT,note TEXT NOT NULL DEFAULT '',state TEXT NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','published','cancelled')),created_by TEXT NOT NULL,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 'CREATE INDEX IF NOT EXISTS club_shifts_day ON club_shifts(day,starts)',
 `CREATE TABLE IF NOT EXISTS club_shift_hands(shift_id TEXT NOT NULL,staff_id TEXT NOT NULL,created_utc TEXT NOT NULL,PRIMARY KEY(shift_id,staff_id))`,
 `CREATE TABLE IF NOT EXISTS club_timesheets(id TEXT PRIMARY KEY,shift_id TEXT NOT NULL UNIQUE,staff_id TEXT NOT NULL,started TEXT NOT NULL,finished TEXT NOT NULL,break_mins INTEGER NOT NULL DEFAULT 0,note TEXT NOT NULL DEFAULT '',state TEXT NOT NULL DEFAULT 'submitted' CHECK(state IN ('submitted','approved','queried')),query_note TEXT NOT NULL DEFAULT '',approved_by TEXT,approved_utc TEXT,exported_utc TEXT,history_json TEXT NOT NULL DEFAULT '[]',created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_duty_logs(day TEXT PRIMARY KEY,staff_id TEXT NOT NULL,checks_json TEXT NOT NULL DEFAULT '{}',notes TEXT NOT NULL DEFAULT '',incidents TEXT NOT NULL DEFAULT '',handover TEXT NOT NULL DEFAULT '',opened_utc TEXT NOT NULL,closed_utc TEXT,updated_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_staff_setup(key TEXT PRIMARY KEY,done_utc TEXT,done_by TEXT NOT NULL DEFAULT '',note TEXT NOT NULL DEFAULT '')`
];
const ready=new WeakSet();
export async function ensureStaff(env,db){
 if(ready.has(env))return;for(const s of DDL)await db.prepare(s).run();
 const cols=async t=>new Set(((await db.prepare('PRAGMA table_info('+t+')').all()).results||[]).map(c=>c.name));
 // Keep the engagement type when the hours were submitted, even if the member later changes roles.
 if(!(await cols('club_timesheets')).has('service_kind'))await db.prepare("ALTER TABLE club_timesheets ADD COLUMN service_kind TEXT").run();
 if(!(await cols('club_staff')).has('employer'))await db.prepare("ALTER TABLE club_staff ADD COLUMN employer TEXT NOT NULL DEFAULT 'club'").run();
 if(!(await cols('club_staff_creds')).has('vetted'))await db.prepare("ALTER TABLE club_staff_creds ADD COLUMN vetted TEXT NOT NULL DEFAULT 'club'").run();
 await ensureNotify(env,db);await ensureVenue(env,db);ready.add(env);
}

const parse=(s,d=[])=>{try{return JSON.parse(s||'')??d}catch{return d}};
const day=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&!isNaN(Date.parse(v+'T00:00:00Z'))?v:'';
const hhmm=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v||'')?v:'';
const mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
// Hours between two clock times (past midnight counts as the next day), less unpaid breaks.
export function hoursOf(start,finish,breakMins=0){let m=mins(finish)-mins(start);if(m<=0)m+=1440;return Math.max(0,Math.round((m-breakMins)/60*100)/100)}
const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const today=()=>new Date(Date.now()+10*36e5).toISOString().slice(0,10);// Brisbane, no daylight saving
const monday=d=>{const w=new Date(Date.parse(d+'T00:00:00Z')).getUTCDay();return addDays(d,-((w+6)%7))};
const dayType=(d,ph)=>ph?'Public holiday':({0:'Sunday',6:'Saturday'}[new Date(Date.parse(d+'T00:00:00Z')).getUTCDay()]||'Weekday');
const first=r=>(r.preferred_name||r.full_name||'').split(' ')[0]||'Staff member';
const cents=v=>{const s=String(v??'').replace(/[$,\s]/g,'');if(s==='')return 0;if(!/^\d{1,4}(\.\d{1,2})?$/.test(s))return null;return Math.round(Number(s)*100)};
// No long runs of digits in notes: card, licence and tax numbers do not belong here.
const noNumbers=(v,what)=>{if(/\d[\d\s-]{5,}\d/.test(v))fail(400,'Leave the number off. We only keep the '+what+', not card, licence or tax numbers.','no_numbers');return v};

// The committee's decision on outsourcing: the provider's name, and whether a resolution has been made.
export async function providerOf(db){const r=await db.prepare("SELECT * FROM club_staff_setup WHERE key='provider'").first();return {name:r?.note==='Ready SETCO'?PROVIDER_DEFAULT:r?.note||'',decided:!!r?.done_utc,decidedAt:r?.done_utc||null}}
const STAFF_SQL=`SELECT s.*,p.full_name,p.preferred_name,p.email,a.username FROM club_staff s JOIN club_accounts a ON a.id=s.account_id LEFT JOIN club_people p ON p.account_id=s.account_id`;
function staffOut(r,creds,{pay=false}={}){
 const mine=creds.filter(c=>c.staff_id===r.id).map(c=>({id:c.id,kind:c.kind,label:CREDS[c.kind]||c.kind,expiresOn:c.expires_on,current:!c.expires_on||c.expires_on>=today(),soon:!!c.expires_on&&c.expires_on>=today()&&c.expires_on<=addDays(today(),45),note:c.note,vetted:c.vetted||'club',vettedLabel:VETTED[c.vetted||'club'],sightedAt:c.sighted_utc}));
 return {id:r.id,accountId:r.account_id,name:r.full_name||r.username,firstName:first(r),position:r.position,areas:parse(r.areas_json),kind:r.kind,kindLabel:KINDS[r.kind]||r.kind,employer:r.employer||'club',employerLabel:EMPLOYERS[r.employer||'club'],
  manager:!!r.is_manager,events:!!r.is_events,canDuty:!!r.can_duty,availability:r.availability,startedOn:r.started_on,endedOn:r.ended_on,state:r.state,creds:mine,
  ...(pay?{award:r.award,awardLabel:AWARDS[r.award]||r.award,level:r.level,rate:(r.rate_cents/100).toFixed(2),payrollId:r.payroll_id,email:r.email||''}:{})};
}
const has=(person,kind)=>!!person?.creds.some(c=>c.kind===kind&&c.current);
// Plain-language roster checks. "stop" means fix it before the shift; "check" means look into it.
export function rosterChecks(shifts,people){
 const byId=new Map(people.map(p=>[p.id,p])),out=[],days=[...new Set(shifts.filter(s=>s.state!=='cancelled').map(s=>s.day))].sort();
 for(const d of days){
  const on=shifts.filter(s=>s.day===d&&s.state!=='cancelled'),staffed=on.filter(s=>s.staffId).map(s=>({s,p:byId.get(s.staffId)}));
  const say=(level,text,shiftId=null)=>out.push({day:d,level,text,shiftId});
  if(!on.some(s=>s.duty&&s.staffId))say('stop','No duty manager rostered. Someone has to be in charge on the day.');
  for(const s of on)if(!s.staffId)say('check','Open shift: '+(AREAS[s.area]||s.area)+' '+s.starts+' to '+s.ends+'.',s.id);
  for(const {s,p} of staffed){
   if(!p||p.state!=='active'){say('stop','A shift is rostered to someone who no longer works here.',s.id);continue}
   if(s.duty&&!p.canDuty)say('stop',p.firstName+' is down as duty manager but isn’t set up for it.',s.id);
   if(s.area==='bar'&&!has(p,'rsa')&&!has(p,'rmlv'))say('stop',p.firstName+' is on the bar without a current RSA. It’s needed within 30 days of starting.',s.id);
   if(s.area==='coaching'&&!has(p,'blue_card'))say('stop',p.firstName+' is coaching without a current blue card on file. No card, no start.',s.id);
   for(const c of p.creds)if(c.soon&&['rsa','rmlv','blue_card','first_aid','fss','approved_manager'].includes(c.kind))say('check',p.firstName+'’s '+c.label+' runs out on '+c.expiresOn+'.',s.id);
  }
  if(on.some(s=>s.area==='bar')&&!staffed.some(({p})=>has(p,'rmlv')||has(p,'approved_manager')))say('check','Bar open but no approved manager (RMLV) rostered. Check whether our licence needs one on site or reachable.');
  if(on.some(s=>s.area==='kitchen')&&!staffed.some(({p})=>has(p,'fss')))say('check','Kitchen open but no food safety supervisor rostered. They need to be reachable while food is handled.');
  if(staffed.length&&!staffed.some(({p})=>has(p,'first_aid')))say('check','No first aider rostered.');
  const seen=new Map();
  for(const {s,p} of staffed){
   if(!p)continue;const a=mins(s.starts),b=mins(s.ends)<=a?mins(s.ends)+1440:mins(s.ends);
   for(const [x,y,o] of seen.get(p.id)||[])if(a<y&&x<b)say('stop',p.firstName+' is rostered on two shifts at once.',s.id);
   seen.set(p.id,[...(seen.get(p.id)||[]),[a,b,s.id]]);
  }
 }
 return out;
}
const shiftOut=(r,people)=>{const p=people.find(x=>x.id===r.staff_id);return {id:r.id,day:r.day,starts:r.starts,ends:r.ends,area:r.area,areaLabel:AREAS[r.area]||r.area,title:r.title,staffId:r.staff_id||null,who:p?p.firstName:'',duty:!!r.duty,publicHoliday:!!r.public_holiday,bookingId:r.booking_id||null,note:r.note,state:r.state,hours:hoursOf(r.starts,r.ends),hands:r.hands?r.hands.split(','):[]}};
const sheetOut=(r,people)=>{const p=people.find(x=>x.id===r.staff_id);return {id:r.id,shiftId:r.shift_id,staffId:r.staff_id,who:p?p.firstName:'',day:r.day,area:AREAS[r.area]||r.area,rostered:r.starts?r.starts+' to '+r.ends:'',started:r.started,finished:r.finished,breakMins:r.break_mins,hours:hoursOf(r.started,r.finished,r.break_mins),note:r.note,state:r.state,queryNote:r.query_note,approvedAt:r.approved_utc,exportedAt:r.exported_utc,corrections:parse(r.history_json).length}};

async function load(db,{from,to}){
 const rows=(await db.prepare(STAFF_SQL+' ORDER BY s.state,p.full_name').all()).results||[];
 const creds=(await db.prepare('SELECT * FROM club_staff_creds WHERE removed_utc IS NULL ORDER BY kind').all()).results||[];
 const shifts=(await db.prepare(`SELECT sh.*,(SELECT group_concat(staff_id) FROM club_shift_hands h WHERE h.shift_id=sh.id) AS hands FROM club_shifts sh WHERE day>=? AND day<=? AND state<>'cancelled' ORDER BY day,starts`).bind(from,to).all()).results||[];
 return {rows,creds,shifts};
}
async function sheets(db,where,binds){
 return (await db.prepare(`SELECT t.*,sh.day,sh.area,sh.starts,sh.ends FROM club_timesheets t JOIN club_shifts sh ON sh.id=t.shift_id WHERE ${where} ORDER BY sh.day DESC,sh.starts LIMIT 300`).bind(...binds).all()).results||[];
}
const range=url=>{const from=monday(day(url.searchParams.get('from'))||today());return {from,to:addDays(from,13)}};

// ---------- Roster actions shared by the committee and the managers ----------
async function rosterAction(db,actor,b,action,at){
 const staffRow=async sid=>sid?db.prepare("SELECT * FROM club_staff WHERE id=? AND state='active'").bind(field(sid,40)).first():null;
 if(action==='shift-save'){
  const d=day(b.day),s=hhmm(b.starts),e=hhmm(b.ends),area=field(b.area,20);
  if(!d||!s||!e||!(area in AREAS))fail(400,'A shift needs a day, a start, a finish and an area.','shift_required');
  if(s===e)fail(400,'Start and finish can’t be the same time.','shift_times');
  const sid=field(b.staffId,40)||null;if(sid&&!(await staffRow(sid)))fail(404,'That person isn’t on the active staff list.','not_found');
  const vals=[d,s,e,area,field(b.title,80),sid,b.duty?1:0,b.publicHoliday?1:0,field(b.bookingId,40)||null,field(b.note,300)];
  if(b.id){
   const r=await db.prepare("UPDATE club_shifts SET day=?,starts=?,ends=?,area=?,title=?,staff_id=?,duty=?,public_holiday=?,booking_id=?,note=?,updated_utc=? WHERE id=? AND state<>'cancelled'").bind(...vals,at,field(b.id,40)).run();
   if(!r.meta.changes)fail(404,'That shift isn’t on the roster.','not_found');
   const sh=await db.prepare('SELECT * FROM club_shifts WHERE id=?').bind(field(b.id,40)).first();
   if(sh.state==='published'&&sid){const p=await db.prepare('SELECT account_id FROM club_staff WHERE id=?').bind(sid).first();if(p)await enqueue(db,{announcementId:sh.id,title:'Roster change: '+AREAS[area]+' on '+d+', '+s+' to '+e,only:[p.account_id],kind:'urgent'})}
   return sh.id;
  }
  const nid=id();
  await db.prepare('INSERT INTO club_shifts(id,day,starts,ends,area,title,staff_id,duty,public_holiday,booking_id,note,state,created_by,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(nid,...vals,'draft',actor,at,at).run();
  return nid;
 }
 if(action==='shift-cancel'){
  const sh=await db.prepare("SELECT * FROM club_shifts WHERE id=? AND state<>'cancelled'").bind(field(b.id,40)).first();
  if(!sh)fail(404,'That shift isn’t on the roster.','not_found');
  if(await db.prepare('SELECT 1 FROM club_timesheets WHERE shift_id=?').bind(sh.id).first())fail(409,'Hours have been entered for this shift, so it stays on the record.','has_timesheet');
  await db.prepare("UPDATE club_shifts SET state='cancelled',updated_utc=? WHERE id=?").bind(at,sh.id).run();
  if(sh.state==='published'&&sh.staff_id){const p=await db.prepare('SELECT account_id FROM club_staff WHERE id=?').bind(sh.staff_id).first();if(p)await enqueue(db,{announcementId:sh.id,title:'Shift cancelled: '+(AREAS[sh.area]||sh.area)+' on '+sh.day,only:[p.account_id],kind:'urgent'})}
  return sh.id;
 }
 if(action==='publish'){
  const from=day(b.from),to=day(b.to);if(!from||!to||to<from)fail(400,'Pick the days to publish.','invalid_dates');
  const drafts=(await db.prepare("SELECT sh.*,s.account_id FROM club_shifts sh LEFT JOIN club_staff s ON s.id=sh.staff_id WHERE sh.state='draft' AND sh.day>=? AND sh.day<=?").bind(from,to).all()).results||[];
  if(!drafts.length)fail(409,'There are no draft shifts in those days.','nothing_to_publish');
  await db.prepare("UPDATE club_shifts SET state='published',updated_utc=? WHERE state='draft' AND day>=? AND day<=?").bind(at,from,to).run();
  const who=[...new Set(drafts.map(r=>r.account_id).filter(Boolean))];
  if(who.length)await enqueue(db,{announcementId:'roster-'+from,title:'Your roster is out: '+from+' to '+to,only:who,kind:'urgent'});
  const open=drafts.filter(r=>!r.staff_id);
  if(open.length){const all=((await db.prepare("SELECT account_id,areas_json FROM club_staff WHERE state='active'").all()).results||[]).filter(r=>open.some(o=>parse(r.areas_json).includes(o.area))).map(r=>r.account_id);
   if(all.length)await enqueue(db,{announcementId:'open-'+from,title:open.length+' open shift'+(open.length>1?'s':'')+' up for grabs: '+from+' to '+to,only:all,kind:'urgent'})}
  return 'published';
 }
 if(action==='assign'){
  const sh=await db.prepare("SELECT * FROM club_shifts WHERE id=? AND state<>'cancelled'").bind(field(b.shiftId,40)).first();if(!sh)fail(404,'That shift isn’t on the roster.','not_found');
  const p=await staffRow(b.staffId);if(!p)fail(404,'That person isn’t on the active staff list.','not_found');
  await db.prepare('UPDATE club_shifts SET staff_id=?,updated_utc=? WHERE id=?').bind(p.id,at,sh.id).run();
  await db.prepare('DELETE FROM club_shift_hands WHERE shift_id=?').bind(sh.id).run();
  if(sh.state==='published')await enqueue(db,{announcementId:sh.id,title:'You’ve got the shift: '+(AREAS[sh.area]||sh.area)+' on '+sh.day+', '+sh.starts+' to '+sh.ends,only:[p.account_id],kind:'urgent'});
  return sh.id;
 }
 if(['approve','query','correct'].includes(action)){
  const t=await db.prepare('SELECT * FROM club_timesheets WHERE id=?').bind(field(b.id,40)).first();if(!t)fail(404,'Those hours aren’t on the list.','not_found');
  const p=await db.prepare('SELECT account_id FROM club_staff WHERE id=?').bind(t.staff_id).first();
  if(action==='approve'){
   if(t.state==='approved')fail(409,'Already approved.','already_approved');
   await db.prepare("UPDATE club_timesheets SET state='approved',approved_by=?,approved_utc=?,query_note='',updated_utc=? WHERE id=?").bind(actor,at,at,t.id).run();
  }else if(action==='query'){
   if(t.state==='approved')fail(409,'Approved hours can only be corrected, with a reason.','already_approved');
   const note=field(b.note,300);if(!note)fail(400,'Say what needs checking.','note_required');
   await db.prepare("UPDATE club_timesheets SET state='queried',query_note=?,updated_utc=? WHERE id=?").bind(note,at,t.id).run();
   if(p)await enqueue(db,{announcementId:t.id,title:'Please check your hours for '+t.started+': '+note,only:[p.account_id],kind:'urgent'});
  }else{
   // Records are only changed to fix a mistake, and the earlier values are kept.
   const s=hhmm(b.started),f=hhmm(b.finished),br=Math.max(0,Math.min(600,parseInt(b.breakMins,10)||0)),why=field(b.reason,300);
   if(!s||!f||!why)fail(400,'A correction needs the right times and the reason.','correction_required');
   if(t.exported_utc)fail(409,'These hours have gone to payroll. Fix them there too, then note it here.','already_exported');
   const hist=[...parse(t.history_json),{at,by:actor,started:t.started,finished:t.finished,breakMins:t.break_mins,reason:why}];
   await db.prepare('UPDATE club_timesheets SET started=?,finished=?,break_mins=?,history_json=?,updated_utc=? WHERE id=?').bind(s,f,br,JSON.stringify(hist),at,t.id).run();
  }
  return t.id;
 }
 if(action==='cred-save'){
  const p=await db.prepare('SELECT * FROM club_staff WHERE id=?').bind(field(b.staffId,40)).first();if(!p)fail(404,'That person isn’t on the staff list.','not_found');
  const kind=field(b.kind,20);if(!(kind in CREDS))fail(400,'Choose which card or certificate it is.','invalid_kind');
  const exp=b.expiresOn?day(b.expiresOn):'';if(b.expiresOn&&!exp)fail(400,'Use a real expiry date, or leave it blank if it doesn’t expire.','invalid_date');
  const note=noNumbers(field(b.note,200),'kind and expiry date');
  await db.prepare('UPDATE club_staff_creds SET removed_utc=? WHERE staff_id=? AND kind=? AND removed_utc IS NULL').bind(at,p.id,kind).run();
  const vetted=b.vetted==='provider'?'provider':'club';
  await db.prepare('INSERT INTO club_staff_creds(id,staff_id,kind,expires_on,note,sighted_by,sighted_utc,vetted) VALUES(?,?,?,?,?,?,?,?)').bind(id(),p.id,kind,exp,note,actor,at,vetted).run();
  return p.id;
 }
 if(action==='cred-remove'){
  const r=await db.prepare('UPDATE club_staff_creds SET removed_utc=? WHERE id=? AND removed_utc IS NULL').bind(at,field(b.id,40)).run();
  if(!r.meta.changes)fail(404,'That record isn’t on file.','not_found');return 'removed';
 }
 if(action==='mark-exported'){
  const from=day(b.from),to=day(b.to);if(!from||!to||to<from)fail(400,'Pick the pay period.','invalid_dates');
  const r=await db.prepare("UPDATE club_timesheets SET exported_utc=?,updated_utc=? WHERE state='approved' AND exported_utc IS NULL AND shift_id IN (SELECT id FROM club_shifts WHERE day>=? AND day<=?)").bind(at,at,from,to).run();
  return r.meta.changes||0;
 }
 return undefined;
}
const ROSTER_ACTIONS=['shift-save','shift-cancel','publish','assign','approve','query','correct','cred-save','cred-remove','mark-exported'];

// Approved hours for the payroll software (one row per shift). The payroll software applies the
// award's penalty rates and loadings, works out tax and super, lodges STP and sends the pay slips.
export async function payrollCsv(db,from,to,employer=''){
 const providerName=(await providerOf(db)).name||PROVIDER_DEFAULT;
 const rows=(await db.prepare(`SELECT t.*,sh.day,sh.area,sh.public_holiday,s.payroll_id,s.employer,s.kind,s.position,s.rate_cents,s.award,s.level,p.full_name FROM club_timesheets t JOIN club_shifts sh ON sh.id=t.shift_id JOIN club_staff s ON s.id=t.staff_id LEFT JOIN club_people p ON p.account_id=s.account_id
  WHERE t.state='approved' AND sh.day>=? AND sh.day<=? ORDER BY p.full_name,sh.day,t.started`).bind(from,to).all()).results||[];
 const who=employer in EMPLOYERS?employer:'';
 const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
 const head=['employer','payroll_id','name','employment','award','level','date','day_type','area','position','start','finish','unpaid_break_mins','hours','base_hourly_rate','already_exported'];
 const lines=[head.join(',')];
 for(const r of rows.filter(r=>PAID.includes(r.kind)&&(!who||(r.employer||'club')===who)))lines.push([(r.employer||'club')==='provider'?providerName:'Sandy Sports Club',r.payroll_id,r.full_name,KINDS[r.kind],AWARDS[r.award]||r.award,r.level,r.day,dayType(r.day,r.public_holiday),AREAS[r.area]||r.area,r.position,r.started,r.finished,r.break_mins,hoursOf(r.started,r.finished,r.break_mins).toFixed(2),(r.rate_cents/100).toFixed(2),r.exported_utc?'yes':'no'].map(cell).join(','));
 return new Response(lines.join('\r\n')+'\r\n',{status:200,headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="${who==='provider'?'provider-hours':who==='club'?'sandy-club-payroll':'sandy-payroll'}-${from}-to-${to}.csv"`,'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
}
const options={areas:AREAS,kinds:KINDS,awards:AWARDS,creds:CREDS,dutyOpen:DUTY_OPEN,dutyClose:DUTY_CLOSE,employers:EMPLOYERS,vetted:VETTED};

// ---------- Committee: Staff and rosters desk ----------
export async function committeeStaffEndpoint(req,env,path,identity){
 requireRole(identity,ACCESS_GROUPS.people);
 const db=dbFor(env);await ensureStaff(env,db);const at=now(),url=new URL(req.url);
 if(path==='/api/committee/staff/payroll.csv'){
  const from=day(url.searchParams.get('from')),to=day(url.searchParams.get('to'));
  if(!from||!to||to<from)fail(400,'Pick the pay period.','invalid_dates');
  return payrollCsv(db,from,to,url.searchParams.get('employer')||'');
 }
 if(req.method==='POST'){
  const b=await payload(req,8000),action=field(b.action,20);
  if(ROSTER_ACTIONS.includes(action)){await rosterAction(db,identity.id,b,action,at);await audit(db,identity,'staff_'+action,'staff',field(b.id||b.shiftId||b.staffId||'',40)||action,at).run()}
  else if(VENUE_ACTIONS.includes(action)){await venueAction(db,identity.id,b,action,at);await audit(db,identity,'venue_'+action,'venue',field(b.id||'',40)||action,at).run()}
  else if(action==='staff-add'){
   const who=field(b.member,120).toLowerCase();if(!who)fail(400,'Type the member’s username or email.','member_required');
   const m=await db.prepare("SELECT a.id FROM club_accounts a LEFT JOIN club_people p ON p.account_id=a.id WHERE a.role='member' AND a.state='active' AND (lower(a.username)=? OR lower(p.email)=?) LIMIT 1").bind(who,who).first();
   if(!m)fail(404,'No active member with that username or email. They need to join first.','not_found');
   const was=await db.prepare('SELECT id,state FROM club_staff WHERE account_id=?').bind(m.id).first();
   if(was?.state==='active')fail(409,'They’re already on the staff list.','already_staff');
   if(was)await db.prepare("UPDATE club_staff SET state='active',ended_on='',started_on=?,updated_utc=? WHERE id=?").bind(day(b.startedOn)||today(),at,was.id).run();
   else await db.prepare('INSERT INTO club_staff(id,account_id,started_on,created_utc,updated_utc) VALUES(?,?,?,?,?)').bind(id(),m.id,day(b.startedOn)||today(),at,at).run();
   await audit(db,identity,'staff_add','staff',m.id,at).run();
  }else if(action==='staff-save'){
   const p=await db.prepare('SELECT * FROM club_staff WHERE id=?').bind(field(b.id,40)).first();if(!p)fail(404,'That person isn’t on the staff list.','not_found');
   const kind=field(b.kind,20),award=PAID.includes(kind)?field(b.award,10):'na',rate=cents(b.rate);
   if(!(kind in KINDS)||!(award in AWARDS))fail(400,'Choose how they’re engaged, and their award.','invalid_staff');
   if(rate===null)fail(400,'Pay rate should be dollars and cents, like 28.50.','invalid_rate');
   if(PAID.includes(kind)&&b.award==='na')fail(400,'Employees need an award checked, or award free.','award_required');
   const areas=Array.isArray(b.areas)?[...new Set(b.areas.filter(a=>a in AREAS))]:[];
   const payrollId=field(b.payrollId,40);if(/^\d{8,9}$/.test(payrollId.replace(/\s/g,'')))fail(400,'That looks like a tax file number. Use the employee ID from the payroll software instead.','tfn_refused');
   const employer=b.employer==='provider'?'provider':'club';
   if(employer==='provider'&&!(await providerOf(db)).decided)fail(409,'Bringing Ready SET Co-op in is a committee call. Once the committee decides, note it on the Employer set-up tile and you can mark people as placed.','no_provider');
   await db.prepare('UPDATE club_staff SET position=?,areas_json=?,kind=?,award=?,level=?,rate_cents=?,payroll_id=?,is_manager=?,is_events=?,can_duty=?,started_on=?,employer=?,updated_utc=? WHERE id=?')
    .bind(field(b.position,60),JSON.stringify(areas),kind,award,field(b.level,40),PAID.includes(kind)?rate:0,payrollId,b.manager?1:0,b.events?1:0,b.canDuty||b.manager||b.events?1:0,day(b.startedOn)||p.started_on,employer,at,p.id).run();
   await audit(db,identity,'staff_save','staff',p.id,at).run();
  }else if(action==='staff-end'){
   const p=await db.prepare("SELECT * FROM club_staff WHERE id=? AND state='active'").bind(field(b.id,40)).first();if(!p)fail(404,'That person isn’t on the active staff list.','not_found');
   const end=day(b.endedOn)||today();
   await db.prepare("UPDATE club_staff SET state='ended',ended_on=?,is_manager=0,is_events=0,can_duty=0,updated_utc=? WHERE id=?").bind(end,at,p.id).run();
   await db.prepare("UPDATE club_shifts SET staff_id=NULL,updated_utc=? WHERE staff_id=? AND day>? AND state<>'cancelled' AND id NOT IN (SELECT shift_id FROM club_timesheets)").bind(at,p.id,end).run();
   await audit(db,identity,'staff_end','staff',p.id,at).run();
  }else if(action==='provider'){
   const name=field(b.name,80)||PROVIDER_DEFAULT,decided=!!b.decided;
   if(!decided&&(await db.prepare("SELECT 1 FROM club_staff WHERE employer='provider' AND state='active'").first()))fail(409,'A few people are still marked as placed by Ready SET Co-op. Move them back to the club first.','provider_in_use');
   await db.prepare("INSERT INTO club_staff_setup(key,done_utc,done_by,note) VALUES('provider',?,?,?) ON CONFLICT(key) DO UPDATE SET done_utc=excluded.done_utc,done_by=excluded.done_by,note=excluded.note").bind(decided?at:null,decided?identity.id:'',name).run();
   await audit(db,identity,'staff_provider','staff','provider',at).run();
  }else if(action==='setup'){
   const key=field(b.key,20);if(!SETUP.some(([k])=>k===key))fail(400,'Unknown set-up item.','invalid_setup');
   await db.prepare('INSERT INTO club_staff_setup(key,done_utc,done_by,note) VALUES(?,?,?,?) ON CONFLICT(key) DO UPDATE SET done_utc=excluded.done_utc,done_by=excluded.done_by,note=excluded.note').bind(key,b.done?at:null,b.done?identity.id:'',field(b.note,200)).run();
  }else fail(400,'Unknown staff action.','invalid_action');
 }else if(req.method!=='GET')fail(405,'Use the Staff and rosters desk.','method_not_allowed');
 const r=range(url),{rows,creds,shifts}=await load(db,r);
 const people=rows.map(x=>staffOut(x,creds,{pay:true})),active=people.filter(p=>p.state==='active');
 const roster=shifts.map(s=>shiftOut(s,people));
 const setup=Object.fromEntries(((await db.prepare('SELECT * FROM club_staff_setup').all()).results||[]).map(x=>[x.key,{done:!!x.done_utc,at:x.done_utc,note:x.note}]));
 const duty=((await db.prepare('SELECT * FROM club_duty_logs ORDER BY day DESC LIMIT 30').all()).results||[]).map(d=>({day:d.day,who:people.find(p=>p.id===d.staff_id)?.firstName||'',closed:!!d.closed_utc,incidents:d.incidents,handover:d.handover,notes:d.notes}));
 return json({canEdit:true,today:today(),range:r,...await venueData(db),staff:people,roster,checks:rosterChecks(roster,active),timesheets:(await sheets(db,"t.state<>'approved' OR sh.day>=?",[addDays(r.from,-28)])).map(t=>sheetOut(t,people)),
  setup:SETUP.map(([key,label,link,who])=>({key,label,link,provider:who==='provider',...(setup[key]||{done:false})})),provider:await providerOf(db),duty,options});
}

// ---------- Members: My work ----------
export async function memberWorkEndpoint(req,env,path,identity){
 const db=dbFor(env);await requireMember(env,db,identity);await ensureStaff(env,db);
 const at=now(),url=new URL(req.url);
 const meRow=await db.prepare(STAFF_SQL+" WHERE s.account_id=? AND s.state='active'").bind(identity.id).first();
 if(!meRow){if(req.method!=='GET')fail(403,'This is for club staff.','staff_only');return json({staff:null})}
 const lead=!!(meRow.is_manager||meRow.is_events);
 if(path==='/api/member/work/payroll.csv'){
  if(!meRow.is_manager)fail(403,'The club manager exports hours for payroll.','manager_only');
  const from=day(url.searchParams.get('from')),to=day(url.searchParams.get('to'));if(!from||!to||to<from)fail(400,'Pick the pay period.','invalid_dates');
  return payrollCsv(db,from,to,url.searchParams.get('employer')||'');
 }
 if(req.method==='POST'){
  const b=await payload(req,8000),action=field(b.action,20);
  if(ROSTER_ACTIONS.includes(action)){
   if(!lead)fail(403,'Only the club manager and the events manager change the roster.','manager_only');
   if(action==='mark-exported'&&!meRow.is_manager)fail(403,'The club manager marks hours as sent to payroll.','manager_only');
   await rosterAction(db,identity.id,b,action,at);
  }else if(VENUE_ACTIONS.includes(action)){
   if(!lead)fail(403,'Only the events manager and the club manager handle bookings.','manager_only');
   await venueAction(db,identity.id,b,action,at);
  }else if(action==='hours'){
   const sh=await db.prepare("SELECT * FROM club_shifts WHERE id=? AND staff_id=? AND state='published'").bind(field(b.shiftId,40),meRow.id).first();
   if(!sh)fail(404,'That shift isn’t one of yours.','not_found');
   if(sh.day>today())fail(409,'Enter your hours after the shift.','too_early');
   const s=hhmm(b.started),f=hhmm(b.finished),br=Math.max(0,Math.min(600,parseInt(b.breakMins,10)||0));
   if(!s||!f)fail(400,'Enter when you started and finished.','times_required');
   const t=await db.prepare('SELECT * FROM club_timesheets WHERE shift_id=?').bind(sh.id).first();
   if(t?.state==='approved')fail(409,'These hours are approved. Ask the manager if something’s wrong.','already_approved');
   if(t)await db.prepare("UPDATE club_timesheets SET started=?,finished=?,break_mins=?,note=?,state='submitted',updated_utc=? WHERE id=?").bind(s,f,br,field(b.note,300),at,t.id).run();
   else await db.prepare('INSERT INTO club_timesheets(id,shift_id,staff_id,started,finished,break_mins,note,created_utc,updated_utc,service_kind) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id(),sh.id,meRow.id,s,f,br,field(b.note,300),at,at,meRow.kind).run();
  }else if(action==='hand-up'||action==='hand-down'){
   const sh=await db.prepare("SELECT * FROM club_shifts WHERE id=? AND state='published' AND staff_id IS NULL AND day>=?").bind(field(b.shiftId,40),today()).first();
   if(!sh)fail(404,'That shift has been filled or has gone.','not_found');
   if(action==='hand-up'){
    if(!parse(meRow.areas_json).includes(sh.area))fail(409,'That shift is outside your areas. Ask the manager.','wrong_area');
    await db.prepare('INSERT INTO club_shift_hands(shift_id,staff_id,created_utc) VALUES(?,?,?) ON CONFLICT DO NOTHING').bind(sh.id,meRow.id,at).run();
   }else await db.prepare('DELETE FROM club_shift_hands WHERE shift_id=? AND staff_id=?').bind(sh.id,meRow.id).run();
  }else if(action==='availability'){
   await db.prepare('UPDATE club_staff SET availability=?,updated_utc=? WHERE id=?').bind(field(b.availability,400),at,meRow.id).run();
  }else if(action==='duty'){
   const d=today();
   const mine=await db.prepare("SELECT 1 FROM club_shifts WHERE day=? AND staff_id=? AND duty=1 AND state='published'").bind(d,meRow.id).first();
   if(!mine)fail(403,'You’re not duty manager today.','not_on_duty');
   const log=await db.prepare('SELECT * FROM club_duty_logs WHERE day=?').bind(d).first();
   if(log?.closed_utc)fail(409,'Today’s duty log is closed.','duty_closed');
   const checks=Object.fromEntries(Object.keys({...DUTY_OPEN,...DUTY_CLOSE}).filter(k=>b.checks?.[k]).map(k=>[k,at]));
   const vals=[JSON.stringify(checks),field(b.notes,1500),field(b.incidents,1500),field(b.handover,1500)];
   if(log)await db.prepare('UPDATE club_duty_logs SET staff_id=?,checks_json=?,notes=?,incidents=?,handover=?,updated_utc=? WHERE day=?').bind(meRow.id,...vals,at,d).run();
   else await db.prepare('INSERT INTO club_duty_logs(day,staff_id,checks_json,notes,incidents,handover,opened_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?)').bind(d,meRow.id,...vals,at,at).run();
   if(b.close){
    const missing=Object.keys(DUTY_CLOSE).filter(k=>!checks[k]);
    if(missing.length)fail(400,'Before you close: '+missing.map(k=>DUTY_CLOSE[k].toLowerCase()).join('; ')+'.','close_checks');
    await db.prepare('UPDATE club_duty_logs SET closed_utc=? WHERE day=?').bind(at,d).run();
    const leads=((await db.prepare("SELECT account_id FROM club_staff WHERE state='active' AND (is_manager=1 OR is_events=1) AND account_id<>?").bind(identity.id).all()).results||[]).map(r=>r.account_id);
    if(leads.length)await enqueue(db,{announcementId:'duty-'+d,title:'Duty log closed for '+d+(vals[2]?' (incident noted)':''),only:leads,kind:'urgent'});
   }
  }else fail(400,'Unknown work action.','invalid_action');
 }else if(req.method!=='GET')fail(405,'Use the My work tab.','method_not_allowed');

 const r=range(url);
 const span={from:lead?r.from:addDays(today(),-14),to:lead?r.to:addDays(today(),28)};
 const {rows,creds,shifts}=await load(db,{from:addDays(span.from,0),to:span.to});
 const people=rows.map(x=>staffOut(x,creds)),me=people.find(p=>p.id===meRow.id),active=people.filter(p=>p.state==='active');
 const all=shifts.map(s=>shiftOut(s,people));
 const visible=all.filter(s=>s.state==='published'||lead);
 const mineSheets=(await sheets(db,'t.staff_id=? AND sh.day>=?',[meRow.id,addDays(today(),-42)])).map(t=>sheetOut(t,people));
 const myShifts=((await db.prepare("SELECT * FROM club_shifts WHERE staff_id=? AND state='published' AND day>=? AND day<=? ORDER BY day,starts").bind(meRow.id,addDays(today(),-14),addDays(today(),28)).all()).results||[]).map(s=>({...shiftOut(s,people),timesheet:mineSheets.find(t=>t.shiftId===s.id)||null}));
 const open=visible.filter(s=>!s.staffId&&s.state==='published'&&s.day>=today()&&me.areas.includes(s.area)).map(s=>({...s,handUp:s.hands.includes(me.id),hands:undefined}));
 const onToday=all.filter(s=>s.day===today()&&s.state==='published'&&s.staffId);
 const dm=onToday.find(s=>s.duty);
 const dutyToday=dm&&dm.staffId===me.id?await db.prepare('SELECT * FROM club_duty_logs WHERE day=?').bind(today()).first():null;
 const out={provider:await providerOf(db),staff:me,lead,clubManager:!!meRow.is_manager,today:today(),options,myShifts,open,
  onDuty:dm?{who:dm.who,starts:dm.starts,ends:dm.ends}:null,team:onToday.map(s=>({who:s.who,area:s.areaLabel,starts:s.starts,ends:s.ends,duty:s.duty})),
  duty:dm&&dm.staffId===me.id?{day:today(),checks:parse(dutyToday?.checks_json,{}),notes:dutyToday?.notes||'',incidents:dutyToday?.incidents||'',handover:dutyToday?.handover||'',closed:!!dutyToday?.closed_utc,lastHandover:(await db.prepare('SELECT day,handover FROM club_duty_logs WHERE day<? ORDER BY day DESC LIMIT 1').bind(today()).first())||null}:null,
  timesheets:mineSheets,bookingsToday:await bookingsToday(db,today())};
 if(lead){
  out.range=r;out.people=active.map(p=>({...p,hands:undefined}));out.roster=visible;out.checks=rosterChecks(visible,active);
  out.approvals=(await sheets(db,"t.state<>'approved'",[])).map(t=>sheetOut(t,people));
  Object.assign(out,await venueData(db));
  out.dutyLogs=((await db.prepare('SELECT * FROM club_duty_logs ORDER BY day DESC LIMIT 14').all()).results||[]).map(d=>({day:d.day,who:people.find(p=>p.id===d.staff_id)?.firstName||'',closed:!!d.closed_utc,incidents:d.incidents,handover:d.handover,notes:d.notes}));
 }
 return json(out);
}
