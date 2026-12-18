import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture} from './d1-fixture.mjs';
import {SITE_PAGES,gatedPages,mapGroup} from '../site-map-data.js';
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
 assert.deepEqual(pub.pages,['club-login']);assert.equal(pub.mode,'visitor');
 f.env.SANDY_SESSIONS_PUBLIC='enabled';assert.ok((await get(null)).pages.includes('sessions'));
 f.env.SANDY_SESSIONS_PUBLIC='disabled';
 for(const [who,a] of Object.entries(f.actors)){
  const m=await get(who);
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
