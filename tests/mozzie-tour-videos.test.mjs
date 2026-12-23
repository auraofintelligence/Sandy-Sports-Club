// Mozzie's welcome tour follows the "Intro To Straddie Sandy Sports Club" YouTube playlist, and the playlist
// is linked from the tour, the welcome email and the site footer.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const tour=read('member-welcome.js');
test('tour steps run in order, with the blue tick last, and each step links its playlist video',()=>{
 const keys=[...tour.matchAll(/\{key:'([a-z]+)'/g)].map(m=>m[1]);
 assert.deepEqual(keys,['picture','sports','directory','kids','film','helping','tick']);
 for(const id of ['8aKXDgd_kF0','FoUPr3nXeik','ynUsdASiZ4g','g-Xq5jX_DJo','t3JUTF7hHvM','6aw_zFPXgpg','B892xDz-1C4','PQyT2Slqrf8'])assert.ok(tour.includes("video('"+id+"'"),id);
 assert.match(tour,/Bring photo ID to a Sandy Sports Session/);
 assert.match(tour,/8 volunteer hours earns you a free club wristband/);assert.match(tour,/href="\/session-volunteer.html">Tap the days I’m free/);
 assert.match(tour,/sandy-family-changed/);assert.match(read('member-family.js'),/new CustomEvent\('sandy-family-changed'/);
 assert.ok(!tour.includes(String.fromCharCode(0x2014)),'no em dashes');
});
test('the playlist is linked from the tour, the welcome email and the footer',async()=>{
 const url='https://www.youtube.com/playlist?list=PLV1H_odX2O1U';
 assert.ok(tour.includes("'https://www.youtube.com/playlist?list='+PLAYLIST"));
 assert.ok(read('site.js').includes(url));
 const {welcomeText}=await import('../worker/welcome.mjs');
 assert.ok(welcomeText({name:'Kim',username:'kim1'}).text.includes(url));
 assert.match(read('member-home.html'),/watch\?v=8aKXDgd_kF0&amp;list=PLV1H_odX2O1U/);
});
test('the Session builder lists who is free over the next 2 weeks, before anything is posted',()=>{
 const js=read('session-builder.js'),html=read('session-builder.html');
 assert.match(html,/Who’s free, the next 2 weeks/);assert.match(html,/<div id="free-ahead"><\/div>/);
 assert.match(js,/function renderFree\(\)/);assert.match(js,/\[\.\.\.Array\(14\)\]/);assert.match(js,/class="free-list"/);assert.match(js,/renderOutlook\(\);renderFree\(\);/);
});
test('one contact setting, no duplicate sports picker, no empty renewal card, and the weather line',()=>{
 const html=read('member-home.html'),js=read('member-home.js');
 assert.ok(!html.includes('name="contactPreference"'),'privacy form no longer has its own contact choice');
 assert.match(html,/set in one place: the tick under <a href="#profile" data-goto-details>/);
 assert.ok(!html.includes('member-sport-preferences')&&!js.includes("$('member-sport-preferences')"),'old sports picker removed');
 assert.match(js,/sports:workspace\.preferences\?\.fields\?\.sports\|\|\[\]/,'old saved sports kept');
 assert.match(js,/\.\.\.\(profile\?\.renewal_on\?\[\['Renewal',profile\.renewal_on\]\]:\[\]\)/);
 assert.match(read('sessions.html'),/Rain or storms\?<\/strong> If the weather turns, the session is called off/);
 assert.match(read('session-volunteer.html'),/href="#member-offer">Offer to run a session<\/a>/);
 assert.match(read('member-welcome.js'),/panel\.insertBefore\(box,panel\.firstChild\)/);
});
