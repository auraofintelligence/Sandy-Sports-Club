// A scan never creates hours or points. Human contribution records and recognition have separate ledgers.
import {fail,json,now,payload,field,version,requireRole,audit,revision,MEMBER_ADMIN} from './shared.mjs';
import {memberSafeguardFlags} from './member-safeguards.mjs';
import {cardDB,requireCardsOpen,PERSON_SELECT,ownerId,livePerson,ownedPerson,requireLivePerson,ownerGuard,operatorAuthority,preferences,personName} from './card-data.mjs';
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(s);
const hourShape=r=>({id:r.id,personId:r.person_id,activity:r.activity,beneficiary:r.beneficiary,reflection:r.reflection,startedAt:r.started_utc,endedAt:r.ended_utc,minutes:r.minutes,state:r.state,version:r.version,
 createdAt:r.created_utc,confirmedAt:r.confirmed_utc,reviewNote:r.review_note});
const awardShape=r=>({id:r.id,personId:r.person_id,points:r.points,reason:r.reason,category:r.category,state:r.state,awardedAt:r.awarded_utc,reversedAt:r.reversed_utc,reversalReason:r.reversal_reason});
const consentGuard=kind=>`EXISTS(SELECT 1 FROM club_card_preferences f WHERE f.person_id=? AND f.${kind==='hours'?'hours_enabled':'recognition_enabled'}=1)`;
async function operatorPerson(db,identity,personId,kind){
 const authority=await operatorAuthority(db,identity),p=await db.prepare(PERSON_SELECT+' WHERE p.id=?').bind(personId).first();
 const flags=p?await memberSafeguardFlags(db,ownerId(p)):null;
 if(!livePerson(p)||flags.ageBand!=='adult')fail(404,'That member is not available for this pilot.','not_found');
 const pref=await preferences(db,p.id);
 if(!(kind==='hours'?pref.hoursEnabled:pref.recognitionEnabled))fail(403,'The member or guardian has not enabled this pilot.','consent_required');
 if(kind==='hours'&&p.account_id&&!flags.optionalParticipation)fail(403,'Optional volunteering consent is inactive.','consent_required');
 const g=ownerGuard(p,{id:ownerId(p)},{participating:true});
 return {p,guard:{sql:authority.sql+' AND '+g.sql+' AND '+consentGuard(kind)+' AND EXISTS(SELECT 1 FROM club_records WHERE id=? AND version=?)',args:[...authority.args,...g.args,p.id,flags.recordId,flags.version]}};
}
function hourInput(b){
 const activity=field(b.activity,120),beneficiary=field(b.beneficiary,120),reflection=field(b.reflection,800);
 if(activity.length<3||beneficiary.length<2||reflection.length<3)fail(400,'Describe what you did, who it helped and a short reflection.','contribution_detail_required');
 if(b.voluntaryHumanTime!==true)fail(400,'Confirm this was voluntary human time, not paid work or machine time.','volunteer_declaration_required');
 const parse=s=>{
  if(typeof s!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\.000Z$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString()!==s)fail(400,'Choose valid start and finish times to the nearest minute.','invalid_time');
  return s;
 };
 const start=parse(b.startedAt),end=parse(b.endedAt),minutes=(Date.parse(end)-Date.parse(start))/60000;
 if(!Number.isInteger(minutes)||minutes<1||minutes>1440||Date.parse(end)>Date.now())fail(400,'Record 1 minute to 24 hours of completed voluntary activity.','invalid_duration');
 return {activity,beneficiary,reflection,start,end,minutes};
}
function overlapGuard(personId,v,exclude=''){
 return {sql:"NOT EXISTS(SELECT 1 FROM club_c_hour_entries e WHERE e.person_id=? AND e.state IN ('proposed','confirmed') AND e.id<>? AND e.started_utc<? AND e.ended_utc>?)",args:[personId,exclude,v.end,v.start]};
}
const sameHour=(r,p,v,identity)=>r.person_id===p.id&&r.created_by===identity.id&&r.activity===v.activity&&r.beneficiary===v.beneficiary&&r.reflection===v.reflection&&r.started_utc===v.start&&r.ended_utc===v.end;
async function hours(req,env,db,identity,operator){
 if(req.method==='GET'){
  const personId=new URL(req.url).searchParams.get('personId');
  if(operator)await operatorPerson(db,identity,personId,'hours');else await ownedPerson(db,identity,personId);
  const rows=(await db.prepare('SELECT * FROM club_c_hour_entries WHERE person_id=? ORDER BY started_utc DESC,id DESC LIMIT 100').bind(personId).all()).results||[];
  return json({entries:rows.map(hourShape),limit:100});
 }
 if(req.method!=='POST')fail(405,'Use the C-hour forms.','method_not_allowed');
 const b=await payload(req,3500),at=now();
 if(operator){
  if(b.action!=='confirm')fail(400,'Choose confirm. Members and guardians make corrections to their own records.','invalid_action');
  const row=await db.prepare('SELECT * FROM club_c_hour_entries WHERE id=?').bind(field(b.id,40)).first();
  if(!row)fail(404,'Contribution not found.','not_found');
  const {p,guard:g}=await operatorPerson(db,identity,row.person_id,'hours');
  if(ownerId(p)===identity.id||row.created_by===identity.id)fail(403,'Another helper or host must confirm your own contribution.','independent_confirmation_required');
  if(version(b.version)!==row.version||row.state!=='proposed')fail(409,'This contribution changed or has already been reviewed.','conflict');
  const note=field(b.reviewNote,300);
  if(b.confirmedInContext!==true||note.length<3)fail(400,'Confirm you can vouch for this voluntary contribution and give the context.','confirmation_required');
  const o=overlapGuard(p.id,{start:row.started_utc,end:row.ended_utc},row.id);
  const [r]=await db.batch([
   db.prepare("UPDATE club_c_hour_entries SET state='confirmed',version=version+1,confirmed_by=?,confirmed_utc=?,updated_utc=?,review_note=? WHERE id=? AND state='proposed' AND version=? AND "+g.sql+' AND '+o.sql).bind(identity.id,at,at,note,row.id,row.version,...g.args,...o.args),
   revision(db,{kind:'c_hour',resourceId:row.id,resourceVersion:row.version+1,action:'c_hour_confirmed',actor:identity,at,snapshot:{...hourShape(row),state:'confirmed',version:row.version+1,confirmedAt:at,reviewNote:note},guarded:true}),
   audit(db,identity,'c_hour_confirmed','c_hour',row.id,at,true)]);
  if(!r.meta.changes)fail(409,'Consent, helper access or this contribution changed. Reload before confirming.','conflict');
  return json({ok:true});
 }
 const p=await ownedPerson(db,identity,b.personId),pref=await preferences(db,p.id),g=ownerGuard(p,identity,{participating:['propose','correct'].includes(b.action)});
 const current=b.id?await db.prepare('SELECT * FROM club_c_hour_entries WHERE id=? AND person_id=?').bind(field(b.id,40),p.id).first():null;
 if(b.action==='propose'||b.action==='correct'){
  requireLivePerson(p);
  if(!pref.hoursEnabled)fail(403,'Enable the C-hour pilot in your card choices first.','consent_required');
  if(p.account_id){const flags=await memberSafeguardFlags(db,identity.id);if(!flags.optionalParticipation)fail(403,'Accept optional participation terms in My privacy before recording C-hours.','participation_required');g.sql+=' AND EXISTS(SELECT 1 FROM club_records WHERE id=? AND version=?)';g.args.push(flags.recordId,flags.version)}
  const v=hourInput(b),entryId=b.action==='propose'?b.requestId:b.id;
  if(!p.account_id&&new Date(Date.parse(v.start)+10*3600000).toISOString().slice(0,10)<p.dob)fail(400,'A contribution must be after the child’s birthdate.','invalid_time');
  if(!uuid(entryId))fail(400,'Reload the contribution form.','request_id_required');
  if(b.action==='correct'&&(!current||version(b.version)!==current.version))fail(409,'This contribution changed. Reload before correcting it.','conflict');
  if(b.action==='propose'){
   const prior=await db.prepare('SELECT * FROM club_c_hour_entries WHERE id=?').bind(entryId).first();
   if(prior){
    if(!sameHour(prior,p,v,identity))fail(409,'That contribution request has already been used.','conflict');
    return json({ok:true,entry:hourShape(prior),replayed:true});
   }
  }
  const o=overlapGuard(p.id,v,entryId),guard=g.sql+' AND '+consentGuard('hours')+' AND '+o.sql,args=[...g.args,p.id,...o.args];
  const write=b.action==='correct'?
   db.prepare("UPDATE club_c_hour_entries SET activity=?,beneficiary=?,reflection=?,started_utc=?,ended_utc=?,minutes=?,state='proposed',version=version+1,confirmed_by=NULL,confirmed_utc=NULL,review_note='',updated_utc=? WHERE id=? AND person_id=? AND version=? AND "+guard).bind(v.activity,v.beneficiary,v.reflection,v.start,v.end,v.minutes,at,entryId,p.id,current.version,...args):
   db.prepare("INSERT INTO club_c_hour_entries(id,person_id,activity,beneficiary,reflection,started_utc,ended_utc,minutes,created_by,created_utc,updated_utc) SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE "+guard+' AND NOT EXISTS(SELECT 1 FROM club_c_hour_entries WHERE id=?)').bind(entryId,p.id,v.activity,v.beneficiary,v.reflection,v.start,v.end,v.minutes,identity.id,at,at,...args,entryId);
  const [r]=await db.batch([write,
   revision(db,{kind:'c_hour',resourceId:entryId,resourceVersion:b.action==='correct'?current.version+1:1,action:'c_hour_'+b.action,actor:identity,at,snapshot:{activity:v.activity,beneficiary:v.beneficiary,reflection:v.reflection,startedAt:v.start,endedAt:v.end,minutes:v.minutes,state:'proposed',voluntaryHumanTime:true},guarded:true}),
   audit(db,identity,'c_hour_'+b.action,'c_hour',entryId,at,true)]);
  if(!r.meta.changes){
   if(b.action==='propose'){
    const prior=await db.prepare('SELECT * FROM club_c_hour_entries WHERE id=? AND person_id=? AND created_by=?').bind(entryId,p.id,identity.id).first();
    if(prior&&sameHour(prior,p,v,identity))return json({ok:true,entry:hourShape(prior),replayed:true});
   }
   fail(409,'The time overlaps another contribution, or the record or consent changed. Reload before saving.','conflict');
  }
  return json({ok:true,entry:hourShape(await db.prepare('SELECT * FROM club_c_hour_entries WHERE id=?').bind(entryId).first())},b.action==='propose'?201:200);
 }
 if(!['withdraw','dispute'].includes(b.action))fail(400,'Choose propose, correct, withdraw or dispute.','invalid_action');
 if(!current||version(b.version)!==current.version)fail(409,'This contribution changed. Reload before saving.','conflict');
 const note=field(b.reviewNote,300);
 if(note.length<3)fail(400,'Give a short reason for the change.','reason_required');
 const state=b.action==='withdraw'?'withdrawn':'disputed';
 const [r]=await db.batch([
  db.prepare('UPDATE club_c_hour_entries SET state=?,version=version+1,updated_utc=?,review_note=? WHERE id=? AND person_id=? AND version=? AND '+g.sql).bind(state,at,note,current.id,p.id,current.version,...g.args),
  revision(db,{kind:'c_hour',resourceId:current.id,resourceVersion:current.version+1,action:'c_hour_'+b.action,actor:identity,at,snapshot:{...hourShape(current),state,version:current.version+1,reviewNote:note},guarded:true}),
  audit(db,identity,'c_hour_'+b.action,'c_hour',current.id,at,true)]);
 if(!r.meta.changes)fail(409,'This contribution or guardian link changed. Reload before saving.','conflict');
 return json({ok:true});
}
async function recognition(req,db,identity,operator){
 if(req.method==='GET'){
  const personId=new URL(req.url).searchParams.get('personId');
  if(operator)await operatorPerson(db,identity,personId,'recognition');else await ownedPerson(db,identity,personId);
  const rows=(await db.prepare('SELECT * FROM club_recognition_awards WHERE person_id=? ORDER BY awarded_utc DESC,id DESC LIMIT 100').bind(personId).all()).results||[];
  return json({awards:rows.map(r=>({...awardShape(r),canReverse:operator&&(identity.role==='webmaster'||r.awarded_by===identity.id)})),limit:100});
 }
 if(!operator||req.method!=='POST')fail(405,'An authorised event helper records recognition.','method_not_allowed');
 const b=await payload(req,1800),at=now();
 if(b.action==='reverse'){
  const authority=await operatorAuthority(db,identity),row=await db.prepare('SELECT * FROM club_recognition_awards WHERE id=?').bind(field(b.id,40)).first();
  if(!row)fail(404,'Recognition record not found.','not_found');
  if(identity.role!=='webmaster'&&row.awarded_by!==identity.id)fail(403,'Ask the original helper or Webmaster to reverse these points.','forbidden');
  const reason=field(b.reason,300);if(reason.length<3)fail(400,'Give a reason for reversing the points.','reason_required');
  const [r]=await db.batch([db.prepare("UPDATE club_recognition_awards SET state='reversed',reversed_by=?,reversed_utc=?,reversal_reason=? WHERE id=? AND state='active' AND "+authority.sql).bind(identity.id,at,reason,row.id,...authority.args),audit(db,identity,'recognition_reversed','recognition',row.id,at,true)]);
  if(!r.meta.changes&&row.state==='active')fail(409,'The award or helper access changed. Reload before reversing.','conflict');
  return json({ok:true,changed:!!r.meta.changes});
 }
 if(b.action!=='award'||!uuid(b.requestId))fail(400,'Reload the recognition form.','invalid_action');
 const {p,guard:g}=await operatorPerson(db,identity,b.personId,'recognition');
 if(ownerId(p)===identity.id)fail(403,'Another helper must record recognition for you or your child.','independent_recognition_required');
 const reason=field(b.reason,240),category=field(b.category,30);
 if(!Number.isInteger(b.points)||b.points<1||b.points>10000||reason.length<3||!['fundraising','helping','participation'].includes(category))fail(400,'Choose 1 to 10,000 points, a category and the reason.','invalid_recognition');
 const prior=await db.prepare('SELECT * FROM club_recognition_awards WHERE id=?').bind(b.requestId).first();
 if(prior){
  if(prior.person_id!==p.id||prior.awarded_by!==identity.id||prior.points!==b.points||prior.reason!==reason||prior.category!==category)fail(409,'That recognition request has already been used.','conflict');
  return json({ok:true,award:awardShape(prior),replayed:true});
 }
 const [r]=await db.batch([
  db.prepare('INSERT INTO club_recognition_awards(id,person_id,points,reason,category,awarded_by,awarded_utc) SELECT ?,?,?,?,?,?,? WHERE '+g.sql+' AND NOT EXISTS(SELECT 1 FROM club_recognition_awards WHERE id=?)').bind(b.requestId,p.id,b.points,reason,category,identity.id,at,...g.args,b.requestId),
  audit(db,identity,'recognition_awarded','recognition',b.requestId,at,true)]);
 if(!r.meta.changes){
  const saved=await db.prepare('SELECT * FROM club_recognition_awards WHERE id=? AND person_id=? AND awarded_by=?').bind(b.requestId,p.id,identity.id).first();
  if(saved&&saved.points===b.points&&saved.reason===reason&&saved.category===category)return json({ok:true,award:awardShape(saved),replayed:true});
  fail(409,'Recognition consent or helper access changed. Reload before awarding.','conflict');
 }
 return json({ok:true,award:awardShape(await db.prepare('SELECT * FROM club_recognition_awards WHERE id=?').bind(b.requestId).first())},201);
}
export async function contributionsEndpoint(req,env,path,identity){
 if(env.SANDY_SYNTHETIC_VIEW===true){requireRole(identity,['member',...MEMBER_ADMIN]);if(req.method!=='GET')fail(403,'Example mode is view-only.','view_read_only');return json({synthetic:true,entries:[],awards:[],notice:'No real contributions in example mode.'})}
 requireCardsOpen(env,identity);
 const db=await cardDB(env),operator=path.startsWith('/api/cards/');
 if(!operator)requireRole(identity,['member']);
 return path.endsWith('c-hours')?hours(req,env,db,identity,operator):recognition(req,db,identity,operator);
}
