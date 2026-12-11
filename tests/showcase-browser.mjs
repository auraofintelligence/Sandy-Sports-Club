import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,statSync,mkdtempSync,rmSync} from 'node:fs';
import {createServer} from 'node:https';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import worker from '../worker/index.mjs';
import {showcaseSql} from '../backend/showcase/seed.mjs';
import {SUITE_DESKS} from '../studio/sandy-suite-spec.js';
import {STAFF} from '../worker/shared.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),tmp=mkdtempSync(join(tmpdir(),'sandy-browser-'));
const stamp='2026-11-25T00:00:00Z',digest=v=>createHash('sha256').update(v).digest('hex');
function fixture(sqlText){
 const sql=new DatabaseSync(':memory:');sql.exec(sqlText);
 const DB={prepare(query){
  const q=sql.prepare(query),bind=(...args)=>({first:async()=>q.get(...args)||null,all:async()=>({results:q.all(...args)}),run:async()=>{if(/\bRETURNING\b/i.test(query)){const results=q.all(...args);return {results,meta:{changes:results.length}}}return {meta:{changes:Number(q.run(...args).changes)}}}});
  return {...bind(),bind};
 },withSession(){return this},async batch(stmts){sql.exec('BEGIN');try{const out=[];for(const s of stmts)out.push(await s.run());sql.exec('COMMIT');return out}catch(e){sql.exec('ROLLBACK');throw e}}};
 return {sql,DB};
}
const live=fixture(readFileSync(join(root,'backend/migrations/0001_club.sql'),'utf8')),showcase=fixture(showcaseSql()),actors={};
for(const role of STAFF){
 const id=randomUUID(),token=randomBytes(32).toString('hex');actors[role]={id,token};
 live.sql.prepare("INSERT INTO club_accounts(id,username,role,office_label,display_name,state,password_salt,password_verifier,created_utc) VALUES(?,?,?,?,?,'active','fictional','fictional',?)").run(id,'fixture-'+role,role,role,'Fixture live '+role,stamp);
 live.sql.prepare('INSERT INTO club_sessions VALUES(?,?,0,4102444800)').run(digest(token),id);
}
{const id=randomUUID(),token=randomBytes(32).toString('hex');actors.member={id,token};
 live.sql.prepare("INSERT INTO club_accounts(id,username,role,office_label,display_name,state,password_salt,password_verifier,created_utc) VALUES(?,?,?,?,?,'active','fictional','fictional',?)").run(id,'fixture-member','member','member','Fixture live member',stamp);
 live.sql.prepare('INSERT INTO club_sessions VALUES(?,?,0,4102444800)').run(digest(token),id);}
