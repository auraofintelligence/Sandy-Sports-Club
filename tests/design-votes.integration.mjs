import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fixture} from './d1-fixture.mjs';
import {GEAR_IDEAS} from '../design-vote-sets.js';
import {DEMO_PRODUCTS,GIFT_IMAGES} from '../worker/store-catalogue.mjs';
const answer=(extra={})=>({setId:'volleyball',version:'v1',visitorId:randomUUID(),choices:[1,3],none:false,website:'',...extra});
function setup(t){const f=fixture(t);f.sql.exec(readFileSync(new URL('../backend/migrations/0012_design_votes.sql',import.meta.url),'utf8'));return f}
test('gear interest can stand alone, include several logo sets and be revised without changing votes',async t=>{
 const f=setup(t),path='/api/design-votes',visitorId=randomUUID();
 for(const item of DEMO_PRODUCTS.filter(p=>p.kind==='merch'&&!GIFT_IMAGES[p.sku]))assert.ok(GEAR_IDEAS[item.sku]);
 const body={kind:'gear',visitorId,items:[{sku:'IDEA-MAGNET',qty:3}]};
 const report=()=>f.call('web','/api/committee/design-votes');
 await f.call(null,path,'POST',body);
 const before=await report();
 assert.equal(before.gearResponses,1);
 assert.equal(before.gear.find(x=>x.sku==='IDEA-MAGNET').units,3);
 assert.equal(f.count('club_design_votes'),0);
 await f.call(null,path,'POST',answer({visitorId}));
 await f.call(null,path,'POST',{...body,items:[{sku:'IDEA-APRON',qty:2}],logos:[1,40]});
 await f.call('member',path,'POST',body);
 await f.call('member',path,'POST',{...body,visitorId:randomUUID()});
 const after=await report();
 assert.equal(after.gearResponses,2);
 assert.deepEqual(after.gear.find(g=>g.sku==='IDEA-APRON').logos,{'1':1,'40':1});
 assert.equal(after.gear.find(g=>g.sku==='IDEA-MAGNET').units,3);
 assert.equal(f.count('club_design_votes'),1);
 assert.equal(after.sets[6].responses,0);
 assert.ok(!JSON.stringify(after).includes(visitorId));
 for(const extra of [{items:[]},{items:[...body.items,...body.items]},{items:[{sku:'GIFT-STICKERS',qty:1}]},{items:[{sku:'APP-HOODIE',qty:11}]},{logos:[0]},{logos:[1,1]},{logos:[43]}])
  await f.call(null,path,'POST',{...body,...extra},400);
});
test('wholesale interest counts only ranges, separate from logo and gear answers',async t=>{
 const f=setup(t),path='/api/design-votes',visitorId=randomUUID();
 const b={kind:'bulk',visitorId,budget:'major',email:'ignored@example.test'};
 await f.call(null,path,'POST',b);
 await f.call(null,path,'POST',{...b,budget:'unsure'});
 await f.call(null,path,'POST',{...b,budget:'bad'},400);
 await f.call(null,path,'POST',{...b,website:'spam'},400);
 const stats=await f.call('web','/api/committee/design-votes');
 assert.equal(stats.budgets.find(b=>b.key==='major').responses,0);
 assert.equal(stats.budgets.find(b=>b.key==='unsure').responses,1);
 assert.equal(stats.gearResponses,0);
 assert.equal(f.count('club_design_votes'),0);
 assert.equal(f.count('club_store_surveys'),1);
 const row=f.sql.prepare('SELECT * FROM club_store_surveys').get();
 assert.deepEqual(JSON.parse(row.answer_json),{budget:'unsure'});
 assert.ok(!JSON.stringify(row).includes(visitorId));
 assert.equal((await f.call(null,path)).budgets,undefined);
});
test('anonymous visitors vote on any one set; changes and retries replace preferences',async t=>{
 const f=setup(t),body=answer();assert.equal((await f.call(null,'/api/design-votes')).sets.length,7);
 await f.call(null,'/api/design-votes','POST',body);await f.call(null,'/api/design-votes','POST',body);
 assert.equal(f.count('club_design_votes'),1);let row=f.sql.prepare('SELECT * FROM club_design_votes').get();assert.equal(row.account_id,null);assert.ok(!row.voter_key.includes(body.visitorId));
 await f.call(null,'/api/design-votes','POST',{...body,choices:[2]});assert.equal(f.count('club_design_votes'),1);assert.equal(f.sql.prepare('SELECT choices_json FROM club_design_votes').get().choices_json,'[2]');
 await f.call(null,'/api/design-votes','POST',answer({setId:'love-film',choices:[37,42]}));
 await f.call(null,'/api/design-votes','POST',answer({choices:[],none:true}));
 const stats=await f.call('web','/api/committee/design-votes');const vb=stats.sets[0];assert.equal(vb.responses,2);assert.equal(vb.none,1);assert.equal(vb.options[1].votes,1);assert.equal(stats.sets[6].responses,1);
});
test('verified account is recorded; browser identity cannot spoof an account or add duplicate signed-in votes',async t=>{
 const f=setup(t),b=answer({accountId:f.actors.web.id});await f.call('member','/api/design-votes','POST',b);await f.call('member','/api/design-votes','POST',answer({choices:[4]}));assert.equal(f.count('club_design_votes'),1);const row=f.sql.prepare('SELECT * FROM club_design_votes').get();assert.equal(row.account_id,f.actors.member.id);assert.equal(row.choices_json,'[4]');assert.equal((await f.call('member','/api/design-votes')).accountLinked,true);
 const csv=await f.request('web','/api/committee/design-votes.csv');assert.equal(csv.status,200);assert.match(await csv.text(),new RegExp(f.actors.member.id));
 for(const who of [null,'member','sec','demo']){const expected=who?403:401;assert.equal(await f.statusOf(who,'/api/committee/design-votes'),expected);assert.equal(await f.statusOf(who,'/api/committee/design-votes.csv'),expected)}
});
test('rejects malformed, out-of-set, duplicate and cross-origin votes, with no vote saved',async t=>{
 const f=setup(t);for(const extra of [{choices:[]},{choices:[7]},{choices:[1,1]},{choices:['1']},{none:true},{none:'yes'},{setId:'bad'},{version:'old'},{visitorId:'bad'}])assert.equal(await f.statusOf(null,'/api/design-votes','POST',answer(extra)),400,JSON.stringify(extra));
 assert.equal((await f.request(null,'/api/design-votes','POST',answer(),'https://elsewhere.test')).status,403);assert.equal(f.count('club_design_votes'),0);
});
test('source rate limit stops automated voting without requiring sign-in',async t=>{
 const f=setup(t);for(let n=0;n<90;n++)assert.equal((await f.request(null,'/api/design-votes','POST',answer(),'https://sandy.test',{'cf-connecting-ip':'198.51.100.90'})).status,200);assert.equal((await f.request(null,'/api/design-votes','POST',answer(),'https://sandy.test',{'cf-connecting-ip':'198.51.100.90'})).status,429);assert.equal(f.count('club_design_votes'),90);
});
