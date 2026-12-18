// Role cheat sheets: the Webmaster sheet is private to the Webmaster (the Worker decides, not the menu),
// is listed in the Clubhouse menu through /api/cheat-sheets, links every step to a screen that exists,
// and is built to print on one A4 page. Fictional accounts only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture} from './d1-fixture.mjs';
import {CHEAT_SHEETS,canSeeSheet,sheetsFor,sheetAt,sheetMenu} from '../worker/cheat-sheets.mjs';
import {PUBLIC_FILES} from '../worker/public-assets.mjs';
import {SUITE_BY_KEY} from '../studio/sandy-suite-spec.js';
const root=new URL('../',import.meta.url);
const read=f=>readFileSync(new URL(f,root),'utf8');
const PAGE='/cheat-sheet-webmaster.html';
const sheetHtml=read('cheat-sheet-webmaster.html');
const cards=[...sheetHtml.matchAll(/<li><a class="sheet-card" href="([^"]+)">([\s\S]*?)<\/a><\/li>/g)].map(m=>({href:m[1],inner:m[2],title:m[2].match(/<strong>([^<]+)<\/strong>/)[1]}));
function withAssets(f){
 const reads=[];
 f.env.ASSETS={async fetch(req){const p=new URL(req.url).pathname;reads.push(p);return new Response(readFileSync(new URL('.'+p,root)),{headers:{'Content-Type':'text/html','Cache-Control':'public, max-age=86400'}})}};
 return reads;
}

test('the Webmaster sheet opens for the Webmaster only, enforced by the Worker',async t=>{
 const f=fixture(t),reads=withAssets(f);
 for(const path of [PAGE,'/cheat-sheet-webmaster']){
  const ok=await f.request('web',path);
  assert.equal(ok.status,200,path);assert.match(await ok.text(),/Webmaster cheat sheet/);
  assert.match(ok.headers.get('Cache-Control'),/no-store/,'a private page is never cached');
 }
 assert.equal(reads.length,2);
 const before=reads.length;
 for(const who of [null,'pres','vp','sec','asst','treasurer','other','member','member2','demo']){
  for(const path of [PAGE,'/cheat-sheet-webmaster','/cheat-sheet-webmaster.html?x=1']){
   const res=await f.request(who,path);
   assert.equal(res.status,404,String(who)+' '+path);
   assert.ok(!(await res.text()).includes('Run a pop-up session'));
  }
 }
 assert.equal(reads.length,before,'the page is never even fetched for anyone else');
 assert.equal((await f.request('web',PAGE,'POST',{})).status,404);
 assert.equal((await f.request('web','/cheat-sheet-nobody.html')).status,404,'a sheet that is not registered is not served');
});

test('the Clubhouse menu lists only the sheets the signed-in office may open',async t=>{
 const f=fixture(t);
 assert.equal(await f.statusOf(null,'/api/cheat-sheets'),401);
 const mine=key=>({key,title:key[0].toUpperCase()+key.slice(1)+' cheat sheet',href:'/cheat-sheet-'+key+'.html'});
 assert.deepEqual((await f.call('web','/api/cheat-sheets')).sheets,['webmaster','secretary','treasurer','president'].map(mine),'the Webmaster sees all four');
 const expected={pres:['president'],vp:['president'],sec:['secretary'],asst:['secretary'],treasurer:['treasurer'],other:[],member:[],demo:[]};
 for(const [who,keys] of Object.entries(expected))assert.deepEqual((await f.call(who,'/api/cheat-sheets')).sheets,keys.map(mine),who);
 const menuScript=read('cheat-sheets.js'),admin=read('club-admin.html');
 assert.match(menuScript,/\/api\/cheat-sheets/);assert.match(menuScript,/nav\.club-tabs/);
 assert.match(admin,/<script defer src="\/cheat-sheets\.js"><\/script>/);
 assert.match(admin,/<nav class="club-tabs" aria-label="Club administration sections">/,'the menu the links are added to');
});

test('the sheet mechanism lets further sheets slot in later, with the Webmaster seeing all',()=>{
 assert.deepEqual(CHEAT_SHEETS.map(s=>s.key),['webmaster','secretary','treasurer','president']);
 const later={key:'committee',title:'Committee cheat sheet',path:'/cheat-sheet-committee.html',roles:['committee']};
 assert.ok(canSeeSheet('webmaster',later),'the Webmaster sees every sheet');
 assert.ok(canSeeSheet('committee',later));
 for(const role of ['treasurer','president','secretary','member','webmaster_demo',undefined])assert.ok(!canSeeSheet(role,later),String(role));
 assert.ok(!canSeeSheet('secretary',CHEAT_SHEETS[0]),'the Webmaster sheet is not for the Secretary');
 assert.ok(!canSeeSheet('webmaster',null));
 assert.deepEqual(sheetsFor('webmaster'),CHEAT_SHEETS);assert.deepEqual(sheetsFor('committee'),[]);
 assert.equal(sheetAt(PAGE),CHEAT_SHEETS[0]);assert.equal(sheetAt('/club-admin.html'),null);
 assert.deepEqual(sheetMenu('webmaster').map(s=>s.key),['webmaster','secretary','treasurer','president']);
 const wrangler=JSON.parse(read('wrangler.jsonc'));
 assert.ok(wrangler.assets.run_worker_first.includes('/cheat-sheet*'),'the Worker must run before the static asset is served');
 const ignore=read('.assetsignore').replaceAll('\r','');
 for(const file of ['cheat-sheet-webmaster.html','cheat-sheet.css','cheat-sheets.js']){assert.ok(PUBLIC_FILES.includes(file),file);assert.ok(ignore.includes('!/'+file+'\n'),file)}
});

