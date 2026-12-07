import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fixture} from './d1-fixture.mjs';
const answer=(extra={})=>({setId:'volleyball',version:'v1',visitorId:randomUUID(),choices:[1,3],none:false,website:'',...extra});
function setup(t){const f=fixture(t);f.sql.exec(readFileSync(new URL('../backend/migrations/0012_design_votes.sql',import.meta.url),'utf8'));return f}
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
