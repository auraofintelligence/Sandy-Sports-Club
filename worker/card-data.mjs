// Card locators never confer authority. Ownership and helper access are checked against live records.
import {fail,dbFor,requireRole,membersOpen,MEMBER_ADMIN,now,ACCESS_GROUPS} from './shared.mjs';
import {memberSafeguardFlags,TERMS_VERSION} from './member-safeguards.mjs';
import {ensureFamilyTables} from './family.mjs';
import {ageOn} from '../avatars.js';
import {CARD_DDL} from './card-schema.mjs';
const ready=new WeakSet();
export async function cardDB(env){
 const db=dbFor(env);
 if(!ready.has(env)){
  await ensureFamilyTables(env,db);
  for(const sql of CARD_DDL)await db.prepare(sql).run();
  ready.add(env);
 }
 return db;
}
export function requireCardsOpen(env,identity){
 requireRole(identity,['member',...MEMBER_ADMIN]);
 if(!membersOpen(env))fail(409,'Founding member cards are not open.','cards_closed');
}
export const PERSON_SELECT=`SELECT p.id,p.account_id,p.preferred_name,p.full_name,p.status,p.membership_class,p.joined_on,
 g.guardian_account_id,g.withdrawn_utc,g.participation_permission,g.dob,
 a.id AS owner_id,a.state AS owner_state,a.role AS owner_role
 FROM club_people p LEFT JOIN club_guardian_links g ON g.child_person_id=p.id
 LEFT JOIN club_accounts a ON a.id=COALESCE(p.account_id,g.guardian_account_id)`;
export const ownerId=p=>p.account_id||p.guardian_account_id;
export const personName=p=>p.preferred_name||p.full_name;
// Same latest-record and provenance checks as memberSafeguardFlags, expressed in SQL for bounded reports.
export const ADULT_CTE=`WITH safeguard_rows AS (
 SELECT s.*,ROW_NUMBER() OVER(PARTITION BY json_extract(s.body_json,'$.ownerId') ORDER BY s.updated_utc DESC,s.id DESC) AS position
 FROM club_records s WHERE s.kind='safeguard' AND json_extract(s.body_json,'$.sandyMemberSafeguard')=1
), adult_owners AS (
 SELECT json_extract(s.body_json,'$.ownerId') AS account_id,
 (json_extract(s.body_json,'$.fields.termsAccepted')=1 AND json_extract(s.body_json,'$.fields.termsVersion')='${TERMS_VERSION}') AS hours_allowed FROM safeguard_rows s
 WHERE s.position=1 AND json_extract(s.body_json,'$.fields.ageBand')='adult'
 AND EXISTS(SELECT 1 FROM club_revisions r WHERE r.resource_kind='record' AND r.resource_id=s.id AND r.resource_version=1
 AND ((r.operation='safeguard_self_declared' AND r.actor_role='member') OR (r.operation='safeguard_verified' AND r.actor_role IN (${ACCESS_GROUPS.safeguarding.map(r=>"'"+r+"'").join(',')}))))
)`;
export const LIVE_PERSON_SQL=`p.status='active' AND a.state='active' AND a.role='member'
 AND (p.account_id IS NOT NULL OR (g.withdrawn_utc IS NULL AND g.participation_permission=1 AND g.dob>date('now','+10 hours','-18 years')))`;
