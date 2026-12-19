import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture} from './d1-fixture.mjs';
import {guideLoops,guideNeighbours,SITE_PAGES,gatedPages,mapGroup} from '../site-map-data.js';
import {ACCESS_GROUPS as G} from '../studio/sandy-access.js';
import {SUITE_DESKS} from '../studio/sandy-suite-spec.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('directory has one home for every page, including closed pages without an open link',()=>{
 const html=read('site-map.html');
 for(const p of SITE_PAGES){
  const group=html.split('id="area-'+mapGroup(p)+'"')[1]?.split('</section>')[0];
  assert.ok(group?.includes('data-map-page="'+p.key+'"'),p.key);
  if(gatedPages.has(p.key))assert.ok(!html.includes('href="/'+p.url+'"'),p.url);
 }
 assert.match(html,/id="walkthrough"/);
 assert.ok(read('cheat-sheet-webmaster.html').includes('SANDY_SHOWCASE_DB'));
 assert.ok(!html.includes('SANDY_SHOWCASE_DB'));
});
test('site map honours stored roles, feature state, revocation and public access',async t=>{
 const f=fixture(t);f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const get=who=>f.call(who,'/api/site-map?role=webmaster&view=walkthrough');
 const pub=await get(null);
 assert.ok(guideLoops(pub).every(l=>l.pages.every(p=>!gatedPages.has(p.key))));
 assert.deepEqual(pub.pages,['club-login']);assert.equal(pub.mode,'visitor');
 f.env.SANDY_SESSIONS_PUBLIC='enabled';assert.ok((await get(null)).pages.includes('sessions'));
 f.env.SANDY_SESSIONS_PUBLIC='disabled';
 for(const [who,a] of Object.entries(f.actors)){
  const m=await get(who);
  const loops=guideLoops(m);
  const destinations=loops.flatMap(l=>l.pages);
  for(const key of gatedPages)assert.equal(destinations.some(p=>p.key===key),m.pages.includes(key),who+' '+key);
  assert.deepEqual(destinations.filter(p=>p.key.startsWith('sheet-')).map(p=>'/'+p.url),m.sheets.map(s=>s.href));
  assert.equal(m.mode,'club');assert.doesNotMatch(JSON.stringify(m),/username|account_id|cookie|digest|fake-|@/i);
  assert.equal(m.pages.includes('member-home'),a.role==='member');
  assert.equal(m.pages.includes('club-admin'),G.officers.includes(a.role));
  assert.equal(m.pages.includes('store-admin'),G.memberRecords.includes(a.role));
  assert.equal(m.manageStock,G.money.includes(a.role));
  assert.equal(m.sheets.some(s=>s.key==='webmaster'),who==='web');
  assert.equal(m.pages.includes('session-builder'),who==='web');
  for(const d of SUITE_DESKS)assert.equal(m.desks.some(x=>x.href==='/club-admin.html#committee/'+d.key),d.roles.includes(a.role),who+' '+d.key);
 }
 f.sql.prepare('DELETE FROM club_sessions WHERE account_id=?').run(f.actors.web.id);
 assert.deepEqual(await get('web'),pub);
});

test('guest, sports and authorised guides wrap in both directions and never borrow permissions',()=>{
 const guest=guideLoops();
 assert.deepEqual(guest.map(l=>l.key),['club','sports']);
 assert.equal(guest[1].pages.length,22);
 assert.equal(guideNeighbours(guest,'sports.html','sports').next.key,'sport-mixed-beach-volleyball');
 assert.equal(guideNeighbours(guest,'sports.html','office').active.key,'club');
 assert.equal(guideNeighbours(guest,'club-admin.html','office'),null);
 assert.equal(guideNeighbours(guest,'sponsor.html'),null);
 assert.equal(guideNeighbours(guest,'alt-home.html').next.key,'index');
 assert.equal(guideNeighbours(guest,'club-builder.html').next.key,'space-planner');
 const all=guideLoops({mode:'club',pages:[...gatedPages]});
 const covered=new Set(all.flatMap(l=>l.pages.map(p=>p.key)));
 assert.deepEqual(SITE_PAGES.filter(p=>!covered.has(p.key)).map(p=>p.key).sort(),['club-login','sponsor']);
 for(const loops of [guest,all])for(const {key,pages} of loops){
  assert.equal(new Set(pages.map(p=>p.url)).size,pages.length,key);
  for(const page of pages){
   const {previous,next}=guideNeighbours(loops,page.url,key);
   assert.equal(guideNeighbours(loops,next.url,key).previous,page);
   assert.equal(guideNeighbours(loops,previous.url,key).next,page);
  }
 }
});
