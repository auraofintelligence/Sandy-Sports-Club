import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {SITE_PAGES,ALIASES,ROLE_LABELS,ROLE_CARDS} from '../site-map-data.js';
import {PUBLIC_FILES,publicPath} from '../worker/public-assets.mjs';
const root=new URL('..',import.meta.url);
const read=f=>readFileSync(new URL(f,root),'utf8');
test('the visual directory covers every destination once, including card, helper and session routes',()=>{
 const expected=PUBLIC_FILES.filter(f=>f.endsWith('.html')&&!Object.hasOwn(ALIASES,f)).sort();
 assert.deepEqual(SITE_PAGES.map(p=>p.url).sort(),expected);
 assert.equal(new Set(SITE_PAGES.map(p=>p.key)).size,expected.length);
 for(const key of ['member-card','session-volunteer','sessions','session-builder','sponsor','alt-home','site-map'])assert.ok(SITE_PAGES.some(p=>p.key===key),key);
});
test('map destinations and pictures are reviewed public assets; no private sources are exposed',()=>{
 for(const p of SITE_PAGES){
  assert.equal(publicPath('/'+p.url),'/'+p.url);
  assert.ok(existsSync(new URL(p.url,root)),p.url);
  assert.ok(PUBLIC_FILES.includes(p.image.slice(1)),p.image);
  assert.ok(existsSync(new URL(p.image.slice(1),root)),p.image);
  assert.ok(p.jobs.length>=2,p.key+' needs responsibilities');
  assert.ok(p.roles.every(r=>Object.hasOwn(ROLE_LABELS,r)),p.key+' has unknown actors');
 }
 for(const f of ['alt-home','alt-home.html','site-map','site-map.html'])assert.ok(publicPath('/'+f));
 for(const f of ['scripts/build-site-map.mjs','backend/showcase/seed.mjs','.openai/hosting.json'])assert.equal(publicPath('/'+f),null);
});
test('all page cards remain readable and navigable without client JavaScript',()=>{
 const h=read('site-map.html');
 for(const p of SITE_PAGES){assert.ok(h.includes('data-map-page="'+p.key+'"'),p.key);assert.ok(h.includes('href="/'+p.url+'"'),p.url)}
 assert.equal((h.match(/data-map-page=/g)||[]).length,SITE_PAGES.length);
 assert.match(h,/role="search"/);assert.match(h,/name="q"/);assert.match(h,/name="role"/);
 assert.match(h,/aria-live="polite"/);
 assert.equal((h.match(/class="map-role"/g)||[]).length,ROLE_CARDS.length);
});
test('navigation replaces the unrelated previous-next queue and retains private account boundaries',()=>{
 const s=read('site.js');assert.ok(s.includes("import('/site-map.js')"));assert.ok(!s.includes('class="page-cycle"'));
 assert.match(s,/href="\/site-map.html">Whole system/);
 assert.match(read('site-map.html'),/not member profiles or private records/);
 assert.match(read('site-map-data.js'),/Never confirm your own or your child/);
 assert.match(read('site-map-data.js'),/Each child’s choices are separate/);
});