export function livePerson(p){
 return !!(p&&p.status==='active'&&p.owner_state==='active'&&p.owner_role==='member'&&
  (p.account_id||(!p.withdrawn_utc&&p.participation_permission&&p.dob&&ageOn(p.dob)<18)));
}
export async function ownedPerson(db,identity,personId){
 requireRole(identity,['member']);
 if((await memberSafeguardFlags(db,identity.id)).ageBand!=='adult')fail(403,'Use your adult member or guardian account for cards.','adult_required');
 const p=await db.prepare(PERSON_SELECT+' WHERE p.id=? AND (p.account_id=? OR (p.account_id IS NULL AND g.guardian_account_id=? AND g.withdrawn_utc IS NULL))').bind(personId,identity.id,identity.id).first();
 if(!p)fail(404,'That member record is not linked to your account.','not_found');
 return p;
}
export function requireLivePerson(p){if(!livePerson(p))fail(409,'Membership or guardian participation permission is inactive.','membership_inactive')}
// Put ownership and current permissions in the write itself, as well as the initial read.
export function ownerGuard(p,identity,{participating=false}={}){
 const child=!p.account_id;
 return {sql:`EXISTS(SELECT 1 FROM club_people p JOIN club_accounts a ON a.id=?
  ${child?'JOIN club_guardian_links g ON g.child_person_id=p.id':''}
  WHERE p.id=? AND a.state='active' AND a.role='member'
  ${child?'AND p.account_id IS NULL AND g.guardian_account_id=a.id AND g.withdrawn_utc IS NULL':'AND p.account_id=a.id'}
  ${participating?"AND p.status='active'"+(child?" AND g.participation_permission=1 AND g.dob>date('now','+10 hours','-18 years')":'')+` AND a.id IN (${ADULT_CTE} SELECT account_id FROM adult_owners)`:''})`,args:[identity.id,p.id]};
}
export async function operatorAuthority(db,identity){
 requireRole(identity,['member',...MEMBER_ADMIN]);
 const at=now(),base=MEMBER_ADMIN.includes(identity.role);
 let flags=null;
 if(!base){
  flags=await memberSafeguardFlags(db,identity.id);
  const grant=await db.prepare('SELECT account_id FROM club_card_operators WHERE account_id=? AND revoked_utc IS NULL AND expires_utc>?').bind(identity.id,at).first();
  const member=await db.prepare("SELECT id FROM club_people WHERE account_id=? AND status='active'").bind(identity.id).first();
  if(!grant||!member||flags.ageBand!=='adult')fail(403,'Ask the Webmaster to give you event card-helper access.','card_helper_required');
 }
 const roles=MEMBER_ADMIN.map(r=>"'"+r+"'").join(',');
 return {sql:`EXISTS(SELECT 1 FROM club_accounts a WHERE a.id=? AND a.state='active' AND ${base?`a.role IN (${roles})`:
  `a.role='member' AND EXISTS(SELECT 1 FROM club_card_operators o WHERE o.account_id=a.id AND o.revoked_utc IS NULL AND o.expires_utc>strftime('%Y-%m-%dT%H:%M:%fZ','now')) AND EXISTS(SELECT 1 FROM club_people p WHERE p.account_id=a.id AND p.status='active') AND EXISTS(SELECT 1 FROM club_records r WHERE r.id=? AND r.version=?)`})`,
  args:base?[identity.id]:[identity.id,flags.recordId,flags.version]};
}
export async function preferences(db,personId){
 const r=await db.prepare('SELECT * FROM club_card_preferences WHERE person_id=?').bind(personId).first();
 return {recognitionEnabled:!!r?.recognition_enabled,hoursEnabled:!!r?.hours_enabled,leaderboardVisible:!!r?.leaderboard_visible,displayName:r?.display_name||'',version:r?.version||0};
}
export const cardShape=r=>r?{id:r.id,code:r.code,state:r.state,issuedAt:r.issued_utc,revokedAt:r.revoked_utc||null,url:'https://sandysportsclub.com/member-card.html#'+r.code}:null;
export async function totals(db,personId){
 const r=await db.prepare(`SELECT
 (SELECT COALESCE(SUM(minutes),0) FROM club_c_hour_entries WHERE person_id=? AND state='confirmed') AS minutes,
 (SELECT COALESCE(SUM(points),0) FROM club_recognition_awards WHERE person_id=? AND state='active') AS points,
 (SELECT COALESCE(SUM(points),0) FROM club_recognition_awards WHERE person_id=? AND state='active' AND category='fundraising') AS fundraising`).bind(personId,personId,personId).first();
 return {confirmedMinutes:r.minutes,recognitionPoints:r.points,fundraisingPoints:r.fundraising};
}
export async function cardOwnData(db,identity){
 // Export is still available after withdrawal or a profile being disabled.
 const people=(await db.prepare(PERSON_SELECT+' WHERE p.account_id=? OR (p.account_id IS NULL AND g.guardian_account_id=?)').bind(identity.id,identity.id).all()).results||[];
 const records=[];
 for(const p of people){
  const rows=async table=>(await db.prepare('SELECT * FROM '+table+' WHERE person_id=? ORDER BY '+(table==='club_member_cards'?'issued_utc':table==='club_recognition_awards'?'awarded_utc':'created_utc')).bind(p.id).all()).results||[];
  const hours=await rows('club_c_hour_entries'),awards=await rows('club_recognition_awards');
  const history=(await db.prepare("SELECT r.* FROM club_revisions r WHERE (r.resource_kind='card_preferences' AND r.resource_id=?) OR (r.resource_kind='c_hour' AND r.resource_id IN (SELECT id FROM club_c_hour_entries WHERE person_id=?)) ORDER BY r.at_utc,r.id").bind(p.id,p.id).all()).results||[];
  records.push({personId:p.id,name:personName(p),isChild:!p.account_id,preferences:await preferences(db,p.id),cards:await rows('club_member_cards'),cHours:hours,recognition:awards,history});
 }
 return records;
}
