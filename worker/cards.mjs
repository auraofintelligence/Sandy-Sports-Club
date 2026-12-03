import {fail,json,now,id,payload,field,version,requireRole,audit,revision,MEMBER_ADMIN,membersOpen,dbFor} from './shared.mjs';
import {memberSafeguardFlags} from './member-safeguards.mjs';
import {cardDB,requireCardsOpen,PERSON_SELECT,ownerId,personName,livePerson,ownedPerson,requireLivePerson,ownerGuard,operatorAuthority,preferences,cardShape,totals,cardOwnData,ADULT_CTE,LIVE_PERSON_SQL} from './card-data.mjs';
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(s);
const code=()=> 'SSC-'+Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase().match(/.{5}/g).join('-');
export function normaliseCardCode(value){
 const text=field(value,200);
 let raw=text;
 if(text.startsWith('https://')){
  try{const u=new URL(text);if(u.origin!=='https://sandysportsclub.com'||u.pathname!=='/member-card.html'||u.search)return null;raw=u.hash.slice(1)}catch{return null}
 }
 const compact=raw.toUpperCase().replace(/[\s-]/g,'');
 return /^SSC[0-9A-F]{20}$/.test(compact)?'SSC-'+compact.slice(3).match(/.{5}/g).join('-'):null;
}
async function ownCards(db,identity){
 requireRole(identity,['member']);
 if((await memberSafeguardFlags(db,identity.id)).ageBand!=='adult')fail(403,'Use your adult member or guardian account.','adult_required');
 const people=(await db.prepare(PERSON_SELECT+" WHERE p.status='active' AND (p.account_id=? OR (p.account_id IS NULL AND g.guardian_account_id=? AND g.withdrawn_utc IS NULL)) ORDER BY p.account_id IS NULL,p.created_utc").bind(identity.id,identity.id).all()).results||[];
 const out=[];
 for(const p of people){
  const card=await db.prepare("SELECT * FROM club_member_cards WHERE person_id=? ORDER BY state='active' DESC,issued_utc DESC,id DESC LIMIT 1").bind(p.id).first();
  out.push({id:p.id,name:personName(p),isChild:!p.account_id,membershipClass:p.membership_class,joinedOn:p.joined_on,usable:livePerson(p),
   preferences:await preferences(db,p.id),card:cardShape(card),totals:await totals(db,p.id)});
 }
 return out;
}
async function savePreferences(db,identity,b){
 const p=await ownedPerson(db,identity,b.personId),current=await preferences(db,p.id);
 if(version(b.version)!==current.version)fail(409,'These choices changed. Reload before saving.','conflict');
 const displayName=field(b.displayName,40);
 if(b.leaderboardVisible===true&&!displayName)fail(400,'Choose the display name you want on the public leaderboard.','display_name_required');
 const enabling=(b.recognitionEnabled===true&&!current.recognitionEnabled)||(b.hoursEnabled===true&&!current.hoursEnabled)||(b.leaderboardVisible===true&&!current.leaderboardVisible);
 const enablingHours=b.hoursEnabled===true&&!current.hoursEnabled;
 if(enabling)requireLivePerson(p);
 if(enablingHours&&p.account_id&&!(await memberSafeguardFlags(db,identity.id)).optionalParticipation)fail(403,'Accept the optional participation terms in My privacy before trying C-hours.','participation_required');
 const at=now(),v={recognitionEnabled:b.recognitionEnabled===true,hoursEnabled:b.hoursEnabled===true,leaderboardVisible:b.leaderboardVisible===true,displayName},g=ownerGuard(p,identity,{participating:enabling});
 if(enablingHours&&p.account_id){const flags=await memberSafeguardFlags(db,identity.id);g.sql+=' AND EXISTS(SELECT 1 FROM club_records WHERE id=? AND version=?)';g.args.push(flags.recordId,flags.version)}
 const args=[v.recognitionEnabled?1:0,v.hoursEnabled?1:0,v.leaderboardVisible?1:0,displayName,identity.id,at];
 const write=current.version?db.prepare('UPDATE club_card_preferences SET recognition_enabled=?,hours_enabled=?,leaderboard_visible=?,display_name=?,updated_by=?,updated_utc=?,version=version+1 WHERE person_id=? AND version=? AND '+g.sql).bind(...args,p.id,current.version,...g.args):
  db.prepare('INSERT INTO club_card_preferences(recognition_enabled,hours_enabled,leaderboard_visible,display_name,updated_by,updated_utc,person_id) SELECT ?,?,?,?,?,?,? WHERE '+g.sql+' AND NOT EXISTS(SELECT 1 FROM club_card_preferences WHERE person_id=?)').bind(...args,p.id,...g.args,p.id);
 const [r]=await db.batch([write,
  revision(db,{kind:'card_preferences',resourceId:p.id,resourceVersion:current.version+1,action:p.account_id?'card_choices_saved':'guardian_card_choices_saved',actor:identity,at,snapshot:v,guarded:true}),
  audit(db,identity,'card_choices_saved','person',p.id,at,true)]);
 if(!r.meta.changes)fail(409,'These choices or your guardian link changed. Reload before saving.','conflict');
 return json({ok:true,preferences:await preferences(db,p.id)});
}
async function changeCard(db,identity,b){
 const p=await ownedPerson(db,identity,b.personId),at=now(),g=ownerGuard(p,identity,{participating:b.action!=='revoke'});
 if(!['issue','replace','revoke'].includes(b.action))fail(400,'Choose issue, replace or revoke.','invalid_action');
 if(b.action!=='revoke'){
  requireLivePerson(p);
  if(b.cardPermission!==true)fail(400,p.account_id?'Confirm you want a card for use at Sandy events.':'Confirm you authorise a card for this child at Sandy events.','card_permission_required');
  if(!uuid(b.requestId))fail(400,'Reload the card form before issuing a card.','request_id_required');
  const previous=await db.prepare('SELECT * FROM club_member_cards WHERE id=?').bind(b.requestId).first();
  if(previous){
   if(previous.person_id!==p.id||previous.issued_by!==identity.id)fail(409,'That card request has already been used.','conflict');
   return json({ok:true,card:cardShape(previous),replayed:true});
  }
 }
 const current=await db.prepare("SELECT * FROM club_member_cards WHERE person_id=? AND state='active'").bind(p.id).first();
 if(b.action==='issue'&&current)return json({ok:true,card:cardShape(current)});
 if(b.action!=='issue'&&(!current||b.cardId!==current.id))fail(409,'That card changed. Reload before replacing or revoking it.','conflict');
 const statements=[];
 if(current)statements.push(db.prepare("UPDATE club_member_cards SET state='revoked',revoked_by=?,revoked_utc=? WHERE id=? AND state='active' AND "+g.sql).bind(identity.id,at,current.id,...g.args));
 const newCode=b.action==='revoke'?null:code();
 if(newCode)statements.push(db.prepare("INSERT INTO club_member_cards(id,person_id,code,state,issued_by,issued_utc) SELECT ?,?,?,'active',?,? WHERE "+(current?'changes()=1 AND ':'')+g.sql+" AND NOT EXISTS(SELECT 1 FROM club_member_cards WHERE person_id=? AND state='active')").bind(b.requestId,p.id,newCode,identity.id,at,...g.args,p.id));
 statements.push(audit(db,identity,'member_card_'+b.action,'person',p.id,at,true));
 const results=await db.batch(statements);
 if(!results[0].meta.changes){
  if(b.action==='replace'){
   const saved=await db.prepare('SELECT * FROM club_member_cards WHERE id=? AND person_id=? AND issued_by=?').bind(b.requestId,p.id,identity.id).first();
   if(saved)return json({ok:true,card:cardShape(saved),replayed:true});
  }
  if(b.action==='issue'){
   const existing=await db.prepare("SELECT * FROM club_member_cards WHERE person_id=? AND state='active'").bind(p.id).first();
   if(existing)return json({ok:true,card:cardShape(existing)});
  }
  fail(409,'The card or guardian permission changed. Reload before saving.','conflict');
 }
 return json({ok:true,card:newCode?cardShape(await db.prepare('SELECT * FROM club_member_cards WHERE id=?').bind(b.requestId).first()):null},newCode?201:200);
}
async function helperAccess(req,db,identity){
 if(req.method==='GET'){
  let canOperate=false;
  try{await operatorAuthority(db,identity);canOperate=true}catch(e){if(![401,403].includes(e.status))throw e}
  const canManage=identity?.role==='webmaster';
  const operators=canManage?(await db.prepare(`SELECT o.*,a.username,a.state AS account_state FROM club_card_operators o JOIN club_accounts a ON a.id=o.account_id ORDER BY o.updated_utc DESC LIMIT 200`).all()).results.map(r=>({accountId:r.account_id,username:r.username,state:r.account_state,expiresAt:r.expires_utc,revokedAt:r.revoked_utc,version:r.version})):[];
  return json({canOperate,canManage,operators});
 }
 requireRole(identity,['webmaster']);
 if(req.method!=='POST')fail(405,'Use the helper access form.','method_not_allowed');
 const b=await payload(req,1500),at=now();
 if(!['grant','revoke'].includes(b.action))fail(400,'Choose grant or revoke.','invalid_action');
 const account=await db.prepare("SELECT id,username,state,role FROM club_accounts WHERE "+(b.action==='grant'?'username=? COLLATE NOCASE':'id=?')).bind(field(b.action==='grant'?b.username:b.accountId,100)).first();
 if(!account||account.role!=='member')fail(404,'Use the exact username of a member account.','member_not_found');
 const current=await db.prepare('SELECT * FROM club_card_operators WHERE account_id=?').bind(account.id).first();
 if(version(b.version)!==(current?.version||0))fail(409,'Helper access changed. Reload before saving.','conflict');
 let expires=current?.expires_utc||at;
 if(b.action==='grant'){
  if(account.state!=='active'||(await memberSafeguardFlags(db,account.id)).ageBand!=='adult'||!await db.prepare("SELECT id FROM club_people WHERE account_id=? AND status='active'").bind(account.id).first())fail(409,'Helpers need an active adult membership.','helper_inactive');
  if(!Number.isInteger(b.days)||b.days<1||b.days>90)fail(400,'Choose access lasting 1 to 90 days.','invalid_expiry');
  expires=new Date(Date.now()+b.days*86400000).toISOString();
 }
 const revoked=b.action==='revoke'?at:null;
 const authority="EXISTS(SELECT 1 FROM club_accounts WHERE id=? AND role='webmaster' AND state='active')";
 const write=current?db.prepare('UPDATE club_card_operators SET granted_by=?,expires_utc=?,revoked_utc=?,version=version+1,updated_utc=? WHERE account_id=? AND version=? AND '+authority).bind(identity.id,expires,revoked,at,account.id,current.version,identity.id):
  db.prepare('INSERT INTO club_card_operators(account_id,granted_by,expires_utc,revoked_utc,updated_utc) SELECT ?,?,?,?,? WHERE '+authority+' AND NOT EXISTS(SELECT 1 FROM club_card_operators WHERE account_id=?)').bind(account.id,identity.id,expires,revoked,at,identity.id,account.id);
 const [r]=await db.batch([write,audit(db,identity,'card_helper_'+b.action,'account',account.id,at,true)]);
 if(!r.meta.changes)fail(409,'Helper access changed. Reload before saving.','conflict');
 return json({ok:true,accountId:account.id,version:(current?.version||0)+1});
}
async function lookup(req,db,identity){
 await operatorAuthority(db,identity);
 if(req.method!=='POST')fail(405,'Submit the scanned code in the lookup form.','method_not_allowed');
 const b=await payload(req,800),code=normaliseCardCode(b.code);
 if(!code)fail(400,'Enter a Sandy card number or scan its QR code.','invalid_card_code');
 const c=await db.prepare('SELECT * FROM club_member_cards WHERE code=?').bind(code).first();
 if(!c||c.state!=='active')return json({status:c?'revoked':'unavailable',member:null});
 const p=await db.prepare(PERSON_SELECT+' WHERE p.id=?').bind(c.person_id).first();
 if(!livePerson(p)||(await memberSafeguardFlags(db,ownerId(p))).ageBand!=='adult')return json({status:'inactive',member:null});
 const pref=await preferences(db,p.id),count=await totals(db,p.id),flags=await memberSafeguardFlags(db,ownerId(p));
 const showHours=pref.hoursEnabled&&(!p.account_id||flags.optionalParticipation);
 await audit(db,identity,'member_card_looked_up','person',p.id,now()).run();
 return json({status:'active',card:{id:c.id,code:c.code},member:{personId:p.id,name:personName(p),isChild:!p.account_id,membershipClass:p.membership_class,
  recognitionEnabled:pref.recognitionEnabled,hoursEnabled:showHours,canConfirm:ownerId(p)!==identity.id,
  ...(pref.recognitionEnabled?{recognitionPoints:count.recognitionPoints}:{}),...(showHours?{confirmedMinutes:count.confirmedMinutes}:{})},
  notice:'A card identifies a record. Check with the person or guardian. It is not proof of identity, attendance, age or permission for a particular activity.'});
}
async function report(db,identity){
 requireRole(identity,MEMBER_ADMIN);
 const cards=await db.prepare("SELECT SUM(state='active') AS active,SUM(state='revoked') AS revoked FROM club_member_cards").first();
 const contributions=await db.prepare("SELECT COALESCE(SUM(CASE WHEN state='confirmed' THEN minutes ELSE 0 END),0) AS confirmedMinutes,COALESCE(SUM(state='proposed'),0) AS proposed,COALESCE(SUM(state='disputed'),0) AS disputed,COALESCE(SUM(state='withdrawn'),0) AS withdrawn FROM club_c_hour_entries").first();
 const recognition=await db.prepare("SELECT COALESCE(SUM(CASE WHEN state='active' THEN points ELSE 0 END),0) AS activePoints,COALESCE(SUM(CASE WHEN state='active' AND category='fundraising' THEN points ELSE 0 END),0) AS fundraisingPoints,COALESCE(SUM(state='reversed'),0) AS reversedAwards FROM club_recognition_awards").first();
 const days=(await db.prepare("SELECT date(ended_utc,'+10 hours') AS date,SUM(minutes) AS confirmedMinutes,COUNT(*) AS entries FROM club_c_hour_entries WHERE state='confirmed' AND ended_utc>=strftime('%Y-%m-%dT%H:%M:%fZ','now','-30 days') GROUP BY date(ended_utc,'+10 hours') ORDER BY date DESC").all()).results||[];
 return json({generatedAt:now(),cards:{active:cards.active||0,revoked:cards.revoked||0},contributions,recognition,confirmedContributionsLast30Days:days,
  notice:'Recorded card states and retained ledger totals, including historical records. Active card counts can include a subsequently inactive member. No money, sales, donations or unconfirmed time is counted as C-hours. Public leaderboard totals additionally require current membership and sharing choices.'});
}
export async function leaderboard(env){
 if(env.SANDY_SYNTHETIC_VIEW===true)return json({synthetic:true,recognition:[],cHours:[]});
 if(!membersOpen(env)||!env.DB?.prepare)return json({recognition:[],cHours:[]});
 const db=dbFor(env);
 const schema=await db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('club_member_cards','club_card_preferences','club_card_operators','club_c_hour_entries','club_recognition_awards')").first();
 if(schema.n!==5)return json({recognition:[],cHours:[]});
 // Public rows contain only the chosen alias and separate counters. No IDs, dates of birth, contact or activity narratives.
 const rows=(await db.prepare(ADULT_CTE+`, point_totals AS (
 SELECT person_id,SUM(points) AS points,SUM(CASE WHEN category='fundraising' THEN points ELSE 0 END) AS fundraising
 FROM club_recognition_awards WHERE state='active' GROUP BY person_id
), hour_totals AS (SELECT person_id,SUM(minutes) AS minutes FROM club_c_hour_entries WHERE state='confirmed' GROUP BY person_id), eligible AS (
 SELECT f.display_name,f.recognition_enabled,(f.hours_enabled=1 AND (p.account_id IS NULL OR ao.hours_allowed=1)) AS hours_enabled,COALESCE(pt.points,0) AS points,COALESCE(pt.fundraising,0) AS fundraising,COALESCE(ht.minutes,0) AS minutes FROM club_card_preferences f
 JOIN club_people p ON p.id=f.person_id LEFT JOIN club_guardian_links g ON g.child_person_id=p.id
 JOIN club_accounts a ON a.id=COALESCE(p.account_id,g.guardian_account_id)
 JOIN adult_owners ao ON ao.account_id=a.id LEFT JOIN point_totals pt ON pt.person_id=p.id LEFT JOIN hour_totals ht ON ht.person_id=p.id
 WHERE f.leaderboard_visible=1 AND f.display_name<>'' AND `+LIVE_PERSON_SQL+`), point_ranks AS (
 SELECT display_name,points,fundraising,RANK() OVER(ORDER BY points DESC) AS place FROM eligible WHERE recognition_enabled=1 AND points>0
), hour_ranks AS (
 SELECT display_name,minutes,RANK() OVER(ORDER BY minutes DESC) AS place FROM eligible WHERE hours_enabled=1 AND minutes>0
)
 SELECT 'recognition' AS board,display_name,points,fundraising,0 AS minutes,place FROM (SELECT * FROM point_ranks ORDER BY points DESC,display_name LIMIT 100)
 UNION ALL SELECT 'hours' AS board,display_name,0 AS points,0 AS fundraising,minutes,place FROM (SELECT * FROM hour_ranks ORDER BY minutes DESC,display_name LIMIT 100)`).all()).results||[];
 const recognition=[],cHours=[];
 for(const row of rows){
  if(row.board==='recognition')recognition.push({rank:row.place,name:row.display_name,points:row.points,fundraisingPoints:row.fundraising});
  if(row.board==='hours')cHours.push({rank:row.place,name:row.display_name,minutes:row.minutes});
 }
 return json({recognition,cHours,notice:'Recognition points, fundraising points and C-hours are separate. None has a cash value. Public display is optional and guardian controlled for children.'});
}
export async function cardsEndpoint(req,env,path,identity){
 if(path==='/api/cards/leaderboard'&&req.method==='GET')return leaderboard(env);
 if(env.SANDY_SYNTHETIC_VIEW===true){
  requireRole(identity,['member',...MEMBER_ADMIN]);
  if(req.method!=='GET')fail(403,'This is a view-only example.','view_read_only');
  return json({synthetic:true,people:[],canOperate:false,canManage:false,operators:[],notice:'Example mode: no real card is issued. Sign in to your own live member account for a card.'});
 }
 requireCardsOpen(env,identity);
 const db=await cardDB(env);
 if(path==='/api/cards/access')return helperAccess(req,db,identity);
 if(path==='/api/cards/lookup')return lookup(req,db,identity);
 if(path==='/api/cards/report'&&req.method==='GET')return report(db,identity);
 if(path==='/api/member/cards/export'&&req.method==='GET')return json({exportedAt:now(),records:await cardOwnData(db,identity)});
 if(path==='/api/member/cards'){
  if(req.method==='GET')return json({people:await ownCards(db,identity),wallet:{apple:false,google:false},notice:'Free founding membership while Sandy Sports Club is in formation. The card does not imply paid fees or statutory club rights.'});
  if(req.method==='POST'){
   const b=await payload(req,2000);
   return b.action==='preferences'?savePreferences(db,identity,b):changeCard(db,identity,b);
  }
 }
 fail(405,'Use the member card forms.','method_not_allowed');
}
