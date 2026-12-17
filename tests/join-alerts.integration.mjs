// Owner alerts for instant joins: one short email to the owner per new founding member,
// joins in the 10:00 AM daily summary, and one labelled test alert. Fictional people only;
// the mail provider is mocked, nothing is sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';
import {fixture} from './d1-fixture.mjs';
import {placeLabel,sendOwnerTestAlert} from '../worker/join-alerts.mjs';
import {dailyDigest} from '../worker/nominations.mjs';

const realFetch=globalThis.fetch;
function mockMail(t,{ok=true}={}){
 const mail=[];
 globalThis.fetch=async(url,init={})=>{
  if(String(url)==='https://api.resend.com/emails'){mail.push(JSON.parse(init.body));return new Response('{"id":"fictional"}',{status:ok?200:500})}
  throw new Error('Unexpected network call in test: '+url);
 };
 t.after(()=>{globalThis.fetch=realFetch});
 return mail;
}
const person=(n=1,extra={})=>({fullName:'Fictional Joiner '+n,preferredName:'',email:'joiner'+n+'@example.test',mobile:'0400 000 00'+n,town:'Dunwich',audienceRegion:'local',
 gender:'female',dob:'1990-05-05',username:'fictional.joiner'+n,password:'fictional-pass-'+n,termsAccepted:true,termsVersion:'sandy-participation-v1',website:'',contactConsent:false,...extra});
function setup(t){
 const f=fixture(t,{actors:[['web','webmaster']],nominations:true});
 Object.assign(f.env,{SANDY_FOUNDING_MEMBERS:'enabled',SANDY_MAIL_PROVIDER:'resend',SANDY_RESEND_API_KEY:'re_fictional_test_key',SANDY_MAIL_FROM:'alerts@sandy.test',SANDY_PUBLIC_ORIGIN:'https://sandy.test'});
 return f;
}
test('place labels come from a fixed list, so free text never reaches the owner email',()=>{
 assert.equal(placeLabel('dunwich','local'),'Dunwich (Goompi)');
 assert.equal(placeLabel('Amity Point','local'),'Amity Point (Pulan)');
 assert.equal(placeLabel('Mulumba','local'),'Point Lookout (Mulumba)');
 assert.equal(placeLabel('12 Secret Street, Cleveland','tourist'),'Elsewhere');
 assert.equal(placeLabel('','local'),'Island local');
});
test('an instant join sends the owner one alert with place and pathway, no personal details',async t=>{
 const mail=mockMail(t),f=setup(t);
 const res=await f.request(null,'/api/join','POST',person(1,{alsoPathway:'Committee nomination',recordingConsent:true}));
 assert.equal(res.status,201,await res.clone().text());
 // Two emails: the owner alert, then the new member's own welcome email.
 assert.equal(mail.length,2);assert.deepEqual(mail[0].to,['sbt4183@gmail.com']);
 assert.deepEqual(mail[1].to,['joiner1@example.test']);assert.match(mail[1].subject,/you’re in/);assert.match(mail[1].text,/fictional\.joiner1/);assert.ok(!mail[1].text.includes('fictional-pass'));
 assert.equal(mail[0].subject,'New founding member joined: Dunwich (Goompi)');
 assert.match(mail[0].text,/Also put their hand up for: Committee nomination/);
 assert.match(mail[0].text,/club-admin\.html#people/);
 for(const secret of ['Fictional Joiner','joiner1@example','0400','1990','fictional-pass'])assert.ok(!JSON.stringify(mail[0]).includes(secret),secret);
 assert.equal(f.count('club_join_alerts',"state='sent'"),1);
});
test('a failed owner alert never blocks a join',async t=>{
 const mail=mockMail(t,{ok:false}),f=setup(t);
 const res=await f.request(null,'/api/join','POST',person(2));
 assert.equal(res.status,201);assert.ok(res.headers.get('set-cookie'));
 assert.equal(mail.length,2);assert.equal(f.count('club_people',"source='online-join'"),1);
 assert.equal(f.count('club_join_alerts',"state='failed'"),1);
});
test('with no mail provider the join still works and records the alert as not configured',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 assert.equal((await f.request(null,'/api/join','POST',person(3))).status,201);
 assert.equal(f.count('club_join_alerts',"state='not_configured'"),1);
});
test('the daily summary lists online joins once per Brisbane day',async t=>{
 const mail=mockMail(t),f=setup(t);
 assert.deepEqual(await dailyDigest(f.env),{skipped:'switched_off'});
 await f.request(null,'/api/join','POST',person(4,{town:'Point Lookout'}));
 await f.request(null,'/api/join','POST',person(5,{town:'somewhere',audienceRegion:'tourist'}));
 mail.length=0;
 const r=await dailyDigest(f.env);assert.equal(r.state,'sent');
 assert.equal(mail.length,1);assert.match(mail[0].subject,/2 new founding members/);
 assert.match(mail[0].text,/Point Lookout \(Mulumba\)/);assert.match(mail[0].text,/Elsewhere/);
 assert.ok(!mail[0].text.includes('somewhere'));
 assert.deepEqual(await dailyDigest(f.env),{skipped:'already_sent'});
});
test('the labelled test alert goes to the owner once only, from the 15 minute schedule when switched on',async t=>{
 const mail=mockMail(t),f=setup(t);
 await worker.scheduled({cron:'*/15 * * * *',scheduledTime:Date.now()},f.env,{});
 assert.equal(mail.length,0);
 f.env.SANDY_OWNER_ALERT_TEST='send';
 await worker.scheduled({cron:'*/15 * * * *',scheduledTime:Date.now()},f.env,{});
 await worker.scheduled({cron:'*/15 * * * *',scheduledTime:Date.now()},f.env,{});
 assert.equal(mail.length,1);assert.match(mail[0].subject,/^TEST:/);assert.deepEqual(mail[0].to,['sbt4183@gmail.com']);
 assert.deepEqual(await sendOwnerTestAlert(f.env),{skipped:'already_sent'});
 assert.equal(f.count('club_people'),0);
});
