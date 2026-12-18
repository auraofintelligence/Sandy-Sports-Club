// The Secretary, Treasurer and President cheat sheets: each opens only for its own office (and its deputy),
// the Webmaster can open all four, every other account and anyone signed out gets a 404 from the Worker,
// every card is one whole link to a screen that exists in the code and that the sheet's own roles can open,
// and each sheet prints on one A4 page. Fictional accounts only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture} from './d1-fixture.mjs';
import {CHEAT_SHEETS,canSeeSheet,sheetsFor} from '../worker/cheat-sheets.mjs';
import {PUBLIC_FILES} from '../worker/public-assets.mjs';
import {SUITE_BY_KEY} from '../studio/sandy-suite-spec.js';
import {ACCESS_GROUPS,withDeputies} from '../studio/sandy-access.js';
import {DESKS} from '../committee-desks.js';
import {STAFF} from '../worker/shared.mjs';
const root=new URL('../',import.meta.url);
const read=f=>readFileSync(new URL(f,root),'utf8');
const ALL=['web','pres','vp','sec','asst','treasurer','other','member','member2','demo',null];
const ROLE_OF={web:'webmaster',pres:'president',vp:'vice_president',sec:'secretary',asst:'assistant_secretary',treasurer:'treasurer',other:'committee'};
const SHEETS={
 secretary:{allowed:['web','sec','asst'],title:'Secretary cheat sheet',
  steps:['Schedule the meeting','Build the agenda','On the day','Write the minutes','Follow up','Archive the recording'],
  acts:['Plan the AGM','Give out jobs','Post a committee notice','Write the newsletter','Prepare a message to members','Keep the club documents','Hand over an office','Check applications and joins','Read the sports survey results','Check the audit history']},
 treasurer:{allowed:['web','treasurer'],title:'Treasurer cheat sheet',
  steps:['Add or edit a product','Keep stock and prices','Look at new order requests','Set a discount code','Batch upload or export','Read the reports'],
  acts:['Track grants','Keep the club assets list','Plan a fundraiser','Look after sponsors','Staff and rosters','Membership types and fees','Birthday offers','Your to-do list','Post a member notice','Answer wishes from members']},
 president:{allowed:['web','pres','vp'],title:'President cheat sheet',
  steps:['See what is coming up','Check the agenda','Check the open jobs','Record the decisions','Check the follow-ups'],
  acts:['Plan the AGM','Staff and rosters','Hand over an office','Events and run sheets','Look after sponsors','Track grants','Ready SET Co-op decisions','External connections','Check applications and joins','Check the audit history']}
};
const page=key=>'/cheat-sheet-'+key+'.html';
const parse=html=>{
 const lists=[...html.matchAll(/<(ol|ul) class="sheet-list">([\s\S]*?)<\/\1>/g)].map(m=>[...m[2].matchAll(/<li><a class="sheet-card" href="([^"]+)">([\s\S]*?)<\/a><\/li>/g)].map(c=>({href:c[1],inner:c[2],title:c[2].match(/<strong>([^<]+)<\/strong>/)[1],text:c[2].match(/<span class="sheet-text">([^<]+)<\/span>/)[1]})));
 return {steps:lists[0],acts:lists[1],anchors:(html.match(/<a class="sheet-card"/g)||[]).length};
};
function withAssets(f){
 const reads=[];
 f.env.ASSETS={async fetch(req){const p=new URL(req.url).pathname;reads.push(p);return new Response(readFileSync(new URL('.'+p,root)),{headers:{'Content-Type':'text/html','Cache-Control':'public, max-age=86400'}})}};
 return reads;
}

test('each new sheet opens for its own office, its deputy and the Webmaster only, and is never cached',async t=>{
 const f=fixture(t),reads=withAssets(f);
 for(const [key,s] of Object.entries(SHEETS)){
  for(const who of s.allowed){
   for(const path of [page(key),'/cheat-sheet-'+key,page(key)+'?print=1']){
    const res=await f.request(who,path);
    assert.equal(res.status,200,who+' '+path);
    assert.match(res.headers.get('Cache-Control'),/no-store/,who+' '+path);
    assert.equal(res.headers.get('X-Frame-Options'),'SAMEORIGIN');
    const body=await res.text();assert.ok(body.includes('<h1>'+s.title+'</h1>'),who+' '+path);
   }
  }
  const before=reads.length;
  for(const who of ALL.filter(w=>!s.allowed.includes(w))){
   for(const path of [page(key),'/cheat-sheet-'+key,page(key)+'?x=1']){
    const res=await f.request(who,path);
    assert.equal(res.status,404,String(who)+' '+path);
    assert.ok(!(await res.text()).includes('sheet-card'),String(who)+' '+path+' leaked the sheet');
   }
  }
  assert.equal(reads.length,before,key+' is never fetched for anyone else');
  assert.equal((await f.request('web',page(key),'POST',{})).status,404);
 }
});

test('the registry matches the rules: deputies share their office sheet and the Webmaster sees all four',()=>{
 const by=Object.fromEntries(CHEAT_SHEETS.map(s=>[s.key,s]));
 assert.deepEqual(by.secretary.roles,['secretary','assistant_secretary']);
 assert.deepEqual(by.treasurer.roles,['treasurer']);
 assert.deepEqual(by.president.roles,['president','vice_president']);
 assert.deepEqual(by.webmaster.roles,['webmaster']);
 for(const [key,s] of Object.entries(by))assert.equal(s.path,page(key));
 // The deputies named here are the ones the club's own access table defines.
 assert.deepEqual(withDeputies(['secretary']),['secretary','assistant_secretary']);
 assert.deepEqual(withDeputies(['president']),['president','vice_president']);
 for(const role of ['webmaster',...STAFF,'member','webmaster_demo']){
  const keys=sheetsFor(role).map(s=>s.key);
  const want=role==='webmaster'?['webmaster','secretary','treasurer','president']:role==='secretary'||role==='assistant_secretary'?['secretary']:role==='treasurer'?['treasurer']:role==='president'||role==='vice_president'?['president']:[];
  assert.deepEqual(keys,want,role);
 }
 assert.ok(!canSeeSheet('treasurer',by.secretary)&&!canSeeSheet('secretary',by.treasurer)&&!canSeeSheet('president',by.webmaster));
});

test('/api/cheat-sheets lists exactly what each signed-in office may open',async t=>{
 const f=fixture(t);
 assert.equal(await f.statusOf(null,'/api/cheat-sheets'),401);
 const keys=async who=>(await f.call(who,'/api/cheat-sheets')).sheets.map(s=>s.key);
 assert.deepEqual(await keys('web'),['webmaster','secretary','treasurer','president']);
 assert.deepEqual(await keys('sec'),['secretary']);assert.deepEqual(await keys('asst'),['secretary']);
 assert.deepEqual(await keys('treasurer'),['treasurer']);
 assert.deepEqual(await keys('pres'),['president']);assert.deepEqual(await keys('vp'),['president']);
 for(const who of ['other','member','member2','demo'])assert.deepEqual(await keys(who),[],who);
 const menu=(await f.call('sec','/api/cheat-sheets')).sheets;
 assert.deepEqual(menu,[{key:'secretary',title:'Secretary cheat sheet',href:'/cheat-sheet-secretary.html'}]);
});

test('each sheet has the planned cards, and every card is one whole link with nothing clickable inside',()=>{
 for(const [key,s] of Object.entries(SHEETS)){
  const html=read('cheat-sheet-'+key+'.html'),p=parse(html);
  assert.deepEqual(p.steps.map(c=>c.title),s.steps,key+' steps');
  assert.deepEqual(p.acts.map(c=>c.title),s.acts,key+' jobs');
  assert.ok(p.acts.length>=8&&p.acts.length<=10,key+' has 8 to 10 common jobs');
  assert.equal(p.anchors,p.steps.length+p.acts.length,key+': every card anchor is accounted for');
  for(const c of [...p.steps,...p.acts]){
   assert.ok(!/<a\b|<button\b|<input\b|<form\b/.test(c.inner),key+' '+c.title+' has something clickable inside the card');
   assert.ok(c.href.startsWith('/')&&!c.href.includes('//'),c.href);
   assert.ok(c.inner.includes('<span class="sheet-to">'+c.href+'</span>'),key+' '+c.title+' shows where it goes');
  }
  assert.ok(!/<article class="card/.test(html),key+' must not borrow the public card markup');
  assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
  assert.match(html,/data-site-header/);assert.match(html,/<button type="button" class="button coral" data-print>/);
  assert.match(html,new RegExp('<article class="sheet" data-sheet="'+key+'">'));
  assert.match(html,/proposed club/);
  assert.ok(!/Ramsar|PLFC|stadium/i.test(html),key);
 }
});

test('every link reaches a real screen that the sheet\u2019s own offices are allowed to open',()=>{
 const admin=read('club-admin.html'),adminJs=read('club-admin.js');
 const tabs=adminJs.match(/const allTabs=\[([^\]]+)\]/)[1].match(/'([a-z]+)'/g).map(x=>x.slice(1,-1));
 const menuButtons=new Set([...admin.matchAll(/<button data-tab="([a-z]+)"/g)].map(m=>m[1]));
 const deskByKey=Object.fromEntries(DESKS.map(d=>[d.key,d]));
 const canUseDesk=(d,role)=>!(SUITE_BY_KEY[d.key]&&!SUITE_BY_KEY[d.key].roles.includes(role))&&!(d.webmaster&&role!=='webmaster')&&!(d.restricted&&!ACCESS_GROUPS.safeguarding.includes(role))&&!(d.access&&!ACCESS_GROUPS[d.access]?.includes(role));
 const canUseTab={people:r=>ACCESS_GROUPS.memberRecords.includes(r),survey:r=>withDeputies(['webmaster','secretary']).includes(r),audit:r=>ACCESS_GROUPS.secretariat.includes(r),committee:r=>STAFF.includes(r)&&r!=='webmaster_demo'};
 const standalone={'/store-admin.html':r=>ACCESS_GROUPS.memberRecords.includes(r),'/committee-sponsors.html':r=>STAFF.includes(r),'/committee-requests.html':r=>STAFF.includes(r)};
 for(const [key,s] of Object.entries(SHEETS)){
  const {steps,acts}=parse(read('cheat-sheet-'+key+'.html'));
  const roles=CHEAT_SHEETS.find(x=>x.key===key).roles;
  const screens=[...read('cheat-sheet-'+key+'.html').matchAll(/<nav class="sheet-screens"[\s\S]*?<\/nav>/g)].flatMap(m=>[...m[0].matchAll(/href="([^"]+)"/g)].map(x=>x[1]));
  for(const href of [...steps,...acts].map(c=>c.href).concat(screens)){
   const [pagePath,hash='']=href.split('#');
   assert.ok(PUBLIC_FILES.includes(pagePath.slice(1)),key+': '+pagePath+' is a real page');
   if(pagePath==='/club-admin.html'){
    if(hash.startsWith('committee/')){
     const d=deskByKey[hash.slice(10)];assert.ok(d,key+': '+href+' is a real committee desk');
     for(const role of roles)assert.ok(canUseDesk(d,role),key+': '+role+' can open '+href);
    }else{
     assert.ok(!hash||(tabs.includes(hash)&&menuButtons.has(hash)),key+': '+href+' is a real Clubhouse menu section');
     for(const role of roles)if(canUseTab[hash])assert.ok(canUseTab[hash](role),key+': '+role+' can open '+href);
    }
   }else{
    assert.ok(!hash,key+': '+href+' has no hash the page supports');
    if(standalone[pagePath])for(const role of roles)assert.ok(standalone[pagePath](role),key+': '+role+' can open '+pagePath);
    else assert.fail(key+': '+pagePath+' is not a screen this sheet is known to use');
   }
  }
 }
});

test('the button and tab names the cards tell people to press exist on those screens',()=>{
 const src=f=>read(f);
 const meet=src('club-meetings.js');
 for(const label of ['Schedule a meeting','Create meeting and agenda','Use the standard agenda','A motion to vote on','Save agenda','Print agenda','Save attendance','Record outcome','Rebuild from the agenda','Save draft minutes','Download minutes','Save to the archive','Meeting archive (rule 4B)',' on to-do lists</button>','Coming up','Earlier','Carried','Lost','Deferred','Withdrawn','Noted'])assert.ok(meet.includes(label),'meetings: '+label);
 const ops=src('club-committee-ops.js');
 for(const label of ['Add a job','Give it','Print the list','Done (paper sheet)','Post notice','Mark as read','Archive notice','Mark done','Everyone’s jobs','<label>Show<select'])assert.ok(ops.includes(label),'ops: '+label);
 const agm=src('club-agm.js');for(const label of ['Prepare an AGM','Lay out the AGM jobs'])assert.ok(agm.includes(label),label);
 const rec=src('club-records-desks.js');
 for(const label of ['Start an issue','Add a document','Start a handover','Write a message','Write a request','The site does not send email'])assert.ok(rec.includes(label),'records: '+label);
 const mem=src('club-members-desks.js');
 for(const label of ['joined this week','interest sign-ups not joined yet','without a blue tick','Publish to members','Paid membership types and fees are for the first committee','10% off'])assert.ok(mem.includes(label),'members: '+label);
 const store=src('store-admin.html')+src('store-admin.js');
 for(const label of ['New product','Requested','Confirmed','Ready to collect','Collected','Cancelled','Discount codes','Create or update a code','Batch upload &amp; export','Reports','Top sellers','Donations by fund','Low stock','Orders by status','No payment is taken and orders are requests only','>Update<'])assert.ok(store.includes(label),'store: '+label);
 assert.ok(src('club-suite-ui.js').includes('Receive / issue stock')&&src('club-suite-ui.js').includes('New working record'));
 const money=src('club-money-desks.js');
 for(const label of ['Add a grant','Add an item','Log maintenance or an inspection','Idea','Preparing','Ready to submit','Submitted','Won'])assert.ok(money.includes(label),'money: '+label);
 const work=src('work-ui.js');for(const label of ['Staff and pay','Employer set-up','Payroll export'])assert.ok(work.includes(label),label);
 const events=src('club-events.js');for(const label of ['Plan an event','3 Publish','4 Debrief','2 Run sheet'])assert.ok(events.includes(label),label);
 assert.ok(src('committee-sponsors.html').includes('Add a sponsor')&&src('committee-sponsors.html').includes('Needs attention'));
 assert.ok(src('committee-requests.html').includes('Wishes from members'));
 assert.ok(src('club-admin.html').includes('Audit history')&&src('club-admin.html').includes('Sports survey results'));
 assert.ok(src('club-survey-ui.js').includes('CSV'));
 assert.ok(src('studio/sandy-suite-spec.js').includes('No service is connected by drafting a proposal'));
});

test('the new sheets are registered as private assets and print on one A4 page',()=>{
 const ignore=read('.assetsignore').replaceAll('\r',''),map=read('site-map-data.js'),css=read('cheat-sheet.css');
 for(const key of Object.keys(SHEETS)){
  const file='cheat-sheet-'+key+'.html';
  assert.ok(PUBLIC_FILES.includes(file),file);assert.ok(ignore.includes('!/'+file+'\n'),file);
  assert.ok(map.includes("'"+file+"':'club-admin.html'"),file+' stays off the public site map');
 }
 assert.match(css,/@page\{size:A4 portrait/);assert.match(css,/body>:not\(main\),\.cheat-page>:not\(\.sheet\)\{display:none!important/);
 assert.match(css,/\.sheet\{[^}]*max-height:277mm/);
 const banned=new RegExp('['+String.fromCharCode(0x2013,0x2014)+']|&(m|n)dash;');
 for(const key of Object.keys(SHEETS))assert.ok(!banned.test(read('cheat-sheet-'+key+'.html')),key+' has a dash banned on this site');
 assert.ok(!banned.test(read('worker/cheat-sheets.mjs')));
});
