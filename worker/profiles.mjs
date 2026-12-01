// Sandy member profiles: sports, skill, availability, Film Club and crew skills, helping out.
// Directory is opt-in and adult members only. Connections are mutual; either side can block.
// Contact details are shown only to connected members, and only if the member chose to share them.
import {fail,json,now,dbFor,payload,field,version,requireRole,audit,membersOpen,STAFF,MEMBER_ADMIN} from './shared.mjs';
import {memberSafeguardFlags} from './member-safeguards.mjs';
import {validAvatar,validDob,ageOn} from '../avatars.js';
import {earnedBadges} from '../badges.js';
const DDL=[`CREATE TABLE IF NOT EXISTS club_member_profiles(account_id TEXT PRIMARY KEY REFERENCES club_accounts(id),bio TEXT NOT NULL DEFAULT '',sports_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(sports_json)),skill_level TEXT NOT NULL DEFAULT '' CHECK(skill_level IN ('','new','social','competitive','coach')),availability_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(availability_json)),film_member INTEGER NOT NULL DEFAULT 0 CHECK(film_member IN (0,1)),crew_skills_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(crew_skills_json)),helping_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(helping_json)),directory_visible INTEGER NOT NULL DEFAULT 0 CHECK(directory_visible IN (0,1)),show_town INTEGER NOT NULL DEFAULT 0 CHECK(show_town IN (0,1)),share_contact INTEGER NOT NULL DEFAULT 0 CHECK(share_contact IN (0,1)),dob TEXT NOT NULL DEFAULT '',avatar_id TEXT NOT NULL DEFAULT '',photo TEXT,picture_type TEXT NOT NULL DEFAULT '' CHECK(picture_type IN ('','avatar','photo')),id_verified_utc TEXT,id_verified_by TEXT,id_verified_type TEXT NOT NULL DEFAULT '',version INTEGER NOT NULL DEFAULT 1,updated_utc TEXT NOT NULL)`,
 `CREATE TABLE IF NOT EXISTS club_member_connections(low_id TEXT NOT NULL REFERENCES club_accounts(id),high_id TEXT NOT NULL REFERENCES club_accounts(id),requested_by TEXT NOT NULL,state TEXT NOT NULL CHECK(state IN ('pending','connected','blocked')),blocked_by TEXT,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL,PRIMARY KEY(low_id,high_id),CHECK(low_id<high_id))`];