live.sql.prepare("INSERT INTO club_records(id,kind,title,body_json,status,created_by,updated_by,created_utc,updated_utc) VALUES(?,'social_idea','PRIVATE LIVE SENTINEL','{}','draft',?,?,?,?)").run(randomUUID(),actors.webmaster.id,actors.webmaster.id,stamp,stamp);
const env={DB:live.DB,SANDY_SHOWCASE_DB:showcase.DB,SANDY_AUTH_PEPPER:randomBytes(32).toString('hex'),SANDY_SHOWCASE_KEY:randomBytes(32).toString('hex'),SANDY_CLUB_APPROVALS:'disabled',SANDY_INVITES_ENABLED:'disabled'};
const snapshot=sql=>Object.fromEntries(sql.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(({name})=>[name,sql.prepare('SELECT * FROM '+name+' ORDER BY rowid').all()]));
// The worker creates some tables on first use. That is fine as long as every earlier row is unchanged and any new table is empty.
const sameRows=(now,before,message)=>{assert.deepEqual(Object.fromEntries(Object.entries(now).filter(([n])=>n in before)),before,message);for(const [n,rows] of Object.entries(now))if(!(n in before)&&!n.startsWith('store_'))assert.equal(rows.length,0,message+': new table '+n+' must be empty')};
const liveBefore=snapshot(live.sql),demoBefore=snapshot(showcase.sql);
const mimes={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json','.woff2':'font/woff2','.md':'text/plain; charset=utf-8'};
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-keyout',join(tmp,'key.pem'),'-out',join(tmp,'cert.pem')],{stdio:'ignore'});
let origin;
const server=createServer({key:readFileSync(join(tmp,'key.pem')),cert:readFileSync(join(tmp,'cert.pem'))},async(req,res)=>{
 try{
  const url=new URL(req.url,origin);
  if(url.pathname.startsWith('/api/')){
   const body=[];for await(const chunk of req)body.push(chunk);
   const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v);
   const response=await worker.fetch(new Request(url,{method:req.method,headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(body)})}),env);
   res.statusCode=response.status;for(const [k,v] of response.headers)if(k!=='set-cookie')res.setHeader(k,v);
   const cookies=response.headers.getSetCookie();if(cookies.length)res.setHeader('Set-Cookie',cookies);
   res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  let pathname=decodeURIComponent(url.pathname);if(pathname==='/club-admin')pathname='/club-admin.html';if(pathname==='/')pathname='/index.html';
  const file=resolve(root,'.'+pathname),rel=file.slice(root.length);
  if(!file.startsWith(root)||/(^|\/)(?:\.[^/]+|worker|backend|tests|scripts|node_modules)(?:\/|$)/.test(rel)||!statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end('Not found');return}
  res.writeHead(200,{'Content-Type':mimes[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
 }catch(e){console.error('Fixture server error',e.message);res.writeHead(500);res.end('Fixture error')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='https://127.0.0.1:'+server.address().port;
let browser;const errors=[];
try{
 browser=await chromium.launch({headless:true});
 async function context(role,viewport={width:1366,height:900}){
  const c=await browser.newContext({ignoreHTTPSErrors:true,viewport});
  await c.route('**/*',route=>route.request().url().startsWith(origin)||route.request().url().startsWith('data:')?route.continue():route.abort());
  if(role)await c.addCookies([{name:'__Host-sandy_session',value:actors[role].token,url:origin,secure:true,httpOnly:true,sameSite:'Strict'}]);
  return c;
 }
 const makePage=async c=>{const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(20000);return p};
 const wait=async(p,selector)=>p.locator(selector).first().waitFor({state:'visible'});
 const go=async(p,path)=>p.goto(origin+path,{waitUntil:'domcontentloaded'});
 const roleTabs=async p=>p.locator('[data-tab]').evaluateAll(nodes=>nodes.filter(n=>!n.hidden).map(n=>n.dataset.tab).sort());
 async function desk(p,key){
  await go(p,'/club-admin.html?desk='+key+'#committee/'+key);
  if(key==='notices'||key==='todos'){
   await wait(p,key==='notices'?'#committee-ops .ops-notice':'#committee-ops .ops-task');
   assert.equal(await p.locator('#committee-suite').isHidden(),true);
   assert.match(await p.locator('#ops-desk-title').textContent(),key==='notices'?/Committee notices/:/Officer to-do lists/);
   assert.match(await p.locator('#committee-ops').textContent(),/\[EXAMPLE\]/);return;
  }
  if(key==='meetings'){
   await wait(p,'#committee-meetings #mt-desk-title');
   assert.equal(await p.locator('#committee-suite').isHidden(),true);
   assert.equal(await p.locator('#mt-desk-title').textContent(),SUITE_DESKS.find(d=>d.key===key).title);
   assert.match(await p.locator('#committee-meetings').textContent(),/\[EXAMPLE\]/);return;
  }
  await p.locator('#committee-suite .suite-record, section.committee-ops:not([hidden]) [id$="-desk-title"]').first().waitFor({state:'visible'});
  if(await p.locator('#committee-suite').isHidden()){
   // Several desks now have their own dedicated screen instead of the generic desk layout.
   assert.equal(await p.locator('section.committee-ops:not([hidden]) [id$="-desk-title"]').count(),1,key+' dedicated desk screen');
   return;
  }
  await wait(p,'#committee-suite .suite-record');
  assert.equal(await p.locator('#suite-desk-name').textContent(),SUITE_DESKS.find(d=>d.key===key).title);
  assert.match(await p.locator('.suite-record strong').first().textContent(),/^\[EXAMPLE\]/);
 }
 async function select(p,role){
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.locator('#club-view-role').selectOption(role)]);
  if(role==='member')await wait(p,'#member-panel');else await wait(p,'#club-console');
 }
 const owner=await context('webmaster'),p=await makePage(owner);
 await go(p,'/club-admin.html#overview');await wait(p,'#club-console');
 assert.equal(await p.locator('#club-view-role').inputValue(),'webmaster');
 await p.evaluate(()=>{localStorage.setItem('sandy-constitution-draft',JSON.stringify({name:'PRIVATE LOCAL SENTINEL'}));localStorage.setItem('sandy-social-studio-local-revisions-v1',JSON.stringify({settings:{private:'PRIVATE LOCAL SENTINEL'},version:4}));localStorage.setItem('sandy-social-ideas-v1',JSON.stringify({items:[{title:'PRIVATE LOCAL SENTINEL'}]}));});
 for(const role of STAFF.filter(r=>r!=='webmaster')){
  const real=await context(role),rp=await makePage(real);
  await go(rp,'/club-admin.html#overview');await wait(rp,'#club-console');
  const realTabs=await roleTabs(rp);await select(p,role);
  assert.deepEqual(await roleTabs(p),realTabs,role+' menu parity');
  assert.match(await p.locator('#club-status').textContent(),/SYNTHETIC VIEW ONLY/);
  assert.equal(await p.locator('#club-view-role').inputValue(),role);
  await go(p,'/club-admin.html?check='+role+'#committee/notices');await wait(p,'#committee-ops .ops-notice');
  for(const d of SUITE_DESKS)assert.equal(await p.locator('[data-committee-desk="'+d.key+'"]').isDisabled(),!d.roles.includes(role),role+' '+d.key);
  await real.close();
 }
 console.log('PASS: every prospective officer has the same navigation and desk permissions as independently authenticated fictional roles');
 await select(p,'treasurer');await desk(p,'stock');
 assert.equal(await p.locator('#suite-new').isDisabled(),true);assert.equal(await p.locator('[data-suite-action="movement"]').isDisabled(),true);
 await p.locator('[data-suite-action="open"]').click();await wait(p,'#suite-editor');
 assert.equal(await p.locator('#suite-save').isDisabled(),true);assert.equal(await p.locator('#suite-form [name="title"]').isDisabled(),true);
 await p.locator('[data-suite-action="history"]').click();await wait(p,'.suite-history');
 assert.match(await p.locator('.suite-history').textContent(),/synthetic_fixture/);
 await select(p,'secretary');await go(p,'/club-admin.html?restricted=1#committee/stock');await wait(p,'#club-console');
 await p.waitForFunction(()=>document.querySelector('#club-status').textContent.includes('cannot open that committee desk'));
 assert.equal(await p.locator('#committee-suite .suite-record').count(),0);
 await desk(p,'meetings');assert.equal(await p.locator('[data-mt-new] [name="title"]').isDisabled(),true);assert.match(await p.locator('#committee-meetings .ops-boundary').textContent(),/View-only preview/);assert.equal(await p.locator('[data-mt-send-jobs]').count(),0);
 assert.equal(await p.locator('#committee-directory').evaluate(el=>el.open),false);
 assert.equal(await p.locator('#committee-desk-switch option[value="stock"]').count(),0,'restricted desk omitted from switcher');
 await p.locator('#committee-back').click();await wait(p,'#committee-directory summary');
 assert.equal(await p.locator('#committee-suite').isHidden(),true);
 assert.equal(new URL(p.url()).hash,'#committee');
 assert.equal(await p.locator('#committee-tools details[open]').count(),0);
 await p.locator('#committee-tools details summary').first().click();
 await p.locator('[data-committee-desk="notices"]').click();await wait(p,'#committee-ops .ops-notice');
 assert.equal(await p.locator('#committee-directory').evaluate(el=>el.open),false);
 await p.locator('#committee-desk-switch').selectOption('social');await wait(p,'#club-social iframe');
 await wait(p,'#committee-back');assert.equal(await p.locator('#committee-desk-switch').inputValue(),'social');
 await p.locator('#committee-desk-switch').selectOption('meetings');await wait(p,'#committee-meetings #mt-desk-title');
 assert.equal(await p.locator('#mt-desk-title').textContent(),'Meetings and minutes');assert.equal(await p.locator('#committee-suite').isHidden(),true);
 assert.equal(await p.locator('#committee-navigation').count(),1);assert.equal(await p.locator('#club-committee').isVisible(),true);
 console.log('PASS: collapsible room directory, restricted switcher, direct desk route and return from Social Studio');
 const stale=await makePage(owner);await go(stale,'/club-admin.html?stale=1#records');await wait(stale,'#club-records');
 await stale.waitForFunction(()=>document.querySelector('#records-list').textContent.includes('[EXAMPLE]'));
 await go(p,'/club-admin.html?constitution=1#constitution');
 const constitution=p.frameLocator('iframe[data-tool="constitution"]');
 await constitution.locator('[data-shared-constitution="save"]').waitFor({state:'visible'});
 await constitution.locator('#constitution-text').waitFor({state:'visible'});
 assert.match(await constitution.locator('#constitution-text').textContent(),/Sandy Sports Club \(example draft\)/);
 assert.equal(await constitution.locator('[data-shared-constitution="save"]').isDisabled(),true);
 assert.doesNotMatch(await constitution.locator('body').textContent(),/PRIVATE LOCAL SENTINEL/);
 await go(p,'/club-admin.html?studio=1#social');
 const studio=p.frameLocator('iframe[data-tool="social"]');
 await studio.locator('[data-annual-save]').waitFor({state:'attached'});
 await studio.locator('#studio-shared-status').waitFor({state:'visible'});
 assert.match(await studio.locator('#studio-shared-status').textContent(),/SYNTHETIC VIEW ONLY/);
 await studio.locator('[data-annual-save]:disabled').waitFor({state:'attached'});
 await studio.locator('#sandy-ideas-form button[type="submit"]:disabled').waitFor({state:'attached'});
 await studio.locator('#sandy-handoff-form button[type="submit"]:disabled').waitFor({state:'attached'});
 assert.equal(await studio.locator('#studio-legacy-transfer').count(),0);
 assert.doesNotMatch(await studio.locator('body').textContent(),/PRIVATE LOCAL SENTINEL/);
 assert.match(await p.evaluate(()=>localStorage.getItem('sandy-constitution-draft')),/PRIVATE LOCAL SENTINEL/);
 assert.match(await p.evaluate(()=>localStorage.getItem('sandy-social-ideas-v1')),/PRIVATE LOCAL SENTINEL/);
 await select(p,'webmaster');
 const staleResult=await stale.evaluate(async()=>{const {viewFetch}=await import('/club-view-client.js');const r=await viewFetch('/api/records');return {status:r.status,body:await r.text()}});
 assert.equal(staleResult.status,409);assert.doesNotMatch(staleResult.body,/PRIVATE LIVE SENTINEL/);await stale.close();
 await go(p,'/club-admin.html?restored=1#records');await wait(p,'#records-list .club-record-card');
 assert.match(await p.locator('#records-list').textContent(),/PRIVATE LIVE SENTINEL/);
 console.log('PASS: actual stock, meetings, restricted deep link, Constitution, Social Studio and stale-tab restoration');
 await select(p,'member');assert.match(await p.locator('#member-profile').textContent(),/Illustrative demo member/);
 assert.equal(await p.locator('#member-export').isDisabled(),true);
 await p.locator('#member-exit-view').click();await p.waitForURL('**/club-admin.html');await wait(p,'#club-console');await owner.close();
 const mobile=await context(null,{width:390,height:844}),m=await makePage(mobile);
 await go(m,'/club-login.html');await m.locator('#club-showcase-panel summary').click();
 await m.locator('#club-showcase-login input[name="key"]').fill(env.SANDY_SHOWCASE_KEY);
 await Promise.all([m.waitForNavigation({waitUntil:'domcontentloaded'}),m.locator('#club-showcase-login button[type="submit"]').click()]);
 await wait(m,'#club-console');assert.match(await m.locator('#club-status').textContent(),/SYNTHETIC VIEW ONLY/);
 assert.equal(await m.locator('#club-view-role-wrap').isHidden(),true);
 for(const d of SUITE_DESKS)await desk(m,d.key);
 await m.locator('#committee-desk-switch').selectOption('stock');await wait(m,'#committee-suite .suite-record');
 assert.equal(await m.locator('#suite-desk-name').textContent(),'Shop, stock and prices');
 await m.locator('#committee-back').click();await wait(m,'#committee-directory summary');assert.equal(await m.locator('#committee-suite').isHidden(),true);
 await desk(m,'stock');await wait(m,'#private-library [data-library-id]');
 assert.equal(await m.locator('#library-upload button[type="submit"]').isDisabled(),true);
 const sampleDownload=await Promise.all([m.waitForEvent('download'),m.locator('#private-library [data-library-action="download"]').first().click()]);
 const sampleFile=await sampleDownload[0].path();assert.ok(sampleFile);
 assert.equal(readFileSync(sampleFile).toString('base64'),'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a7ZkAAAAASUVORK5CYII=');
 console.log('PASS: synthetic private library downloaded exact fictional bytes, uploads disabled');
 console.log('PASS: independent phone-sized showcase navigated all '+SUITE_DESKS.length+' working desks with fictional records');
 await go(m,'/club-admin.html?accounts=1#accounts');await wait(m,'#account-rows tr');assert.equal(await m.locator('[data-office-invite],[data-account-action]').count(),0);
 await go(m,'/member-home.html?demo=1#sports');await wait(m,'#member-panel');assert.equal(await m.locator('#member-sport-preferences button[type="submit"]').isDisabled(),true);
 await go(m,'/club-admin.html?logout=1#overview');await wait(m,'#club-console');
 await m.locator('#club-exit-view').click();await m.waitForURL('**/club-login.html');
 assert.equal((await m.evaluate(async()=>await (await fetch('/api/session')).json())).authenticated,false);
 await mobile.close();
 sameRows(snapshot(live.sql),liveBefore,'all live fixture rows unchanged');
 sameRows(snapshot(showcase.sql),demoBefore,'all showcase fixture rows unchanged');

// Independent real-account browser scenario (isolated fictional DB, not production).
 const sc=await context('secretary'),sp=await makePage(sc),tc=await context('treasurer'),tp=await makePage(tc),cc=await context('committee'),cp=await makePage(cc);
 await go(sp,'/club-admin.html#committee/notices');await wait(sp,'.ops-compose summary');
 await sp.locator('.ops-compose summary').click();
 await sp.locator('#ops-notice-form [name=kind]').selectOption('action');
 await sp.locator('#ops-notice-form [name=title]').fill('Fictional Cylinder Beach net kit quote');
 await sp.locator('#ops-notice-form [name=details]').fill('Compare two portable net kits, no purchase.');
 await sp.locator('#ops-notice-form [name=scope]').selectOption('treasurer');
 await sp.locator('#ops-notice-form [name=office]').selectOption('treasurer');
 await sp.locator('#ops-notice-form [name=dueDate]').fill('2020-01-01');
 await sp.locator('#ops-notice-form button[type=submit]').click();
 await wait(sp,'.ops-notice');
 assert.match(await sp.locator('.ops-notice').first().textContent(),/Overdue/);
 await go(cp,'/club-admin.html#committee/notices');await wait(cp,'#ops-desk-title');
 assert.doesNotMatch(await cp.locator('#committee-ops').textContent(),/Fictional Cylinder Beach net kit quote/);
 await go(tp,'/club-admin.html#committee/notices');await wait(tp,'.ops-notice');
 assert.match(await tp.locator('.ops-notice').first().textContent(),/New to you/);
 await tp.locator('[data-notice-action=seen]').click();
 await tp.waitForFunction(()=>!document.querySelector('[data-notice-action=seen]'));
 await tp.locator('.ops-notice [data-ops-open=todos]').click();await wait(tp,'.ops-task');
 assert.match(await tp.locator('.ops-task').first().textContent(),/Fictional Cylinder Beach net kit quote/);
 await tp.locator('[data-task-action=complete]').click();await wait(tp,'.ops-completed');
 await tp.waitForFunction(()=>document.querySelector('.ops-completed').textContent.includes('Fictional Cylinder Beach net kit quote'));
 await tp.locator('.ops-toolbar [data-ops-open=notices]').click();await wait(tp,'.ops-notice');
 assert.match(await tp.locator('.ops-notice').first().textContent(),/Completed/);
 tp.once('dialog',d=>d.accept());
 await tp.locator('[data-notice-action=archive]').click();
 await tp.waitForFunction(()=>!document.querySelector('.ops-notice'));
 await tp.locator('[data-ops-filter]').selectOption('archive');await wait(tp,'.ops-notice');
 assert.match(await tp.locator('.ops-notice').first().textContent(),/Archived/);
 await sc.close();await tc.close();await cc.close();
 assert.equal(live.sql.prepare("SELECT count(*) AS n FROM club_records WHERE title='Fictional Cylinder Beach net kit quote'").get().n,2);
 console.log('PASS: real fictional officer notice posting, recipient isolation, read receipt, linked task completion and archive in actual browser');

 // Formal decisions through the actual generic desk screen (Fundraising still uses it), then member release,
 // private member reply and withdrawal notice. The Events desk is now its own screen without decision controls,
 // so the release and withdrawal on the event go through the same decision API the generic screen uses.
 const evFields={};for(const f of SUITE_DESKS.find(d=>d.key==='events').fields)evFields[f.key]=f.type==='checkbox'?false:f.type==='select'?f.options[0]:f.type==='date'?'2027-01-16':f.type==='time'?(f.key==='endTime'?'18:00':'16:00'):f.type==='number'?1:f.type==='url'?'':'Fictional Cylinder Beach volleyball';
 const dc=await context('secretary'),dp=await makePage(dc),pc=await context('president'),pp=await makePage(pc);
 await go(dp,'/club-admin.html');await wait(dp,'#club-console');
 const created=await dp.evaluate(async fields=>(await (await fetch('/api/suite/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'Fictional summer volleyball evening',fields})})).json()),evFields);
 assert.ok(created.id,'event created');
 const fundFields={};for(const f of SUITE_DESKS.find(d=>d.key==='fundraising').fields)fundFields[f.key]=f.type==='checkbox'?false:f.type==='select'?f.options[0]:f.type==='date'?'2027-01-16':f.type==='number'?1:f.type==='url'?'':'Fictional raffle';
 const fund=await dp.evaluate(async fields=>(await (await fetch('/api/suite/fundraising',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'Fictional beach raffle',fields})})).json()),fundFields);
 assert.ok(fund.id,'fundraising record created');
 const apiDecide=(p,id,decision)=>p.evaluate(async([id,decision])=>{const g=await (await fetch('/api/suite/events/'+id)).json();const r=await fetch('/api/suite/events/'+id+'/decision',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:g.record.version,decision,evidence:'https://example.test/fictional-minute',reason:'Fictional browser acceptance'})});return {status:r.status,body:await r.json()}},[id,decision]);
 // The new Events desk opens as its own screen.
 await go(dp,'/club-admin.html?desk=events#committee/events');await wait(dp,'#committee-events-desk #ev-desk-title');
 assert.equal(await dp.locator('#committee-suite').isHidden(),true);
 const decide=async(p,decision)=>{
  await go(p,'/club-admin.html?desk=fundraising#committee/fundraising');await p.reload({waitUntil:'domcontentloaded'});await wait(p,'#committee-suite [data-suite-id="'+fund.id+'"]');
  const card=p.locator('[data-suite-id="'+fund.id+'"]');
  // The desk may redraw once while its records load; reopen the form until it is shown.
  for(let i=0;i<5&&!await card.locator('[data-decision-form]').isVisible();i++){await card.locator('[data-suite-action=decision]').click();await p.waitForTimeout(200)}
  await card.locator('[data-decision-form] [name=decision]').selectOption(decision);
  await card.locator('[data-decision-form] [name=evidence]').fill('https://example.test/fictional-minute');
  await card.locator('[data-decision-form] [name=reason]').fill('Fictional browser acceptance');
  await p.evaluate(()=>{document.getElementById('suite-notice').hidden=true});
  await card.locator('[data-decision-form] button[type=submit]').click();
  await p.waitForFunction(()=>!document.getElementById('suite-notice').hidden);
  return p.locator('#suite-notice').textContent();
 };
 assert.match(await decide(pp,'approved'),/Decision not recorded: Formal club approval is disabled/);
 assert.equal(live.sql.prepare('SELECT count(*) AS n FROM studio_decisions').get().n,0);
 env.SANDY_CLUB_APPROVALS='enabled';
 try{
  assert.match(await decide(pp,'approved'),/Decision recorded/);
  await wait(pp,'[data-suite-id="'+fund.id+'"] [data-decision-state=approved]');
  // Release is offered only on member-facing desks, and Fundraising is not one.
  assert.equal(await pp.locator('[data-suite-id="'+fund.id+'"] [data-decision-form] option[value=release]').count(),0);
  // Release of an approved event to members, recorded through the decision API.
  const evApproved=await apiDecide(pp,created.id,'approved');assert.equal(evApproved.status,200,JSON.stringify(evApproved.body));
  const evReleased=await apiDecide(dp,created.id,'release');assert.equal(evReleased.status,200,JSON.stringify(evReleased.body));
  // Committee officers do not get the decision control.
  const oc=await context('committee'),op=await makePage(oc);
  await go(op,'/club-admin.html?desk=fundraising#committee/fundraising');await wait(op,'#committee-suite [data-suite-id="'+fund.id+'"]');
  assert.equal(await op.locator('[data-suite-action=decision]').count(),0);await oc.close();
  // A verified fictional member replies from the member calendar.
  live.sql.prepare("INSERT INTO club_people(id,account_id,full_name,status,created_by,updated_by,created_utc,updated_utc) VALUES(?,?,'Fixture member','active',?,?,?,?)").run(randomUUID(),actors.member.id,actors.webmaster.id,actors.webmaster.id,stamp,stamp);
  const verify=await worker.fetch(new Request(origin+'/api/committee/safeguards',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:'__Host-sandy_session='+actors.webmaster.token},body:JSON.stringify({action:'verify',accountId:actors.member.id,version:0,ageBand:'adult',guardianPermission:false,ageCheckedOffline:true})}),env);
  assert.equal(verify.status,200);
  const mc=await context('member'),mp=await makePage(mc);
  await go(mp,'/member-home.html#calendar');
  // Members now pick a picture before the member area opens.
  await wait(mp,'#picture-step-picker .avatar-tile');await mp.locator('#picture-step-picker .avatar-tile').first().click();
  await mp.waitForFunction(()=>!document.body.classList.contains('needs-picture'));
  await wait(mp,'[data-rsvp-value=going]');
  assert.match(await mp.locator('#member-events').textContent(),/Fictional summer volleyball evening/);
  await mp.locator('[data-rsvp-value=going]').click();
  await mp.waitForFunction(()=>document.querySelector('[data-rsvp-value=going]')?.getAttribute('aria-pressed')==='true');
  await mp.locator('[data-rsvp-value=maybe]').click();
  await mp.waitForFunction(()=>document.querySelector('[data-rsvp-value=maybe]')?.getAttribute('aria-pressed')==='true');
  assert.equal(live.sql.prepare("SELECT json_extract(body_json,'$.fields.response') AS r FROM club_records WHERE json_extract(body_json,'$.type')='rsvp'").get().r,'maybe');
  assert.equal(await mp.locator('a[href="/api/member/calendar.ics"]').count(),1);
  // Withdrawal shows an in-app notice to the member.
  const evReturned=await apiDecide(dp,created.id,'returned');assert.equal(evReturned.status,200,JSON.stringify(evReturned.body));
  await mp.reload({waitUntil:'domcontentloaded'});await wait(mp,'#member-events .club-status');
  assert.match(await mp.locator('#member-events').textContent(),/withdrawn or cancelled since you replied/);
  await mc.close();
 }finally{env.SANDY_CLUB_APPROVALS='disabled'}
 await dc.close();await pc.close();
 console.log('PASS: formal decision in the actual Fundraising desk, refused while authority is off, event release and withdrawal by decision API, member reply and withdrawal notice in the member calendar');

 assert.deepEqual(errors,[],'no uncaught browser JavaScript errors');
 console.log('PASS: both complete database snapshots unchanged and no uncaught browser errors');
}finally{
 await browser?.close();await new Promise(resolve=>server.close(resolve));live.sql.close();showcase.sql.close();rmSync(tmp,{recursive:true,force:true});
}
