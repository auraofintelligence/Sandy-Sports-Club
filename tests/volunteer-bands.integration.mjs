import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './d1-fixture.mjs';

test('member to volunteer roster to approved service to a single audited wristband',async t=>{
 const f=fixture(t,{}),path='/api/committee/store/wristbands';
 f.env.SANDY_FOUNDING_MEMBERS='enabled';
 for(const user of ['member','member2']){f.active(user);await f.verifyAdult(user)}
 const day=new Date(Date.now()-3*86400000).toISOString().slice(0,10);
 const staff=body=>f.call('treasurer','/api/committee/staff','POST',body);
 const work=(who,body)=>f.call(who,'/api/member/work','POST',body);
 const register=()=>f.call('treasurer',path);
 const issue=(personId,status)=>f.call('treasurer',path,'POST',{personId,handedOver:true},status);
 for(const who of ['sec','member',null])assert.ok([401,403].includes(await f.statusOf(who,path)));
 assert.equal((await register()).members.length,0);
 for(const member of ['member','member2'])await staff({action:'staff-add',member,startedOn:day});
 const staffId=who=>f.sql.prepare('SELECT id FROM club_staff WHERE account_id=?').get(f.actors[who].id).id;
 await staff({action:'staff-save',id:staffId('member2'),position:'Manager',kind:'full_time',manager:true,award:'clubs',areas:['manage'],rate:25});
 await staff({action:'staff-save',id:staffId('member'),position:'Helper',kind:'volunteer',award:'na',areas:['events'],rate:''});
 const first=await register(),personId=first.members[0].personId;
 assert.equal(first.members.length,1);
 assert.equal(first.remaining,40);
 const csv='sku,name,price,variants\nGIFT-CLUB-BAND,Wristband,1,Regular:70\nGIFT-ROLL,Roll,1,Regular:500';
 const preview=await f.call('treasurer','/api/committee/store/import','POST',{csv});
 assert.equal(preview.errors.length,2);
 assert.ok(preview.errors.every(row=>row.message.includes('managed separately')));
 await f.call('treasurer','/api/committee/store/import','POST',{csv,apply:true},400);
 assert.equal((await register()).remaining,40);
 await issue(personId,409);
 for(const [starts,ends] of [['08:00','12:30'],['13:00','17:30']])
  await work('member2',{action:'shift-save',day,starts,ends,area:'events',staffId:staffId('member')});
 await work('member2',{action:'publish',from:day,to:day});
 for(const sh of f.sql.prepare('SELECT * FROM club_shifts WHERE staff_id=?').all(staffId('member'))){
  await work('member',{action:'hours',shiftId:sh.id,started:sh.starts,finished:sh.ends,breakMins:30});
  const sheet=f.sql.prepare('SELECT id FROM club_timesheets WHERE shift_id=?').get(sh.id);
  await issue(personId,409);
  await work('member2',{action:'approve',id:sheet.id});
 }
 const qualified=await register();
 assert.equal(qualified.members[0].minutes,480);
 assert.ok(qualified.members[0].eligible);
 await f.call('treasurer',path,'POST',{personId},400);
 const responses=await Promise.all([1,2].map(()=>f.statusOf('treasurer',path,'POST',{personId,handedOver:true})));
 assert.deepEqual(responses.sort(),[201,409]);
 const issued=await register();
 assert.equal(issued.remaining,39);
 assert.equal(issued.members.length,0);
 assert.equal(issued.issues.length,1);
 const proof=issued.issues[0];
 assert.equal(proof.personId,personId);
 assert.equal(proof.officerId,f.actors.treasurer.id);
 assert.equal(proof.evidence.length,2);
 assert.ok(proof.evidence.every(e=>e.approvedBy===f.actors.member2.id));
 assert.equal(f.count('club_audit',"action='volunteer_wristband_issued' AND resource_id=?",proof.id),1);
 const shop=await f.call(null,'/api/store');
 assert.ok(!JSON.stringify(shop).includes(personId));
 assert.equal(shop.products.find(p=>p.volunteerOnly).onHand,39);
 const {stock}=await f.call('treasurer','/api/committee/store/report');
 assert.equal(stock.units,959);
 assert.equal(stock.stallOnHand,959);
 await issue(personId,409);
});
