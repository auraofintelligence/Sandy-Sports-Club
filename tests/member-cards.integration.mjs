import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fixture} from './d1-fixture.mjs';
import {CARD_DDL} from '../worker/card-schema.mjs';
import {normaliseCardCode} from '../worker/cards.mjs';
const cardPath='/api/member/cards',hourPath='/api/member/c-hours';
async function setup(t){
 const f=fixture(t);f.env.SANDY_FOUNDING_MEMBERS='enabled';
 for(const who of ['member','member2']){
  f.active(who);await f.verifyAdult(who);
  const flags=await f.call(who,'/api/member/safeguards');
  await f.call(who,'/api/member/safeguards','POST',{action:'accept',version:flags.version,termsVersion:flags.termsVersion});
 }
 f.mine=async(who='member')=>(await f.call(who,cardPath)).people[0];
 f.prefs=async(who='member',values={},personId)=>{
  const person=(await f.call(who,cardPath)).people.find(p=>p.id===(personId||(f.sql.prepare('SELECT id FROM club_people WHERE account_id=?').get(f.actors[who].id).id)));
  return f.call(who,cardPath,'POST',{action:'preferences',personId:person.id,...person.preferences,...values});
 };
 f.issue=async(who='member',personId)=>(await f.call(who,cardPath,'POST',{action:'issue',personId:personId||(await f.mine(who)).id,requestId:randomUUID(),cardPermission:true},201)).card;
 f.grant=async(who='member')=>f.call('web','/api/cards/access','POST',{action:'grant',username:who,days:30,version:0});
 return f;
}
const contribution=(personId,extra={})=>({action:'propose',personId,requestId:randomUUID(),activity:'Fictional stall setup',beneficiary:'Fictional community event',reflection:'Welcomed the crew and made setup easier.',startedAt:'2026-01-05T00:00:00.000Z',endedAt:'2026-01-05T01:30:00.000Z',voluntaryHumanTime:true,...extra});
const kid={action:'add',fullName:'Fictional Junior Private Name',preferredName:'Juni',dob:'2018-06-15',relationship:'parent',gender:'male',avatarId:'angler-14',photoPermission:false,guardianDeclaration:true};
const confirm=(row,extra={})=>({action:'confirm',id:row.id,version:row.version,reviewNote:'Hosted the fictional stall and saw this work.',confirmedInContext:true,...extra});
const award=(personId,extra={})=>({action:'award',personId,requestId:randomUUID(),points:10,category:'fundraising',reason:'Agreed fictional event recognition for helping at the stall.',...extra});
test('card schema matches migration, is additive and starts with no seeded cards or balances',async t=>{
 const sql=readFileSync(new URL('../backend/migrations/0011_member_cards.sql',import.meta.url),'utf8').split('\n').filter(x=>!x.startsWith('--')).join('\n').split(';').map(x=>x.trim()).filter(Boolean);
 assert.deepEqual(CARD_DDL,sql);
 const f=await setup(t);await f.call('member',cardPath);
 for(const table of ['club_member_cards','club_card_preferences','club_card_operators','club_c_hour_entries','club_recognition_awards'])assert.equal(f.count(table),0);
 assert.deepEqual(f.sql.prepare('PRAGMA foreign_key_check').all(),[]);
});
test('only authenticated adult members can own cards; card QR cannot sign anyone in',async t=>{
 const f=await setup(t);
 for(const p of [cardPath,'/api/cards/access','/api/cards/report','/api/member/cards/export',hourPath,'/api/member/recognition'])await f.call(null,p,'GET',undefined,401);
 await f.call('member','/api/cards/lookup','POST',{code:'SSC-12345-ABCDE-67890-F1234'},403);
 await f.call('other','/api/cards/access','GET',undefined,403);
 const me=await f.mine(),other=await f.mine('member2');
 assert.equal(me.card,null);assert.deepEqual(me.preferences,{recognitionEnabled:false,hoursEnabled:false,leaderboardVisible:false,displayName:'',version:0});
 assert.equal(f.count('club_member_cards'),0);
 await f.call('member',cardPath,'POST',{action:'issue',personId:me.id,requestId:randomUUID(),cardPermission:false},400);
 await f.call('member',cardPath,'POST',{action:'issue',personId:other.id,requestId:randomUUID(),cardPermission:true},404);
 const c=await f.issue();assert.match(c.code,/^SSC-(?:[0-9A-F]{5}-){3}[0-9A-F]{5}$/);
 assert.equal(c.url,'https://sandysportsclub.com/member-card.html#'+c.code);
 assert.equal((await f.call(null,'/api/session')).authenticated,false);
 await f.call(null,'/api/cards/lookup','POST',{code:c.code},401);
 const res=await f.request('member',cardPath);assert.match(res.headers.get('cache-control'),/no-store/);assert.equal(res.headers.get('referrer-policy'),'no-referrer');
 await f.call('member',cardPath,'POST',{action:'issue',personId:me.id,requestId:randomUUID(),cardPermission:true},200);
 assert.equal(f.count('club_member_cards'),1);
});
test('card locators accept exact canonical QR links and forgiving typed numbers, rejecting other destinations',()=>{
 const code='SSC-12345-ABCDE-67890-F1234';
 assert.equal(normaliseCardCode(code.toLowerCase().replaceAll('-',' ')),code);
 assert.equal(normaliseCardCode('https://sandysportsclub.com/member-card.html#'+code),code);
 for(const v of ['https://evil.example/member-card.html#'+code,'https://sandysportsclub.com.evil.example/member-card.html#'+code,'https://sandysportsclub.com/member-card.html?x=1#'+code,'javascript:'+code,'SSC-guess','/member-card.html#'+code])assert.equal(normaliseCardCode(v),null);
});
test('concurrent initial issuance is idempotent; replacement invalidates only the old card and preserves history',async t=>{
 const f=await setup(t),me=await f.mine(),requestId=randomUUID(),body={action:'issue',personId:me.id,requestId,cardPermission:true};
 const res=await Promise.all([f.request('member',cardPath,'POST',body),f.request('member',cardPath,'POST',body)]);assert.ok(res.every(r=>[200,201].includes(r.status)));
 const c=(await f.mine()).card;assert.equal(f.count('club_member_cards'),1);
 const replace={action:'replace',personId:me.id,cardId:c.id,requestId:randomUUID(),cardPermission:true};
 const newer=(await f.call('member',cardPath,'POST',replace,201)).card;
 assert.notEqual(newer.code,c.code);assert.equal((await f.call('member',cardPath,'POST',replace)).replayed,true);
 const oldLookup=await f.call('web','/api/cards/lookup','POST',{code:c.code});assert.deepEqual(oldLookup,{status:'revoked',member:null});
 const look=await f.call('web','/api/cards/lookup','POST',{code:newer.url});assert.equal(look.status,'active');assert.equal(look.member.name,'Fictional member');assert.ok(!JSON.stringify(look).includes('email'));
 assert.deepEqual((await f.mine()).totals,{confirmedMinutes:0,recognitionPoints:0,fundraisingPoints:0});
 await f.call('member',cardPath,'POST',{action:'revoke',personId:me.id,cardId:newer.id});
 assert.equal((await f.call('web','/api/cards/lookup','POST',{code:newer.code})).status,'revoked');assert.equal(f.count('club_member_cards',"state='active'"),0);
 assert.equal(f.count('club_audit',"action='member_card_replace'"),1);
});
test('live account, membership and adult status are checked on every lookup',async t=>{
 const f=await setup(t),c=await f.issue(),me=await f.mine();
 f.sql.prepare("UPDATE club_accounts SET state='disabled' WHERE id=?").run(f.actors.member.id);
 assert.deepEqual(await f.call('web','/api/cards/lookup','POST',{code:c.code}),{status:'inactive',member:null});
 f.sql.prepare("UPDATE club_accounts SET state='active' WHERE id=?").run(f.actors.member.id);
 f.sql.prepare("UPDATE club_people SET status='withdrawn' WHERE id=?").run(me.id);
 assert.equal((await f.call('web','/api/cards/lookup','POST',{code:c.code})).status,'inactive');
 f.sql.prepare("UPDATE club_people SET status='active' WHERE id=?").run(me.id);
 const flags=await f.call('member','/api/member/safeguards');await f.call('web','/api/committee/safeguards','POST',{action:'verify',accountId:f.actors.member.id,ageBand:'unconfirmed',guardianPermission:false,version:flags.version});
 assert.equal((await f.call('web','/api/cards/lookup','POST',{code:c.code})).status,'inactive');
});
test('guardian controls each child card and each sharing purpose; photo consent is independent',async t=>{
 const f=await setup(t),child=(await f.call('member','/api/member/family','POST',kid,201)).children[0],adult=await f.mine();
 const c=await f.issue('member',child.id);
 await f.call('member2',cardPath,'POST',{action:'preferences',personId:child.id,version:0,recognitionEnabled:true},404);
 await f.call('web',cardPath,'POST',{action:'preferences',personId:child.id,version:0,recognitionEnabled:true},403);
 await f.prefs('member',{recognitionEnabled:true,hoursEnabled:true,leaderboardVisible:true,displayName:'Fictional Junior Alias'},child.id);
 const mine=(await f.call('member',cardPath)).people;assert.equal(mine.length,2);assert.equal(mine.find(p=>p.id===adult.id).preferences.recognitionEnabled,false);
 assert.equal((await f.call('member','/api/member/family')).children[0].photoPermission,false);
 await f.call('web','/api/cards/recognition','POST',award(child.id),201);
 const board=await f.call(null,'/api/cards/leaderboard');assert.equal(board.recognition[0].name,'Fictional Junior Alias');assert.ok(!JSON.stringify(board).includes(child.id));assert.ok(!JSON.stringify(board).includes(kid.fullName));
 await f.call('member','/api/member/family','POST',{action:'update',id:child.id,version:child.version,participationPermission:false});
 assert.deepEqual(await f.call('web','/api/cards/lookup','POST',{code:c.code}),{status:'inactive',member:null});assert.equal((await f.call(null,'/api/cards/leaderboard')).recognition.length,0);
 const rec=(await f.call('member',cardPath)).people.find(p=>p.id===child.id);assert.equal(rec.usable,false);
 // Withdrawal remains possible when participation is off.
 await f.prefs('member',{leaderboardVisible:false},child.id);
 const privateChoices=(await f.call('member',cardPath)).people.find(p=>p.id===child.id).preferences;
 assert.equal(privateChoices.leaderboardVisible,false);assert.equal(privateChoices.hoursEnabled,true);
 await f.prefs('member',{recognitionEnabled:false,hoursEnabled:false,leaderboardVisible:false},child.id);
});
test('withdrawn child or one who has turned 18 does not retain a usable family card',async t=>{
 const f=await setup(t),child=(await f.call('member','/api/member/family','POST',kid,201)).children[0],c=await f.issue('member',child.id);
 f.sql.prepare("UPDATE club_guardian_links SET dob='2000-01-01' WHERE child_person_id=?").run(child.id);
 assert.equal((await f.call('web','/api/cards/lookup','POST',{code:c.code})).status,'inactive');
 f.sql.prepare("UPDATE club_guardian_links SET dob='2018-06-15' WHERE child_person_id=?").run(child.id);
 await f.call('member','/api/member/family','POST',{action:'remove',id:child.id,version:child.version});
 assert.equal((await f.call('web','/api/cards/lookup','POST',{code:c.code})).status,'inactive');
 assert.equal((await f.call('member',cardPath)).people.length,1);
});
test('Webmaster grants narrow expiring helper access; revocation, expiry and account closure take effect immediately',async t=>{
 const f=await setup(t),c=await f.issue('member2');
 await f.call('sec','/api/cards/access','POST',{action:'grant',username:'member',days:30,version:0},403);
 await f.call('web','/api/cards/access','POST',{action:'grant',username:'member',days:91,version:0},400);
 const g=await f.grant();assert.equal((await f.call('member','/api/cards/access')).canOperate,true);
 assert.equal((await f.call('member','/api/cards/lookup','POST',{code:c.code})).status,'active');
 await f.call('member','/api/people','GET',undefined,403);await f.call('member','/api/cards/report','GET',undefined,403);
 f.sql.prepare("UPDATE club_card_operators SET expires_utc='2000-01-01' WHERE account_id=?").run(f.actors.member.id);
 await f.call('member','/api/cards/lookup','POST',{code:c.code},403);
 const g2=await f.call('web','/api/cards/access','POST',{action:'grant',username:'member',days:1,version:g.version});
 await f.call('web','/api/cards/access','POST',{action:'revoke',accountId:f.actors.member.id,version:g2.version});
 assert.equal((await f.call('member','/api/cards/access')).canOperate,false);
 await f.call('member','/api/cards/lookup','POST',{code:c.code},403);
 assert.equal(f.sql.prepare('SELECT role FROM club_accounts WHERE id=?').get(f.actors.member.id).role,'member');
});
test('recognition and C-hours require their own choices; stale choices and missing public names are rejected',async t=>{
 const f=await setup(t),me=await f.mine();
 await f.call('member',hourPath,'POST',contribution(me.id),403);
 await f.call('web','/api/cards/recognition','POST',award(me.id),403);
 await f.call('member',cardPath,'POST',{action:'preferences',personId:me.id,version:0,leaderboardVisible:true,displayName:''},400);
 await f.prefs('member',{recognitionEnabled:true});
 await f.call('member',cardPath,'POST',{action:'preferences',personId:me.id,version:0,hoursEnabled:true},409);
 assert.equal((await f.call(null,'/api/cards/leaderboard')).recognition.length,0);
 const flag=await f.call('member','/api/member/safeguards');await f.call('member','/api/member/safeguards','POST',{action:'withdraw',version:flag.version,termsVersion:flag.termsVersion});
 await f.call('member',cardPath,'POST',{action:'preferences',personId:me.id,version:1,hoursEnabled:true},403);
});
test('C-hour proposals validate human time, independent confirmation and immutable review history',async t=>{
 const f=await setup(t),me=await f.mine();await f.prefs('member',{hoursEnabled:true,leaderboardVisible:true,displayName:'Fictional Helper'});await f.grant();
 await f.call('member',hourPath,'POST',contribution(me.id,{voluntaryHumanTime:false}),400);
 await f.call('member',hourPath,'POST',contribution(me.id,{endedAt:'2099-01-05T01:30:00.000Z'}),400);
 await f.call('member',hourPath,'POST',contribution(me.id,{endedAt:'2026-01-05T00:00:00.000Z'}),400);
 const b=contribution(me.id),row=(await f.call('member',hourPath,'POST',b,201)).entry;
 assert.equal((await f.call('member',hourPath,'POST',b)).replayed,true);assert.equal((await f.mine()).totals.confirmedMinutes,0);
 await f.call('member','/api/cards/c-hours','POST',confirm(row),403);
 await f.call('web','/api/cards/c-hours','POST',confirm(row,{confirmedInContext:false}),400);
 await f.call('web','/api/cards/c-hours','POST',confirm(row));
 assert.equal((await f.mine()).totals.confirmedMinutes,90);
 const board=await f.call(null,'/api/cards/leaderboard');assert.deepEqual(board.cHours,[{rank:1,name:'Fictional Helper',minutes:90}]);assert.ok(!JSON.stringify(board).includes(b.reflection));
 await f.call('web','/api/cards/c-hours','POST',confirm(row),409);
 assert.equal(f.count('club_revisions',"resource_kind='c_hour' AND resource_id=?",row.id),2);
 const audit=await f.call('web','/api/audit?kind=c_hour');assert.equal(audit.audit.length,2);assert.ok(!JSON.stringify(audit).includes(b.reflection));
 const current=(await f.call('member',hourPath+'?personId='+me.id)).entries[0];
 await f.call('member',hourPath,'POST',{...b,action:'correct',id:row.id,version:current.version,endedAt:'2026-01-05T01:00:00.000Z'});
 assert.equal((await f.mine()).totals.confirmedMinutes,0);
 const corrected=(await f.call('member',hourPath+'?personId='+me.id)).entries[0];assert.equal(corrected.state,'proposed');assert.equal(corrected.minutes,60);assert.equal(corrected.confirmedAt,null);
 await f.call('web','/api/cards/c-hours','POST',confirm(corrected));
 const confirmed=(await f.call('member',hourPath+'?personId='+me.id)).entries[0];
 await f.call('member',hourPath,'POST',{action:'dispute',personId:me.id,id:row.id,version:confirmed.version,reviewNote:'The activity finished sooner than this.'});assert.equal((await f.mine()).totals.confirmedMinutes,0);
 assert.equal((await f.call(null,'/api/cards/leaderboard')).cHours.length,0);
});
test('parallel proposals reject overlapping and duplicate human time while allowing adjacent minutes',async t=>{
 const f=await setup(t),me=await f.mine();await f.prefs('member',{hoursEnabled:true});
 const a=contribution(me.id),b=contribution(me.id,{startedAt:'2026-01-05T01:00:00.000Z',endedAt:'2026-01-05T02:00:00.000Z'});
 const res=await Promise.all([f.request('member',hourPath,'POST',a),f.request('member',hourPath,'POST',b)]);assert.deepEqual(res.map(r=>r.status).sort(),[201,409]);assert.equal(f.count('club_c_hour_entries'),1);
 await f.call('member',hourPath,'POST',contribution(me.id,{startedAt:'2026-01-05T02:00:00.000Z',endedAt:'2026-01-05T02:01:00.000Z'}),201);
 assert.equal(f.count('club_c_hour_entries'),2);
 const r=(await f.call('member',hourPath+'?personId='+me.id)).entries[0];
 await f.call('member2',hourPath+'?personId='+me.id,'GET',undefined,404);
 await f.call('member2',hourPath,'POST',{action:'withdraw',personId:me.id,id:r.id,version:r.version,reviewNote:'Wrong member.'},404);
 await f.call('member',hourPath,'POST',{action:'withdraw',personId:me.id,id:r.id,version:r.version,reviewNote:'No longer submitting this time.'});
 assert.equal(f.count('club_c_hour_entries',"state='withdrawn'"),1);
});
test('recognition awards are independent, idempotent, reversible and never converted from money or hours',async t=>{
 const f=await setup(t),me=await f.mine();await f.prefs('member',{recognitionEnabled:true,leaderboardVisible:true,displayName:'Fictional Points'});await f.grant();
 await f.call('member','/api/cards/recognition','POST',award(me.id),403);
 for(const points of [0,-1,0.5,10001])await f.call('web','/api/cards/recognition','POST',award(me.id,{points}),400);
 const body=award(me.id),r=await f.call('web','/api/cards/recognition','POST',body,201);
 assert.equal((await f.call('web','/api/cards/recognition','POST',body)).replayed,true);
 await f.call('web','/api/cards/recognition','POST',{...body,points:500},409);
 assert.equal((await f.mine()).totals.recognitionPoints,10);assert.equal((await f.mine()).totals.confirmedMinutes,0);
 const report=await f.call('web','/api/cards/report');assert.equal(report.recognition.fundraisingPoints,10);assert.equal(report.contributions.confirmedMinutes,0);assert.ok(!JSON.stringify(report).includes('email'));
 const reverse={action:'reverse',id:r.award.id,reason:'Fictional duplicate recognition, entered in error.'};
 await f.call('member','/api/cards/recognition','POST',reverse,403);
 await f.call('web','/api/cards/recognition','POST',reverse);await f.call('web','/api/cards/recognition','POST',reverse);
 assert.equal((await f.mine()).totals.recognitionPoints,0);assert.equal(f.count('club_recognition_awards'),1);assert.equal(f.count('club_audit',"action='recognition_reversed'"),1);
});
test('leaderboard supports ties, child aliases and immediate withdrawal of public sharing',async t=>{
 const f=await setup(t),me=await f.mine(),other=await f.mine('member2');
 await f.prefs('member',{recognitionEnabled:true,leaderboardVisible:true,displayName:'Alias A'});await f.prefs('member2',{recognitionEnabled:true,leaderboardVisible:true,displayName:'Alias B'});
 await f.call('web','/api/cards/recognition','POST',award(me.id),201);await f.call('web','/api/cards/recognition','POST',award(other.id),201);
 let board=await f.call(null,'/api/cards/leaderboard');assert.deepEqual(board.recognition.map(x=>x.rank),[1,1]);
 const keys=Object.keys(board.recognition[0]).sort();assert.deepEqual(keys,['fundraisingPoints','name','points','rank']);
 await f.prefs('member',{leaderboardVisible:false});board=await f.call(null,'/api/cards/leaderboard');assert.deepEqual(board.recognition.map(x=>x.name),['Alias B']);
 await f.prefs('member2',{recognitionEnabled:false});assert.equal((await f.call(null,'/api/cards/leaderboard')).recognition.length,0);
});
test('card and contribution export stays scoped to the member and linked children, including history after withdrawal',async t=>{
 const f=await setup(t),me=await f.mine(),other=await f.mine('member2');
 const child=(await f.call('member','/api/member/family','POST',kid,201)).children[0];await f.issue('member',child.id);await f.issue('member2');
 await f.prefs('member',{hoursEnabled:true});const h=(await f.call('member',hourPath,'POST',contribution(me.id),201)).entry;
 await f.call('web','/api/cards/c-hours','POST',confirm(h));
 await f.call('member','/api/member/family','POST',{action:'remove',id:child.id,version:child.version});
 const data=await f.call('member','/api/member/cards/export');assert.equal(data.records.length,2);assert.ok(!JSON.stringify(data).includes(other.id));assert.equal(data.records.find(p=>p.personId===me.id).history.length,3);
 const general=await f.call('member','/api/member/data-export');assert.equal(general.cardsAndContributions.length,2);
});
test('consent and helper revocation during a pending write cannot create points or confirmed time',async t=>{
 const f=await setup(t),other=await f.mine('member2');await f.prefs('member2',{recognitionEnabled:true});await f.grant();
 const original=f.env.DB.batch.bind(f.env.DB);let sabotage=true;
 f.env.DB.batch=async statements=>{if(sabotage){sabotage=false;f.sql.prepare('UPDATE club_card_operators SET revoked_utc=? WHERE account_id=?').run(new Date().toISOString(),f.actors.member.id)}return original(statements)};
 await f.call('member','/api/cards/recognition','POST',award(other.id),409);assert.equal(f.count('club_recognition_awards'),0);
});
test('view-only cards and contribution reads never initialise tables or issue records',async t=>{
 const f=fixture(t);f.env.SANDY_SYNTHETIC_VIEW=true;
 const before=f.sql.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table'").get().n;
 const r=await f.call('member',cardPath);assert.equal(r.synthetic,true);assert.deepEqual(r.people,[]);
 await f.call('member',cardPath,'POST',{action:'issue'},403);
 assert.equal((await f.call('member',hourPath)).synthetic,true);
 await f.call('member',hourPath,'POST',{action:'propose'},403);
 assert.equal(f.sql.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table'").get().n,before);
});
test('all card and contribution writes require the same origin',async t=>{
 const f=await setup(t);
 for(const p of [cardPath,hourPath,'/api/cards/access','/api/cards/lookup','/api/cards/c-hours','/api/cards/recognition']){
  const r=await f.request('member',p,'POST',{},'https://other.example');assert.equal(r.status,403);assert.equal((await r.json()).code,'origin_required');
 }
});
