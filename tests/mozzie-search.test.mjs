import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window={SANDY_SITE_MAP:{groups:[['Explore',[['constitution.html','Draft constitution'],['how-it-works.html','How the club works']]]]}};
globalThis.document={querySelector:()=>null,getElementById:()=>null};
const {search}=await import('../mozzie-search.js');
const top=q=>search(q,1)[0];
test('Ask Mozzie finds the right process step and who can do it',()=>{
 let h=top('who approves a news story');assert.equal(h.title,'Island news story');assert.match(h.text,/Publish, or decline.*Members and publishing.*Webmaster/);
 h=top('how do I borrow a camera');assert.equal(h.title,'Kit loan');assert.match(h.text,/Ask for dates/);
 h=top('change who can do what');assert.equal(h.title,'Officer access');assert.match(h.text,/resolution, then Schedule 1/);
 h=top('blue tick');assert.match(h.text,/ID sighted in person/);
 h=top('go live');assert.match(h.text,/Go live\. Members and publishing/);
 assert.ok(search('who can see kids details').some(x=>x.kind==='Who can'&&x.title==='Safeguarding'));
 assert.equal(top('constitution').href,'/constitution.html');
 assert.deepEqual(search('the and of'),[]);
});
test('Ask Mozzie answers staff and pay questions',()=>{
 assert.equal(top('who does the roster').title,'Roster');
 assert.equal(top('tax file number').title,'Taking someone on');assert.match(top('tax file number').text,/payroll software, never on this site/);
 assert.equal(top('how do I get paid').title,'Hours to pay day');
 assert.equal(top('who sets pay rates').title,'Staff and rosters');
 assert.equal(top('duty manager').title,'Duty manager’s day');
});
test('Ask Mozzie answers venue hire questions',()=>{
 assert.equal(top('hire the club').title,'Venue hire and functions');
 assert.match(top('who confirms a booking').text,/Confirm \(blocked if it clashes\)/);
 assert.equal(top('hire staff').title,'Taking someone on');
});
