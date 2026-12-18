import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gatedPages,SITE_PAGES,ALIASES,ROLE_LABELS,ROLE_CARDS,DOORS} from '../site-map-data.js';
import {nextPublicSession,sessionLine} from '../home-next.js';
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
 for(const p of SITE_PAGES){assert.ok(h.includes('data-map-page="'+p.key+'"'),p.key);assert.ok(h.includes((gatedPages.has(p.key)?'data-destination':'href')+'="/'+p.url+'"'),p.url)}
 assert.equal((h.match(/data-map-page=/g)||[]).length,SITE_PAGES.length);
 assert.match(h,/role="search"/);assert.match(h,/name="q"/);assert.match(h,/name="role"/);
 assert.match(h,/aria-live="polite"/);
 assert.equal((h.match(/class="map-role"/g)||[]).length,ROLE_CARDS.length);
});
test('navigation replaces the unrelated previous-next queue and retains private account boundaries',()=>{
 const s=read('site.js');assert.ok(s.includes("import('/site-map.js')"));assert.ok(!s.includes('class="page-cycle"'));
 assert.ok(!s.includes('class="sandy-top-map"'));
 assert.match(read('site-map.html'),/not member profiles or private records/);
 assert.match(read('site-map-data.js'),/Never confirm your own or your child/);
 assert.match(read('site-map-data.js'),/Each child’s choices are separate/);
});
test('every destination belongs to a home area, with film and pop-ups directly reachable',()=>{
 assert.equal(DOORS.length,8);
 assert.equal(new Set(DOORS.map(d=>d.key)).size,DOORS.length);
 for(const p of SITE_PAGES)assert.ok(DOORS.some(d=>d.key===p.area),p.url);
 for(const d of DOORS)assert.ok(SITE_PAGES.some(p=>p.area===d.key),d.key);
 const h=read('alt-home.html'),buttons=h.split('aria-label="Choose your way into Sandy">')[1].split('</nav>')[0];
 assert.equal((buttons.match(/class="sandy-door"/g)||[]).length,8);
 for(const d of DOORS){assert.ok(buttons.includes('href="/'+d.url+'"'));assert.ok(buttons.includes('<strong>'+d.title+'</strong>'))}
 assert.ok(buttons.includes('href="/film-club.html"'));
 assert.ok(buttons.includes('href="/calendar.html"'));
 assert.equal((buttons.match(/class="sandy-door-copy"><strong>[^<]+<\/strong><\/span>/g)||[]).length,8,'home buttons have titles only');
});
test('the compact pop-up line uses released sessions and respects the existing public switch',()=>{
 const s={date:'2026-12-12',time:'09:00',location:'Amity Point'};
 assert.match(sessionLine(s),/Sat,? 12 Dec.*09:00.*Amity Point/);
 for(const date of ['','2026-02-30','2026-13-01','not a date'])assert.equal(sessionLine({...s,date}),'');
 assert.equal(nextPublicSession({public:false,sessions:[s]}),null);
 assert.equal(nextPublicSession({sessions:[s]}),null);
 assert.equal(nextPublicSession({public:true,sessions:[]}),null);
 assert.deepEqual(nextPublicSession({public:true,sessions:[s]}),{text:sessionLine(s),href:'/sessions.html'});
});
