// Real browser, real Worker routes, fictional in-memory D1 only. Never connects to Cloudflare.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {chromium} from 'playwright';
import jsQR from 'jsqr';
import {PNG} from 'pngjs';
import {fixture} from './d1-fixture.mjs';
import {publicPath} from '../worker/public-assets.mjs';
const root=new URL('../',import.meta.url).pathname,artifacts=process.env.SANDY_CARD_ARTIFACTS||join(tmpdir(),'sandy-card-acceptance');
await mkdir(artifacts,{recursive:true});
const cleanup=[],f=fixture({after:fn=>cleanup.push(fn)});f.env.SANDY_FOUNDING_MEMBERS='enabled';
for(const [who,name] of [['member','Alex Example'],['member2','Robin Example']]){
 f.active(who);f.sql.prepare("UPDATE club_people SET full_name=?,preferred_name=?,membership_class='founding',joined_on='2026-12-01' WHERE account_id=?").run(name,name,f.actors[who].id);
 await f.verifyAdult(who);const v=await f.call(who,'/api/member/safeguards');await f.call(who,'/api/member/safeguards','POST',{action:'accept',version:v.version,termsVersion:v.termsVersion});
}
const child=(await f.call('member','/api/member/family','POST',{action:'add',fullName:'Fictional Junior Private Name',preferredName:'Junior Example',dob:'2018-06-15',relationship:'parent',gender:'male',avatarId:'angler-14',photoPermission:false,guardianDeclaration:true},201)).children[0];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path.startsWith('/api/')){
   const chunks=[];for await(const chunk of req)chunks.push(chunk);const raw=Buffer.concat(chunks).toString();
   const actor=req.headers['x-fictional-actor']||null,response=await f.request(actor,req.url,req.method,raw?JSON.parse(raw):undefined,'https://sandy.test',req.headers['x-sandy-view']?{'X-Sandy-View':req.headers['x-sandy-view']}:{});
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
  }
  const asset=publicPath(path);if(!asset){res.writeHead(404);res.end();return}
  const bytes=await readFile(join(root,asset)),ext=asset.slice(asset.lastIndexOf('.'));res.writeHead(200,{'Content-Type':mime[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
 }catch(e){res.writeHead(500,{'Content-Type':'text/plain'});res.end('Fictional fixture error');console.error(e)}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
async function pageFor(who,viewport={width:1280,height:1000}){
 const context=await browser.newContext({viewport,acceptDownloads:true,...(who?{extraHTTPHeaders:{'x-fictional-actor':who}}:{})});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));return page;
}
const waitText=(page,selector,text)=>page.waitForFunction(({selector,text})=>document.querySelector(selector)?.textContent.includes(text),{selector,text});
async function noOverflow(page){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,'page fits '+await page.evaluate(()=>innerWidth)+'px')}
try{
 const member=await pageFor('member');await member.goto(origin+'/member-card.html');await member.locator('#card-member-area').waitFor({state:'visible'});
 assert.equal(await member.locator('.sandy-card-art').count(),0,'no fake card before issue');
 await member.locator('#card-issue-form input').check();await member.getByRole('button',{name:'Create my card',exact:true}).click();await member.locator('.sandy-card-art').waitFor();
 const first=(await f.call('member','/api/member/cards')).people[0].card;
 const download=member.waitForEvent('download');await member.locator('#card-download').click();const image=await download;const filename=join(artifacts,'sandy-card.png');await image.saveAs(filename);
 const png=PNG.sync.read(await readFile(filename)),decoded=jsQR(new Uint8ClampedArray(png.data),png.width,png.height,{inversionAttempts:'dontInvert'});
 assert.equal(decoded?.data,first.url,'independent decoder reads downloaded full card PNG');
 const form=member.locator('#card-preferences-form');await form.locator('[name=recognitionEnabled]').check();await form.locator('[name=hoursEnabled]').check();await form.locator('[name=leaderboardVisible]').check();await form.locator('[name=displayName]').fill('Sandy Alex');await form.getByRole('button',{name:'Save these choices'}).click();await waitText(member,'#cards-status','choices were saved');
 await member.locator('#c-hour-details summary').click();const h=member.locator('#c-hour-form');await h.locator('[name=activity]').fill('Fictional beach stall setup');await h.locator('[name=reflection]').fill('Welcomed the crew and made room for the equipment.');await h.locator('[name=startedAt]').fill('2026-01-05T10:00');await h.locator('[name=endedAt]').fill('2026-01-05T11:30');await h.locator('[name=voluntaryHumanTime]').check();await h.getByRole('button',{name:'Save for confirmation'}).click();await waitText(member,'#my-c-hours','proposed');
 assert.equal((await f.call('member','/api/member/cards')).people[0].totals.confirmedMinutes,0);
 const helper=await pageFor('web');await helper.goto(origin+'/member-card.html#'+first.code);await waitText(helper,'#lookup-result','Alex Example');
 const review=helper.locator('[data-confirm-hour]');await review.locator('[name=reviewNote]').fill('Hosted this fictional stall and saw the work.');await review.locator('[name=confirmedInContext]').check();await review.getByRole('button',{name:'Confirm 90 minutes'}).click();await waitText(helper,'#helper-c-hours','confirmed');
 const recognition=helper.locator('#recognition-form');await recognition.locator('[name=points]').fill('20');await recognition.locator('[name=reason]').fill('Agreed fictional event points for setting up the stall.');await recognition.getByRole('button',{name:'Record these points'}).click();await waitText(helper,'#recognition-board','Sandy Alex');
 await member.reload();await waitText(member,'#card-totals','1.5');await noOverflow(member);
 // A narrow ordinary member helper, using the same browser controls, receives no committee access.
 await helper.locator('#helper-access-form [name=username]').fill('member2');await helper.locator('#helper-access-form button').click();await waitText(helper,'#helper-access-list','member2');
 const eventHelper=await pageFor('member2');await eventHelper.goto(origin+'/member-card.html#'+first.code);await waitText(eventHelper,'#lookup-result','Alex Example');assert.equal(await eventHelper.locator('#card-helper-admin').isVisible(),false);assert.equal(await eventHelper.locator('#card-reports').isVisible(),false);
 // Guardian chooses separately for the child, without granting photo permission or changing the adult choices.
 await member.locator('#card-person').selectOption(child.id);await waitText(member,'#card-guardian-note','linked guardian');await member.locator('#card-issue-form input').check();await member.getByRole('button',{name:'Create their card'}).click();await member.locator('.sandy-card-art').waitFor();
 const cp=member.locator('#card-preferences-form');await cp.locator('[name=recognitionEnabled]').check();await cp.locator('[name=hoursEnabled]').check();await cp.locator('[name=leaderboardVisible]').check();await cp.locator('[name=displayName]').fill('Sandy Junior');await cp.getByRole('button',{name:'Save these choices'}).click();await waitText(member,'#cards-status','this child were saved');
 assert.equal((await f.call('member','/api/member/family')).children[0].photoPermission,false);
 const own=(await f.call('member','/api/member/cards')).people;assert.equal(own[0].preferences.displayName,'Sandy Alex');
 await member.locator('#card-person').selectOption(own[0].id);await waitText(member,'#card-number',first.code);
 await member.setViewportSize({width:390,height:844});await noOverflow(member);await member.locator('#card-preview').screenshot({path:join(artifacts,'phone-card.png')});await member.screenshot({path:join(artifacts,'phone-page.png'),fullPage:true});
 await member.setViewportSize({width:1280,height:1000});await member.locator('#c-hour-details').evaluate(el=>el.open=false);await member.screenshot({path:join(artifacts,'desktop-page.png'),fullPage:true});
 await member.locator('#card-preview').screenshot({path:join(artifacts,'card-preview.png')});
 await member.locator('#card-print').click();await member.emulateMedia({media:'print'});assert.equal(await member.locator('.card-print-only').isVisible(),true);assert.ok(Math.abs(await member.locator('.card-print-only svg.sandy-card-art').evaluate(el=>el.getBoundingClientRect().width)-85.6*96/25.4)<1,'wallet-sized printed width');await member.pdf({path:join(artifacts,'card-print.pdf'),format:'A4',printBackground:true});await member.emulateMedia({media:'screen'});
 // Replacement QR is different, preserves balances, and old QR shows no former owner to helpers.
 member.on('dialog',d=>d.accept());await member.locator('#card-lost-tools summary').click();await member.locator('#card-replace').click();await waitText(member,'#cards-status','New card issued');
 const renewed=(await f.call('member','/api/member/cards')).people[0];assert.notEqual(renewed.card.code,first.code);assert.equal(renewed.totals.confirmedMinutes,90);assert.equal(renewed.totals.recognitionPoints,20);
 await eventHelper.reload();await waitText(eventHelper,'#lookup-status','revoked');assert.equal(await eventHelper.locator('#lookup-result').textContent(),'');assert.equal(await eventHelper.locator('#helper-recognition').isVisible(),false);
 const visitor=await pageFor(null,{width:390,height:844});await visitor.goto(origin+'/member-card.html#'+renewed.card.code);await visitor.locator('#cards-sign-in').waitFor({state:'visible'});assert.equal(await visitor.locator('#card-member-area').isVisible(),false);assert.equal(await visitor.locator('#event-helper').isVisible(),false);
 const link=await visitor.locator('#card-login').getAttribute('href');assert.equal(new URL(link,origin).searchParams.get('next'),'/member-card.html#'+renewed.card.code);
 const text=await visitor.locator('body').textContent();assert.ok(text.includes('Sandy Alex'));assert.ok(!text.includes('Alex Example'));assert.ok(!text.includes('Fictional Junior Private Name'));assert.ok(!text.includes('Welcomed the crew'));await noOverflow(visitor);
 assert.deepEqual(errors,[]);await writeFile(join(artifacts,'result.json'),JSON.stringify({result:'passed',qrDecoded:true,viewports:[1280,390],checks:['card issuance','independent QR decode of downloaded PNG','guardian choices','C-hour proposal and confirmation','recognition points','temporary helper','public alias privacy','replacement','print PDF','no horizontal overflow'],productionTouched:false},null,2));
 console.log('Sandy cards browser acceptance passed. Artifacts: '+artifacts);
}finally{
 await browser.close();await new Promise(resolve=>server.close(resolve));for(const fn of cleanup)fn();
}