test('the Webmaster sheet follows the pop-up checklist order and every card is one whole link to a real screen',()=>{
 const checklist=cards.slice(0,9);
 assert.deepEqual(checklist.map(c=>c.title),['Plan: check Conditions','Switch on the public Sessions page','Post the session','Volunteer call','Offers from volunteers','Promote: Post builder','Promote: Outreach builder','On the day: Posted','After: wrap-up, thank-you, prize wheel']);
 assert.deepEqual(checklist.map(c=>c.href),['/session-builder.html#conditions','/session-builder.html','/session-builder.html#post','/session-builder.html#posts','/session-builder.html#offers','/session-builder.html#posts','/session-builder.html#outreach','/session-builder.html#posted','/session-builder.html#posts']);
 const actions=cards.slice(9);
 assert.ok(actions.length>=8&&actions.length<=10,'8 to 10 common jobs, found '+actions.length);
 for(const needle of ['Check new joins','Edit a member','Post a member notice','Change or call off a session','Read join alerts and the 10 AM digest'])assert.ok(actions.some(c=>c.title===needle),needle);
 assert.equal(actions.find(c=>c.title==='Post a member notice').href,'/club-admin.html#committee/member-notice');
 assert.equal(actions.find(c=>c.title==='Check new joins').href,'/club-admin.html#people');
 assert.match(actions.find(c=>c.title.startsWith('Read join alerts')).inner,/sbt4183@gmail\.com/);
 // Whole cards are the link: nothing else is clickable inside a card, and every card is a single anchor.
 assert.equal(cards.length,(sheetHtml.match(/<a class="sheet-card"/g)||[]).length);
 for(const c of cards)assert.ok(!/<a\b|<button\b/.test(c.inner),c.title+' has something clickable inside the card');
 // The sheet is not a card grid of the public kind, so it must not borrow the public card markup.
 assert.ok(!/<article class="card/.test(sheetHtml));
});

test('every link on the sheet reaches a screen that exists in the code',()=>{
 const builder=read('session-builder.html'),frames=new Set([...builder.matchAll(/data-frame="([a-z]+)"/g)].map(m=>m[1]));
 for(const f of ['conditions','post','posted','offers','posts','outreach'])assert.ok(frames.has(f),'builder frame '+f);
 const tabs=read('club-admin.js').match(/const allTabs=\[([^\]]+)\]/)[1].match(/'([a-z]+)'/g).map(s=>s.slice(1,-1));
 const menuButtons=new Set([...read('club-admin.html').matchAll(/<button data-tab="([a-z]+)"/g)].map(m=>m[1]));
 const links=[...cards.map(c=>c.href),...[...sheetHtml.matchAll(/<nav class="sheet-screens"[\s\S]*?<\/nav>/g)].flatMap(m=>[...m[0].matchAll(/href="([^"]+)"/g)].map(x=>x[1]))];
 for(const href of links){
  const [page,hash='']=href.split('#');
  assert.ok(PUBLIC_FILES.includes(page.slice(1)),page+' is a real page');
  if(page==='/session-builder.html')assert.ok(!hash||frames.has(hash),href+' is a builder frame the page really opens');
  else if(page==='/club-admin.html'){
   if(hash.startsWith('committee/'))assert.ok(SUITE_BY_KEY[hash.slice(10)],href+' is a real committee desk');
   else assert.ok(!hash||(tabs.includes(hash)&&menuButtons.has(hash)),href+' is a real Clubhouse menu section');
  }else assert.ok(!hash,href+' has no hash the page does not support');
 }
 // The labels the cards tell people to press exist on those screens.
 const joined=builder+read('session-builder.js');
 for(const label of ['Make it public','Change it','Call it off','Use this','Not this time','Volunteer call','After a session','Thank a prize donor','Prize wheel draw'])assert.ok(joined.includes(label),label);
 const members=read('club-members-desks.js');assert.ok(members.includes('Publish to members')&&members.includes('Post a notice to members'));
 assert.ok(read('verify-members.html').includes('Give blue tick'));
 assert.ok(read('club-admin.html').includes('Office holders & invitations'));
});

test('the sheet prints as one A4 page and keeps the site rules',()=>{
 const banned=new RegExp('['+String.fromCharCode(0x2013,0x2014)+']|&(m|n)dash;');
 const css=read('cheat-sheet.css');
 assert.match(css,/@page\{size:A4 portrait/);assert.match(css,/@media print\{/);
 assert.match(css,/\.sheet-tools[^{]*\{display:none!important/,'the buttons and site header stay off the printed page');
 assert.match(css,/body>:not\(main\),\.cheat-page>:not\(\.sheet\)\{display:none!important/,'anything else the site adds around the sheet (breadcrumbs, helpers) stays off the printed page');
 assert.ok(/data-print/.test(sheetHtml)&&/window\.print\(\)/.test(read('cheat-sheets.js')));
 assert.match(sheetHtml,/<meta name="robots" content="noindex,nofollow">/);
 assert.match(sheetHtml,/data-site-header/);assert.match(sheetHtml,/proposed club/);
 assert.ok(!/Ramsar|PLFC|stadium/i.test(sheetHtml));
 for(const [name,text] of [['sheet',sheetHtml],['css',css],['js',read('cheat-sheets.js')],['worker',read('worker/cheat-sheets.mjs')]])assert.ok(!banned.test(text),name+' has a dash banned on this site');
});
