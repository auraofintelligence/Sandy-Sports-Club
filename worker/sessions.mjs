// Sandy Sports Sessions: pop-up beach sessions in morning, midday and afternoon shifts.
// Each session is its own record (club_beach_sessions), linked to a club announcement so it shows on the
// calendar, lets members say they're coming to PLAY (announcement RSVPs) and reaches people by email.
// VOLUNTEERS are separate: they come to help, by shift and job, or say which days they're free.
// The Webmaster (member-records group) posts, changes and calls off sessions; one setting makes the
// visitor Sessions page public (the home page insert is always public).
import {fail,json,now,id,dbFor,payload,field,dateField,requireRole,audit,STAFF,MEMBER_ADMIN} from './shared.mjs';
import {ensureAnnouncements} from './announcements.mjs';
import {enqueue} from './notify.mjs';
import {SHIFTS} from './beach-conditions.mjs';
import {BEACHES} from './beaches.mjs';

export const HELP_ROLES=['Setting up and packing down','The stall and bracelets','Showing beginners the basics','Running the session','Music'];
const SHIFT_KEYS=Object.keys(SHIFTS);
const DDL=[
 `CREATE TABLE IF NOT EXISTS club_beach_sessions(id TEXT PRIMARY KEY,announcement_id TEXT NOT NULL,event_date TEXT NOT NULL,shift TEXT NOT NULL CHECK(shift IN ('morning','midday','afternoon')),
  event_time TEXT NOT NULL DEFAULT '',location TEXT NOT NULL DEFAULT '',name TEXT NOT NULL DEFAULT '',body TEXT NOT NULL DEFAULT '',state TEXT NOT NULL DEFAULT 'on' CHECK(state IN ('on','off')),
  created_by TEXT NOT NULL DEFAULT '',created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 'CREATE INDEX IF NOT EXISTS club_beach_sessions_date ON club_beach_sessions(state,event_date)',
 `CREATE TABLE IF NOT EXISTS club_session_helpers(session_id TEXT NOT NULL,account_id TEXT NOT NULL REFERENCES club_accounts(id),
  roles_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(roles_json)),note TEXT NOT NULL DEFAULT '',updated_utc TEXT NOT NULL,PRIMARY KEY(session_id,account_id))`,
 `CREATE TABLE IF NOT EXISTS club_session_offers(id TEXT PRIMARY KEY,account_id TEXT NOT NULL REFERENCES club_accounts(id),event_date TEXT NOT NULL,shift TEXT NOT NULL DEFAULT 'afternoon',
  event_time TEXT NOT NULL DEFAULT '',location TEXT NOT NULL DEFAULT '',roles_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(roles_json)),note TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'open' CHECK(state IN ('open','posted','declined','withdrawn')),session_id TEXT NOT NULL DEFAULT '',created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_volunteer_free(account_id TEXT NOT NULL REFERENCES club_accounts(id),event_date TEXT NOT NULL,
  shifts_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(shifts_json)),updated_utc TEXT NOT NULL,PRIMARY KEY(account_id,event_date))`,
 `CREATE TABLE IF NOT EXISTS club_session_presets(id TEXT PRIMARY KEY,label TEXT NOT NULL,shift TEXT NOT NULL,event_time TEXT NOT NULL DEFAULT '',location TEXT NOT NULL DEFAULT '',body TEXT NOT NULL DEFAULT '',created_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_utc TEXT NOT NULL)`];
const ready=new WeakSet();
async function ensure(env,db){if(ready.has(env))return;await ensureAnnouncements(env,db);for(const sql of DDL)await db.prepare(sql).run();ready.add(env)}
const today=()=>new Date(Date.now()+36e6).toISOString().slice(0,10);
const addDays=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const roles=v=>Array.isArray(v)?[...new Set(v.filter(r=>HELP_ROLES.includes(r)))]:[];
const shiftsOf=v=>Array.isArray(v)?SHIFT_KEYS.filter(k=>v.includes(k)):[];
const shiftOf=v=>SHIFT_KEYS.includes(v)?v:fail(400,'Choose morning, midday or afternoon.','invalid_shift');
const parse=s=>{try{return JSON.parse(s||'[]')}catch{return []}};
const NAME="COALESCE(NULLIF(p.preferred_name,''),NULLIF(p.full_name,''),NULLIF(a.display_name,''),a.username)";
const titleFor=(shift,name)=>'Sandy Sports Session · '+SHIFTS[shift].label+(name?': '+name:'');
const shape=r=>({id:r.id,announcementId:r.announcement_id,date:r.event_date,shift:r.shift,shiftLabel:SHIFTS[r.shift]?.label||r.shift,time:r.event_time,location:r.location,name:r.name,summary:r.body,state:r.state});
const upcoming=(db,from=today())=>db.prepare("SELECT s.* FROM club_beach_sessions s JOIN club_announcements a ON a.id=s.announcement_id AND a.archived_utc IS NULL WHERE s.state='on' AND s.event_date>=? ORDER BY s.event_date,CASE s.shift WHEN 'morning' THEN 1 WHEN 'midday' THEN 2 ELSE 3 END LIMIT 60").bind(from).all().then(r=>r.results||[]);

// The members' WhatsApp group invite link, set by the Webmaster in the Session builder. Shown only to signed-in members.
export const WHATSAPP=/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]{10,40}$/;
async function whatsappGroup(db){try{const r=await db.prepare("SELECT value FROM club_settings WHERE key='whatsapp_group'").first();return WHATSAPP.test(r?.value||'')?r.value:''}catch{return ''}}
// Members' standing availability and ways to help, from their own profiles (not specific dates).
async function usualHelpers(db){
 try{const {results=[]}=await db.prepare(`SELECT ${NAME} AS name,m.availability_json,m.helping_json FROM club_member_profiles m JOIN club_accounts a ON a.id=m.account_id AND a.state='active' LEFT JOIN club_people p ON p.account_id=a.id
  WHERE m.availability_json<>'[]' OR m.helping_json<>'[]' ORDER BY name`).all();
  return results.map(r=>({name:r.name,availability:parse(r.availability_json),helping:parse(r.helping_json)}))}catch{return []}
}
export async function sessionsPublic(env,db){
 if(env.SANDY_SESSIONS_PUBLIC==='enabled')return true;
 try{const r=await db.prepare("SELECT value FROM club_settings WHERE key='sessions_public'").first();return r?.value==='on'}catch{return false}
}
// People to tell when a session changes or is called off: players who said going/maybe, and its volunteers.
async function affected(db,s){
 const players=(await db.prepare("SELECT account_id FROM club_announcement_rsvps WHERE announcement_id=? AND response IN ('going','maybe')").bind(s.announcement_id).all()).results||[];
 const helpers=(await db.prepare('SELECT account_id FROM club_session_helpers WHERE session_id=?').bind(s.id).all()).results||[];
 return [...new Set([...players,...helpers].map(r=>r.account_id))];
}
async function createSessions(db,env,identity,{date,shifts,time,location,name,body}){
 const at=now(),made=[];
 for(const shift of shifts){
  const sid=id(),annId=id(),when=shifts.length===1&&time?time:SHIFTS[shift].time;
  await db.batch([
   db.prepare('INSERT INTO club_announcements(id,title,body,event_date,event_time,location,rsvp,audience,public_calendar,source_id,target_json,urgent,pinned,created_by,created_utc,updated_utc) VALUES(?,?,?,?,?,?,1,\'all\',1,\'\',\'\',0,0,?,?,?)')
    .bind(annId,titleFor(shift,name),body,date,when,location,identity.id,at,at),
   db.prepare('INSERT INTO club_beach_sessions(id,announcement_id,event_date,shift,event_time,location,name,body,created_by,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
    .bind(sid,annId,date,shift,when,location,name,body,identity.id,at,at)]);
  made.push({id:sid,announcementId:annId,shift});
 }
 // One heads-up for the whole post, not one per shift.
 const d=new Date(date+'T00:00:00Z').toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
 const label=shifts.map(s=>SHIFTS[s].label.toLowerCase()).join(' and ');
 const reach=await enqueue(db,{announcementId:made[0].announcementId,title:'Sandy Sports Session: '+d+', '+label+(location?' at '+location:''),audience:'all',target:{},kind:'notice'});
 await db.prepare('UPDATE club_announcements SET reach=? WHERE id=?').bind(reach,made[0].announcementId).run();
 for(const m of made)await audit(db,identity,'beach_session_posted','beach_session',m.id,at).run();
 return {made,reach};
}

export async function sessionsEndpoint(req,env,path,identity){
 const db=dbFor(env);
 // ---------- Public: the home page insert and the Sessions page ----------
 if(path==='/api/sessions'){
  if(req.method!=='GET')fail(405,'Sessions are read-only here.','method_not_allowed');
  await ensure(env,db);
  return json({shifts:SHIFTS,public:await sessionsPublic(env,db),sessions:(await upcoming(db)).map(shape)},200,{'Cache-Control':'public, max-age=60'});
 }
 // ---------- Volunteers (members): help at a session, say when you're free, offer to run one ----------
 if(path==='/api/member/sessions'){
  requireRole(identity,['member',...STAFF]);await ensure(env,db);
  if(req.method==='GET'){
   const list=await upcoming(db);
   const mine=new Map(((await db.prepare('SELECT session_id,roles_json,note FROM club_session_helpers WHERE account_id=?').bind(identity.id).all()).results||[]).map(r=>[r.session_id,r]));
   const counts=new Map(((await db.prepare('SELECT session_id,COUNT(*) n FROM club_session_helpers GROUP BY session_id').all()).results||[]).map(r=>[r.session_id,r.n]));
   const offers=(await db.prepare("SELECT * FROM club_session_offers WHERE account_id=? AND state IN ('open','posted') AND event_date>=? ORDER BY event_date").bind(identity.id,today()).all()).results||[];
   const free=(await db.prepare('SELECT event_date,shifts_json FROM club_volunteer_free WHERE account_id=? AND event_date BETWEEN ? AND ?').bind(identity.id,today(),addDays(today(),20)).all()).results||[];
   return json({roles:HELP_ROLES,shifts:SHIFTS,beaches:BEACHES.map(b=>b[0]),
    sessions:list.map(r=>({...shape(r),helpers:counts.get(r.id)||0,myHelp:mine.has(r.id)?{roles:parse(mine.get(r.id).roles_json),note:mine.get(r.id).note}:null})),
    offers:offers.map(o=>({id:o.id,date:o.event_date,shift:o.shift,time:o.event_time,location:o.location,roles:parse(o.roles_json),note:o.note,state:o.state})),
    free:Object.fromEntries(free.map(f=>[f.event_date,parse(f.shifts_json)])),whatsapp:await whatsappGroup(db)});
  }
  if(req.method!=='POST')fail(405,'Use the volunteer page.','method_not_allowed');
  const b=await payload(req,4000),at=now();
  if(b.action==='help'){
   const sid=field(b.sessionId,40),pick=roles(b.roles);
   if(!(await upcoming(db)).some(r=>r.id===sid))fail(404,'That session isn’t on any more.','not_found');
   if(!pick.length){await db.prepare('DELETE FROM club_session_helpers WHERE session_id=? AND account_id=?').bind(sid,identity.id).run();return json({ok:true,helping:false})}
   await db.prepare('INSERT INTO club_session_helpers(session_id,account_id,roles_json,note,updated_utc) VALUES(?,?,?,?,?) ON CONFLICT(session_id,account_id) DO UPDATE SET roles_json=excluded.roles_json,note=excluded.note,updated_utc=excluded.updated_utc')
    .bind(sid,identity.id,JSON.stringify(pick),field(b.note,300),at).run();
   return json({ok:true,helping:true});
  }
  if(b.action==='free'){
   const date=dateField(b.date,false);if(date<today()||date>addDays(today(),20))fail(400,'Pick a day in the next three weeks.','invalid_date');
   const pick=shiftsOf(b.shifts);
   if(!pick.length)await db.prepare('DELETE FROM club_volunteer_free WHERE account_id=? AND event_date=?').bind(identity.id,date).run();
   else await db.prepare('INSERT INTO club_volunteer_free(account_id,event_date,shifts_json,updated_utc) VALUES(?,?,?,?) ON CONFLICT(account_id,event_date) DO UPDATE SET shifts_json=excluded.shifts_json,updated_utc=excluded.updated_utc').bind(identity.id,date,JSON.stringify(pick),at).run();
   return json({ok:true,shifts:pick});
  }
  if(b.action==='offer'){
   const date=dateField(b.date,false);if(date<today())fail(400,'Pick today or a day coming up.','invalid_date');
   const open=await db.prepare("SELECT COUNT(*) n FROM club_session_offers WHERE account_id=? AND state='open'").bind(identity.id).first();
   if((open?.n||0)>=5)fail(409,'You’ve got five offers waiting already. Withdraw one first.','too_many_offers');
   const offerId=id();
   await db.prepare('INSERT INTO club_session_offers(id,account_id,event_date,shift,event_time,location,roles_json,note,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?,?,?)')
    .bind(offerId,identity.id,date,shiftOf(b.shift),field(b.time,40),field(b.location,140),JSON.stringify(roles(b.roles)),field(b.note,500),at,at).run();
   await audit(db,identity,'session_offered','session_offer',offerId,at).run();
   return json({ok:true,id:offerId},201);
  }
  if(b.action==='withdraw'){
   const r=await db.prepare("UPDATE club_session_offers SET state='withdrawn',updated_utc=? WHERE id=? AND account_id=? AND state='open'").bind(at,field(b.offerId,40),identity.id).run();
   if(!r.meta.changes)fail(404,'That offer isn’t open any more.','not_found');
   return json({ok:true});
  }
  fail(400,'Choose help, free, offer or withdraw.','invalid_action');
 }
 // ---------- Webmaster: the Session builder ----------
 if(path==='/api/committee/sessions'){
  requireRole(identity,MEMBER_ADMIN);await ensure(env,db);
  if(req.method==='GET'){
   const list=await upcoming(db);
   const rsvp=new Map(((await db.prepare("SELECT announcement_id,SUM(response='going') going,SUM(response='maybe') maybe,COALESCE(SUM(CASE WHEN response='going' THEN children END),0) kids FROM club_announcement_rsvps GROUP BY announcement_id").all()).results||[]).map(r=>[r.announcement_id,r]));
   const helpers=(await db.prepare(`SELECT h.session_id,h.roles_json,h.note,${NAME} AS name FROM club_session_helpers h JOIN club_accounts a ON a.id=h.account_id LEFT JOIN club_people p ON p.account_id=a.id ORDER BY h.updated_utc`).all()).results||[];
   const byId={};for(const h of helpers)(byId[h.session_id]??=[]).push({name:h.name,roles:parse(h.roles_json),note:h.note});
   const offers=(await db.prepare(`SELECT o.*,${NAME} AS name FROM club_session_offers o JOIN club_accounts a ON a.id=o.account_id LEFT JOIN club_people p ON p.account_id=a.id WHERE o.state='open' AND o.event_date>=? ORDER BY o.event_date,o.created_utc`).bind(today()).all()).results||[];
   const freeRows=(await db.prepare(`SELECT f.event_date,f.shifts_json,${NAME} AS name FROM club_volunteer_free f JOIN club_accounts a ON a.id=f.account_id LEFT JOIN club_people p ON p.account_id=a.id WHERE f.event_date BETWEEN ? AND ? ORDER BY name`).bind(today(),addDays(today(),20)).all()).results||[];
   const free={};for(const f of freeRows)for(const s of parse(f.shifts_json))((free[f.event_date]??={})[s]??=[]).push(f.name);
   const presets=(await db.prepare('SELECT * FROM club_session_presets ORDER BY created_utc').all()).results||[];
   return json({roles:HELP_ROLES,shifts:SHIFTS,beaches:BEACHES,public:await sessionsPublic(env,db),publicLocked:env.SANDY_SESSIONS_PUBLIC==='enabled',
    sessions:list.map(r=>{const c=rsvp.get(r.announcement_id)||{};return {...shape(r),players:{going:c.going||0,maybe:c.maybe||0,kids:c.kids||0},helpers:byId[r.id]||[]}}),
    offers:offers.map(o=>({id:o.id,name:o.name,date:o.event_date,shift:o.shift,time:o.event_time,location:o.location,roles:parse(o.roles_json),note:o.note})),
    free,usual:await usualHelpers(db),whatsapp:await whatsappGroup(db),presets:presets.map(p=>({id:p.id,label:p.label,shift:p.shift,time:p.event_time,location:p.location,body:p.body}))});
  }
  if(req.method!=='POST')fail(405,'Use the Session builder.','method_not_allowed');
  const b=await payload(req,6000),at=now();
  if(b.action==='whatsapp'){
   requireRole(identity,['webmaster']);
   const url=field(b.url,200);if(url&&!WHATSAPP.test(url))fail(400,'Paste the group’s invite link. It starts with https://chat.whatsapp.com/','invalid_whatsapp');
   await db.prepare("INSERT INTO club_settings(key,value,updated_utc) VALUES('whatsapp_group',?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_utc=excluded.updated_utc").bind(url,at).run();
   await audit(db,identity,url?'whatsapp_group_link_set':'whatsapp_group_link_cleared','setting','whatsapp_group',at).run();
   return json({ok:true,whatsapp:await whatsappGroup(db)});
  }
  if(b.action==='post'){
   const date=dateField(b.date,false);if(date<today())fail(400,'Pick today or a day coming up.','invalid_date');
   const shifts=shiftsOf(b.shifts);if(!shifts.length)fail(400,'Tick at least one shift.','invalid_shift');
   const location=field(b.location,140);if(!location)fail(400,'Say which beach.','invalid_location');
   const out=await createSessions(db,env,identity,{date,shifts,time:field(b.time,40),location,name:field(b.name,80),body:field(b.body,1500)});
   const offerId=field(b.offerId,40);
   if(offerId)await db.prepare("UPDATE club_session_offers SET state='posted',session_id=?,updated_utc=? WHERE id=? AND state='open'").bind(out.made[0].id,at,offerId).run();
   return json({ok:true,...out},201);
  }
  const sid=field(b.id,40),s=sid?await db.prepare("SELECT * FROM club_beach_sessions WHERE id=? AND state='on'").bind(sid).first():null;
  if(b.action==='change'){
   if(!s)fail(404,'That session isn’t on any more.','not_found');
   const date=b.date?dateField(b.date,false):s.event_date;if(date<today())fail(400,'Pick today or a day coming up.','invalid_date');
   const shift=b.shift?shiftOf(b.shift):s.shift,time=field(b.time,40)||SHIFTS[shift].time,location=field(b.location,140)||s.location;
   const name=typeof b.name==='string'?field(b.name,80):s.name,body=typeof b.body==='string'?field(b.body,1500):s.body;
   await db.batch([
    db.prepare('UPDATE club_beach_sessions SET event_date=?,shift=?,event_time=?,location=?,name=?,body=?,updated_utc=? WHERE id=?').bind(date,shift,time,location,name,body,at,sid),
    db.prepare('UPDATE club_announcements SET title=?,event_date=?,event_time=?,location=?,body=?,updated_utc=? WHERE id=?').bind(titleFor(shift,name),date,time,location,body,at,s.announcement_id)]);
   const who=await affected(db,s);
   const told=who.length?await enqueue(db,{announcementId:s.announcement_id,title:titleFor(shift,name)+' now '+time+' at '+location,kind:'urgent',only:who}):0;
   await audit(db,identity,'beach_session_changed','beach_session',sid,at).run();
   return json({ok:true,told});
  }
  if(b.action==='calloff'){
   if(!s)fail(404,'That session isn’t on any more.','not_found');
   const who=await affected(db,s);
   await db.batch([db.prepare("UPDATE club_beach_sessions SET state='off',updated_utc=? WHERE id=?").bind(at,sid),
    db.prepare('UPDATE club_announcements SET archived_utc=?,updated_utc=? WHERE id=? AND archived_utc IS NULL').bind(at,at,s.announcement_id)]);
   const told=who.length?await enqueue(db,{announcementId:s.announcement_id,title:titleFor(s.shift,s.name)+', '+s.location,kind:'cancelled',only:who}):0;
   await audit(db,identity,'beach_session_called_off','beach_session',sid,at).run();
   return json({ok:true,told});
  }
  if(b.action==='decline'){
   const r=await db.prepare("UPDATE club_session_offers SET state='declined',updated_utc=? WHERE id=? AND state='open'").bind(at,field(b.offerId,40)).run();
   if(!r.meta.changes)fail(404,'That offer isn’t open any more.','not_found');
   return json({ok:true});
  }
  if(b.action==='preset'){
   const label=field(b.label,60);if(label.length<2)fail(400,'Give the preset a short name.','invalid_preset');
   const n=await db.prepare('SELECT COUNT(*) n FROM club_session_presets').first();if((n?.n||0)>=12)fail(409,'Twelve presets is plenty. Remove one first.','too_many_presets');
   const pid=id();await db.prepare('INSERT INTO club_session_presets(id,label,shift,event_time,location,body,created_utc) VALUES(?,?,?,?,?,?,?)').bind(pid,label,shiftOf(b.shift),field(b.time,40),field(b.location,140),field(b.body,1500),at).run();
   return json({ok:true,id:pid},201);
  }
  if(b.action==='unpreset'){await db.prepare('DELETE FROM club_session_presets WHERE id=?').bind(field(b.presetId,40)).run();return json({ok:true})}
  if(b.action==='public'){
   requireRole(identity,['webmaster']);
   await db.prepare("INSERT INTO club_settings(key,value,updated_utc) VALUES('sessions_public',?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_utc=excluded.updated_utc").bind(b.on===true?'on':'off',at).run();
   await audit(db,identity,b.on===true?'sessions_page_public':'sessions_page_private','setting','sessions_public',at).run();
   return json({ok:true,public:await sessionsPublic(env,db)});
  }
  fail(400,'Choose post, change, calloff, decline, preset, unpreset or public.','invalid_action');
 }
 fail(404,'No sessions endpoint at that address.','not_found');
}