const ready=new WeakSet();
export async function ensureProfileTables(env,db){if(ready.has(env))return;for(const sql of DDL)await db.prepare(sql).run();ready.add(env)}
export const SPORTS=['Mixed beach volleyball','Beach tennis','Pickleball','AirBadminton','Roundnet','Flag football','Beach soccer','Beach rugby','AFL crossover','Beach handball','Netball crossover','Ultimate frisbee / flying disc','Beach cricket','Beach bocce','Sand-trap golf','Beach flags and sprints','Tug of war','Sumo and beach wrestling','Fitness and movement','Multi-sport'];
export const CREW=['Camera','Sound','Editing','Directing','Writing','Acting','Lighting','Projection and screen','Live streaming','Photography','Producing','Music'];
export const HELPING=['Setting up courts','Running a session','Coaching','First aid','Events and markets','Social media','Grants and admin','Driving and transport','Cooking and catering'];
export const AVAILABILITY=['Weekday morning','Weekday afternoon','Weekday evening','Weekend morning','Weekend afternoon','School holidays','Occasional events'];
const SKILLS=['','new','social','competitive','coach'];
export const ID_TYPES=['Driver licence','Passport','Proof of age card','Photo ID card','Other government photo ID'];
// Photos arrive as a small square JPEG data URL prepared in the browser.
export function cleanPhoto(value,fail){
 if(typeof value!=='string'||value.length>200000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value))fail(400,'Upload a JPG, PNG or WebP photo.','invalid_photo');
 const head=atob(value.slice(23,31));if(head.charCodeAt(0)!==0xff||head.charCodeAt(1)!==0xd8)fail(400,'Upload a JPG, PNG or WebP photo.','invalid_photo');
 return value;
}
export function photoResponse(dataUrl){
 const bin=atob(dataUrl.slice(23)),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return new Response(bytes,{headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
const pictureOf=r=>r&&r.picture_type?{type:r.picture_type,avatarId:r.avatar_id||''}:null;
const photoUrl=id=>'/api/member/photo/'+id;
// Known options plus at most one free-text "Other: …" entry from the "add specifics" box.
const RENAMED={'Ultimate and flying disc':'Ultimate frisbee / flying disc'};
const pick=(list,allowed)=>{if(!Array.isArray(list))return [];const known=[...new Set(list.map(x=>RENAMED[x]||x).filter(x=>allowed.includes(x)))];
 const other=list.find(x=>typeof x==='string'&&x.startsWith('Other: '));const text=other?other.slice(7).replace(/\s+/g,' ').trim().slice(0,80):'';return text?[...known,'Other: '+text]:known};
const parse=s=>{try{return JSON.parse(s||'[]')}catch{return []}};
// Badges for a set of members, worked out in three queries whatever the number of members.
export async function badgesFor(env,db,ids){
 const out=new Map();if(!ids.length)return out;
 const q=ids.map(()=>'?').join(','),until=env.SANDY_FOUNDING_UNTIL||'';// no cutoff until the founders agree one
 const rows=(await db.prepare(`SELECT a.id,p.joined_on,m.* FROM club_accounts a JOIN club_people p ON p.account_id=a.id LEFT JOIN club_member_profiles m ON m.account_id=a.id WHERE a.id IN (${q})`).bind(...ids).all()).results||[];
 let goingRows=[];try{goingRows=(await db.prepare(`SELECT account_id,COUNT(*) AS n FROM club_announcement_rsvps WHERE response='going' AND account_id IN (${q}) GROUP BY account_id`).bind(...ids).all()).results||[]}catch{}// no events yet
 const going=new Map(goingRows.map(r=>[r.account_id,r.n]));
 const links=new Map();
 for(const r of (await db.prepare(`SELECT low_id,high_id FROM club_member_connections WHERE state='connected' AND (low_id IN (${q}) OR high_id IN (${q}))`).bind(...ids,...ids).all()).results||[])for(const x of [r.low_id,r.high_id])links.set(x,(links.get(x)||0)+1);
 for(const r of rows)out.set(r.id,earnedBadges({joinedOn:r.joined_on||'',foundingUntil:until,verified:!!r.id_verified_utc,picture:!!r.picture_type,bio:!!(r.bio||'').trim(),sports:parse(r.sports_json).length,availability:parse(r.availability_json).length,going:going.get(r.id)||0,film:!!r.film_member,crew:parse(r.crew_skills_json).length,helping:parse(r.helping_json).length,connections:links.get(r.id)||0}));
 return out;
}
const blank=()=>({picture:null,dob:'',verified:false,verifiedAt:null,bio:'',sports:[],skillLevel:'',availability:[],filmMember:false,crewSkills:[],helping:[],directoryVisible:false,showTown:false,shareContact:false,version:0});
function shape(r){return r?{picture:pictureOf(r),dob:r.dob||'',verified:!!r.id_verified_utc,verifiedAt:r.id_verified_utc||null,bio:r.bio,sports:parse(r.sports_json),skillLevel:r.skill_level,availability:parse(r.availability_json),filmMember:!!r.film_member,
 crewSkills:parse(r.crew_skills_json),helping:parse(r.helping_json),directoryVisible:!!r.directory_visible,showTown:!!r.show_town,shareContact:!!r.share_contact,version:r.version}:blank()}
const pair=(a,b)=>a<b?[a,b]:[b,a];
export async function requireMember(env,db,identity){
 requireRole(identity,['member']);
 if(!membersOpen(env))fail(409,'Member self-service is not open yet.','club_not_established');
 const me=await db.prepare("SELECT p.full_name,p.preferred_name,p.town,p.email,p.mobile,p.gender,p.audience_region,p.consent_contact FROM club_people p JOIN club_accounts a ON a.id=p.account_id WHERE p.account_id=? AND p.status='active' AND a.state='active' LIMIT 1").bind(identity.id).first();
 if(!me)fail(409,'There is no active membership linked to this account.','membership_not_active');
 if((await memberSafeguardFlags(db,identity.id)).ageBand!=='adult')fail(403,'Member profiles are for adult members.','adult_required');
 await ensureProfileTables(env,db);
 return me;
}
// Directory rows: active adult members who opted in. Adult status is the self-declared or verified safeguard check.
const DIRECTORY=`SELECT a.id,a.username,p.full_name,p.preferred_name,p.town,p.email,p.mobile,m.* FROM club_member_profiles m
 JOIN club_accounts a ON a.id=m.account_id AND a.state='active' AND a.role='member'
 JOIN club_people p ON p.account_id=a.id AND p.status='active'
 WHERE m.directory_visible=1 AND m.picture_type<>''`;
export async function profilesEndpoint(req,env,path,identity){
 const db=dbFor(env);
 if(path==='/api/committee/member-profiles'){
  requireRole(identity,MEMBER_ADMIN);await ensureProfileTables(env,db);
  const {results=[]}=await db.prepare(`SELECT a.id,a.username,p.full_name,p.preferred_name,p.town,p.email,p.mobile,p.joined_on,p.membership_class,p.gender,p.consent_contact,p.audience_region,m.*,v.username AS verifier FROM club_accounts a
   JOIN club_people p ON p.account_id=a.id LEFT JOIN club_member_profiles m ON m.account_id=a.id LEFT JOIN club_accounts v ON v.id=m.id_verified_by WHERE a.role='member' ORDER BY p.joined_on DESC,a.username LIMIT 1000`).all();
  return json({members:results.map(r=>({accountId:r.id,username:r.username,name:r.full_name,preferredName:r.preferred_name,town:r.town,email:r.email,mobile:r.mobile,
   joinedOn:r.joined_on,membershipClass:r.membership_class,gender:r.gender,audienceRegion:r.audience_region||'',contactConsent:!!r.consent_contact,idCheck:r.id_verified_utc?{type:r.id_verified_type,at:r.id_verified_utc,by:r.verifier||''}:null,profile:shape(r.account_id?r:null),photoUrl:r.picture_type==='photo'?photoUrl(r.id):null}))});
 }
 // Blue tick: a committee member or the Webmaster sighted photo ID in person and confirmed the date of birth.
 // Only the ID type is kept; ID numbers and copies of documents are never stored.
 if(path==='/api/committee/verify-id'){
  requireRole(identity,STAFF);await ensureProfileTables(env,db);
  if(req.method==='GET'){
   const {results=[]}=await db.prepare(`SELECT a.id,a.username,p.full_name,p.preferred_name,p.town,p.joined_on,m.avatar_id,m.picture_type,m.id_verified_utc,m.id_verified_type,v.username AS verifier
    FROM club_accounts a JOIN club_people p ON p.account_id=a.id AND p.status='active' LEFT JOIN club_member_profiles m ON m.account_id=a.id LEFT JOIN club_accounts v ON v.id=m.id_verified_by
    WHERE a.role='member' AND a.state='active' ORDER BY m.id_verified_utc IS NOT NULL,COALESCE(NULLIF(p.preferred_name,''),p.full_name) LIMIT 2000`).all();
   return json({members:results.map(r=>({accountId:r.id,username:r.username,name:r.preferred_name||r.full_name,fullName:r.full_name,town:r.town,joinedOn:r.joined_on,
    picture:r.picture_type?{type:r.picture_type,avatarId:r.avatar_id}:null,photoUrl:r.picture_type==='photo'?photoUrl(r.id):null,
    verified:!!r.id_verified_utc,idCheck:r.id_verified_utc?{type:r.id_verified_type,at:r.id_verified_utc,by:r.verifier||''}:null}))});
  }
  if(req.method!=='POST')fail(405,'Use the verify form.','method_not_allowed');
  const b=await payload(req,1000),target=field(b.accountId,40),at=now();
  const member=await db.prepare("SELECT a.id,m.dob,m.id_verified_utc FROM club_accounts a JOIN club_member_profiles m ON m.account_id=a.id WHERE a.id=? AND a.role='member' AND a.state='active'").bind(target).first();
  if(!member)fail(404,'That member has no profile yet. Ask them to finish joining first.','member_not_found');
  if(b.action==='revoke'){
   await db.prepare('UPDATE club_member_profiles SET id_verified_utc=NULL,id_verified_by=NULL,id_verified_type=\'\',version=version+1,updated_utc=? WHERE account_id=?').bind(at,target).run();
   await audit(db,identity,'id_verification_revoked','profile',target,at).run();return json({ok:true,verified:false});
  }
  if(b.action!=='verify')fail(400,'Choose verify or revoke.','invalid_action');
  if(b.sighted!==true)fail(400,'Confirm you sighted the photo ID in person.','sighting_required');
  const type=field(b.idType,40);if(!ID_TYPES.includes(type))fail(400,'Choose the type of ID you sighted.','invalid_id_type');
  const dob=field(b.dob,10);if(!validDob(dob)||ageOn(dob)<18)fail(400,'Enter the date of birth shown on the ID (18 or over).','invalid_dob');
  await db.prepare('UPDATE club_member_profiles SET dob=?,id_verified_utc=?,id_verified_by=?,id_verified_type=?,version=version+1,updated_utc=? WHERE account_id=?').bind(dob,at,identity.id,type,at,target).run();
  await audit(db,identity,'id_verified_in_person','profile',target,at).run();
  return json({ok:true,verified:true,dobCorrected:dob!==member.dob});
 }
 const photoMatch=path.match(/^\/api\/member\/photo\/([a-f0-9-]{36})$/);
 if(photoMatch&&req.method==='GET'){
  requireRole(identity,['member',...STAFF]);await ensureProfileTables(env,db);
  const target=photoMatch[1];
  // Committee can see member photos to recognise people when verifying ID in person.
  if(!STAFF.includes(identity.role)&&target!==identity.id){
   const [low,high]=pair(identity.id,target);
   if(!await db.prepare("SELECT 1 AS x FROM club_member_connections WHERE low_id=? AND high_id=? AND state='connected'").bind(low,high).first())fail(404,'Photo unavailable.','not_found');
  }
  const row=await db.prepare("SELECT photo FROM club_member_profiles WHERE account_id=? AND picture_type='photo' AND photo IS NOT NULL").bind(target).first();
  if(!row)fail(404,'Photo unavailable.','not_found');
  return photoResponse(row.photo);
 }
 const me=await requireMember(env,db,identity);
 if(path==='/api/member/picture'&&req.method==='POST'){
  const b=await payload(req,210000),at=now();
  let avatar='',photo=null,type='avatar';
  if(b.photo){photo=cleanPhoto(b.photo,fail);type='photo';avatar=validAvatar(b.avatarId)?b.avatarId:''}
  else if(validAvatar(b.avatarId))avatar=b.avatarId;
  else fail(400,'Pick a cartoon avatar or upload a photo.','picture_required');
  await db.prepare("INSERT INTO club_member_profiles(account_id,avatar_id,photo,picture_type,version,updated_utc) VALUES(?,?,?,?,1,?) ON CONFLICT(account_id) DO UPDATE SET avatar_id=CASE WHEN excluded.avatar_id<>'' THEN excluded.avatar_id ELSE avatar_id END,photo=excluded.photo,picture_type=excluded.picture_type,version=version+1,updated_utc=excluded.updated_utc")
   .bind(identity.id,avatar,photo,type,at).run();
  await audit(db,identity,'member_picture_saved','profile',identity.id,at).run();
  return json({ok:true,profile:shape(await db.prepare('SELECT * FROM club_member_profiles WHERE account_id=?').bind(identity.id).first()),photoUrl:type==='photo'?photoUrl(identity.id):null});
 }
 if(path==='/api/member/details'&&req.method==='POST'){
  const b=await payload(req,2000),town=field(b.town,100),region=field(b.audienceRegion,20),mobile=field(b.mobile,25),preferred=field(b.preferredName,60),at=now();
  if(!['local','regional','tourist','other'].includes(region))fail(400,'Choose your connection to Straddie.','invalid_details');
  if(mobile&&!/^[+0-9 ()-]{7,25}$/.test(mobile))fail(400,'Check the mobile number or leave it blank.','invalid_details');
  await db.prepare("UPDATE club_people SET preferred_name=?,town=?,audience_region=?,mobile=?,consent_contact=?,version=version+1,updated_by=?,updated_utc=? WHERE account_id=? AND status='active'").bind(preferred,town,region,mobile,b.contactConsent===true?1:0,identity.id,at,identity.id).run();
  await audit(db,identity,'member_details_updated','person',identity.id,at).run();
  return json({ok:true});
 }
 if(path==='/api/member/profile'){
  const row=await db.prepare('SELECT * FROM club_member_profiles WHERE account_id=?').bind(identity.id).first();
  if(req.method==='GET')return json({profile:shape(row),badges:(await badgesFor(env,db,[identity.id])).get(identity.id)||[],gender:me.gender||'',details:{fullName:me.full_name,preferredName:me.preferred_name,town:me.town,audienceRegion:me.audience_region,mobile:me.mobile,email:me.email,contactConsent:!!me.consent_contact},photoUrl:row?.picture_type==='photo'?photoUrl(identity.id):null,name:me.preferred_name||me.full_name,options:{sports:SPORTS,crew:CREW,helping:HELPING,availability:AVAILABILITY,skills:SKILLS.slice(1)}});
  if(req.method!=='POST')fail(405,'Use the profile form.','method_not_allowed');
  const b=await payload(req,6000),expected=version(b.version);
  if(expected!==(row?.version||0))fail(409,'Your profile changed in another window. Reload before saving.','conflict');
  const skill=field(b.skillLevel,20);if(!SKILLS.includes(skill))fail(400,'Choose a skill level.','invalid_profile');
  if(b.directoryVisible===true&&!row?.picture_type)fail(409,'Pick an avatar or photo before joining the directory.','picture_required');
  const v=[field(b.bio,400),JSON.stringify(pick(b.sports,SPORTS)),skill,JSON.stringify(pick(b.availability,AVAILABILITY)),b.filmMember===true?1:0,
   JSON.stringify(pick(b.crewSkills,CREW)),JSON.stringify(pick(b.helping,HELPING)),b.directoryVisible===true?1:0,b.showTown===true?1:0,b.shareContact===true?1:0];
  const at=now(),result=row?
   await db.prepare('UPDATE club_member_profiles SET bio=?,sports_json=?,skill_level=?,availability_json=?,film_member=?,crew_skills_json=?,helping_json=?,directory_visible=?,show_town=?,share_contact=?,version=version+1,updated_utc=? WHERE account_id=? AND version=?').bind(...v,at,identity.id,expected).run():
   await db.prepare('INSERT INTO club_member_profiles(account_id,bio,sports_json,skill_level,availability_json,film_member,crew_skills_json,helping_json,directory_visible,show_town,share_contact,version,updated_utc) SELECT ?,?,?,?,?,?,?,?,?,?,?,1,? WHERE NOT EXISTS(SELECT 1 FROM club_member_profiles WHERE account_id=?)').bind(identity.id,...v,at,identity.id).run();
  if(!result.meta.changes)fail(409,'Your profile changed in another window. Reload before saving.','conflict');
  await audit(db,identity,'member_profile_saved','profile',identity.id,at).run();
  return json({ok:true,profile:shape(await db.prepare('SELECT * FROM club_member_profiles WHERE account_id=?').bind(identity.id).first())});
 }
 if(path==='/api/member/directory'&&req.method==='GET'){
  const url=new URL(req.url),sport=field(url.searchParams.get('sport'),60),film=url.searchParams.get('film')==='1',q=field(url.searchParams.get('q'),60).toLowerCase();
  const {results=[]}=await db.prepare(DIRECTORY+' AND a.id<>? ORDER BY COALESCE(NULLIF(p.preferred_name,\'\'),p.full_name) LIMIT 1000').bind(identity.id).all();
  const {results:links=[]}=await db.prepare('SELECT * FROM club_member_connections WHERE low_id=? OR high_id=?').bind(identity.id,identity.id).all();
  const link=other=>links.find(l=>l.low_id===other||l.high_id===other);
  const members=results.filter(r=>{
   const l=link(r.id);if(l?.state==='blocked')return false;
   const p=shape(r);
   if(film&&!p.filmMember)return false;if(sport&&!p.sports.includes(sport))return false;
   if(q&&!((r.preferred_name||r.full_name)+' '+p.bio).toLowerCase().includes(q))return false;
   return true;
  }).map(r=>{
   const p=shape(r),l=link(r.id),connected=l?.state==='connected';
   return {accountId:r.id,verified:!!r.id_verified_utc,picture:{type:connected&&r.picture_type==='photo'?'photo':'avatar',avatarId:r.avatar_id},photoUrl:connected&&r.picture_type==='photo'?photoUrl(r.id):null,name:r.preferred_name||r.full_name,town:p.showTown?r.town:'',bio:p.bio,sports:p.sports,skillLevel:p.skillLevel,availability:p.availability,
    filmMember:p.filmMember,crewSkills:p.crewSkills,helping:p.helping,
    connection:!l?'none':l.state==='connected'?'connected':l.requested_by===identity.id?'requested':'incoming',
    ...(connected&&p.shareContact?{contact:{email:r.email,mobile:r.mobile}}:{})};
  });
  const badges=new Map();for(let i=0;i<members.length;i+=40)for(const [k,v] of await badgesFor(env,db,members.slice(i,i+40).map(m=>m.accountId)))badges.set(k,v);
  for(const m of members)m.badges=badges.get(m.accountId)||[];
  const mine=await db.prepare('SELECT directory_visible FROM club_member_profiles WHERE account_id=?').bind(identity.id).first();
  return json({members,visible:!!mine?.directory_visible,incoming:members.filter(m=>m.connection==='incoming').length});
 }
 if(path==='/api/member/connections'&&req.method==='POST'){
  const b=await payload(req,1000),other=field(b.accountId,40),action=field(b.action,20),at=now();
  if(!/^[a-f0-9-]{36}$/.test(other)||other===identity.id)fail(400,'Choose another member.','invalid_member');
  const [low,high]=pair(identity.id,other);
  const current=await db.prepare('SELECT * FROM club_member_connections WHERE low_id=? AND high_id=?').bind(low,high).first();
  if(current?.state==='blocked'&&!(action==='unblock'&&current.blocked_by===identity.id))fail(404,'That member is not available.','member_unavailable');
  if(action==='block'){
   await db.prepare("INSERT INTO club_member_connections(low_id,high_id,requested_by,state,blocked_by,created_utc,updated_utc) VALUES(?,?,?,'blocked',?,?,?) ON CONFLICT(low_id,high_id) DO UPDATE SET state='blocked',blocked_by=excluded.blocked_by,updated_utc=excluded.updated_utc").bind(low,high,identity.id,identity.id,at,at).run();
   return json({ok:true,connection:'blocked'});
  }
  if(action==='unblock'||action==='remove'||action==='decline'){
   await db.prepare('DELETE FROM club_member_connections WHERE low_id=? AND high_id=?').bind(low,high).run();
   return json({ok:true,connection:'none'});
  }
  const target=await db.prepare(DIRECTORY+' AND a.id=?').bind(other).first();
  if(!target)fail(404,'That member is not in the directory.','member_unavailable');
  if(action==='request'){
   if(current)return json({ok:true,connection:current.state==='connected'?'connected':current.requested_by===identity.id?'requested':'incoming'});
   const mine=await db.prepare('SELECT directory_visible FROM club_member_profiles WHERE account_id=?').bind(identity.id).first();
   if(!mine?.directory_visible)fail(409,'Turn on "Show me in the member directory" before connecting with others.','directory_required');
   await db.prepare("INSERT INTO club_member_connections(low_id,high_id,requested_by,state,created_utc,updated_utc) VALUES(?,?,?,'pending',?,?) ON CONFLICT DO NOTHING").bind(low,high,identity.id,at,at).run();
   return json({ok:true,connection:'requested'},201);
  }
  if(action==='accept'){
   const r=await db.prepare("UPDATE club_member_connections SET state='connected',updated_utc=? WHERE low_id=? AND high_id=? AND state='pending' AND requested_by<>?").bind(at,low,high,identity.id).run();
   if(!r.meta.changes)fail(409,'There is no request from this member to accept.','no_request');
   return json({ok:true,connection:'connected'});
  }
  fail(400,'Choose request, accept, decline, remove, block or unblock.','invalid_action');
 }
 fail(404,'That member service does not exist.','not_found');
}
