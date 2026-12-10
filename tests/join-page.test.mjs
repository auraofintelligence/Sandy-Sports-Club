import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(join(root,p),'utf8');
test('join.html is the instant join page: it loads the join script and Turnstile, and has no email fallback wording',()=>{
 const h=read('join.html'),js=read('member-join.js');
 assert.ok(h.includes('src="/member-join.js"')&&h.includes('challenges.cloudflare.com/turnstile'));
 for(const f of ['fullName','email','username','password','dob','gender','alsoPathway','website','termsAccepted'])assert.ok(h.includes('name="'+f+'"'),f+' field');
 assert.ok(js.includes("fetch('/api/join'"),'posts to the instant join endpoint');
 assert.ok(!/switched off|email app|mailto:/i.test(h+js),'no stale email fallback wording');
 assert.ok(!h.includes('/join.js'),'old nomination script is gone');
 assert.ok(/id="join-now"/.test(h)&&/id="nominate"/.test(h)&&/id="also"/.test(h),'anchors kept');
});
test('every card on join.html is still one whole card link',()=>{
 const h=read('join.html');
 for(const c of h.match(/<article class="card card-link">.*?<\/article>/gs)||[])assert.equal((c.match(/<h3><a href="#[a-z-]+">/g)||[]).length,1);
});
