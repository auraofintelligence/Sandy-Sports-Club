// Sports interest survey: availability gate, anonymous responses, and the nominations spam
// protection (Turnstile, honeypot, rate limits, quarantine), officer-only tallies and CSV.
// Fictional answers only; Turnstile is mocked. No email is ever sent by the survey.
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import worker from '../worker/index.mjs';
import {fixture} from './d1-fixture.mjs';
import {SURVEY_LIMITS,SPORTS} from '../worker/survey.mjs';

const realFetch=globalThis.fetch;
function mockNetwork(t){
 const calls=[];
 globalThis.fetch=async(url,init={})=>{
  const u=String(url);calls.push(u);
  if(u.startsWith('https://challenges.cloudflare.com/')){const token=new URLSearchParams(init.body).get('response');return new Response(JSON.stringify({success:token==='pass-fictional'}))}
  throw new Error('Unexpected network call in test: '+u);
 };
 t.after(()=>{globalThis.fetch=realFetch});
 return calls;
}
const switchOn=env=>Object.assign(env,{SANDY_SURVEY_ENABLED:'enabled',SANDY_TURNSTILE_SECRET:'fictional-secret',SANDY_TURNSTILE_SITE_KEY:'fictional-site-key'});
const answer=(extra={})=>({submissionId:randomUUID(),choices:[{sport:'Mixed beach volleyball',goal:'compete'},{sport:'Flag football',goal:'casual'},{sport:'Beach cricket',goal:'training'}],
 ageGroup:'30 to 49',town:'Amity',frequency:'Weekly or more',website:'',turnstileToken:'pass-fictional',...extra});
const ip=n=>({'cf-connecting-ip':'198.51.100.'+n,'user-agent':'FictionalBrowser/2.0'});
const opts={nominations:true,survey:true};
const withContacts={nominations:true,survey:'contacts'};

test('the Worker refuses submissions when the survey is turned off and the live setting is enabled',async t=>{
 const f=fixture(t,opts);mockNetwork(t);
 const cfg=await f.call(null,'/api/survey');
 assert.equal(cfg.open,false);assert.equal(cfg.siteKey,null);assert.deepEqual(cfg.sports,SPORTS);
 assert.equal((await f.request(null,'/api/survey','POST',answer(),'https://sandy.test',ip(1))).status,503);
 assert.equal(f.count('club_survey_responses'),0);assert.equal(f.count('club_spam_quarantine'),0);
 assert.equal((await f.call(null,'/api/public-config')).publicSurveyReady,false);
 const w=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(w.vars.SANDY_SURVEY_ENABLED,'enabled');
 const page=readFileSync(new URL('../sports.html',import.meta.url),'utf8');
 assert.match(page,/id="survey"/);assert.match(page,/Checking survey availability/);
 const js=readFileSync(new URL('../survey.js',import.meta.url),'utf8');
 assert.match(js,/\/api\/survey/);
});

test('an anonymous response stores ranked sports with goals and optional details only',async t=>{
 const f=fixture(t,opts),calls=mockNetwork(t);switchOn(f.env);
 const cfg=await f.call(null,'/api/survey');assert.equal(cfg.open,true);assert.equal(cfg.siteKey,'fictional-site-key');
 const body=answer();
 const res=await f.request(null,'/api/survey','POST',body,'https://sandy.test',ip(1));
 assert.equal(res.status,202);assert.match((await res.json()).notice,/Thanks, your answers are in/);
 assert.equal(f.count('club_survey_responses',"town='Amity' AND age_group='30 to 49' AND frequency='Weekly or more'"),1);
 assert.deepEqual(f.sql.prepare('SELECT sport,goal,rank FROM club_survey_choices ORDER BY rank').all().map(r=>[r.sport,r.goal,r.rank]),
  [['Mixed beach volleyball','compete',1],['Flag football','casual',2],['Beach cricket','training',3]]);
 const row=f.sql.prepare('SELECT * FROM club_survey_responses').get();
 assert.match(row.ip_hash,/^[a-f0-9]{24}$/);assert.ok(!JSON.stringify(row).includes('198.51.100'));
 assert.deepEqual(Object.keys(row).sort(),['age_group','created_utc','frequency','id','ip_hash','other_fitness','other_sports','town'],'no name or email columns');
 // Retrying the same submission adds nothing.
 assert.equal((await f.request(null,'/api/survey','POST',body,'https://sandy.test',ip(1))).status,202);
 assert.equal(f.count('club_survey_responses'),1);
 // Optional details may be left out.
 assert.equal((await f.request(null,'/api/survey','POST',answer({ageGroup:'',town:'',frequency:''}),'https://sandy.test',ip(2))).status,202);
 // Invalid answers are explained, not stored.
 for(const bad of [{choices:[]},{choices:[{sport:'Darts',goal:'casual'}]},{choices:[{sport:'Flag football',goal:'casual'},{sport:'Flag football',goal:'compete'}]},{choices:[{sport:'Flag football',goal:'win'}]},{town:'Brisbane'}])
  assert.equal((await f.request(null,'/api/survey','POST',answer(bad),'https://sandy.test',ip(3))).status,400,JSON.stringify(bad));
 assert.equal(f.count('club_survey_responses'),2);
 assert.ok(calls.every(u=>u.startsWith('https://challenges.cloudflare.com/')),'only Turnstile is contacted; no mail');
});

test('spam is quarantined with its reason, the same as nominations',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 assert.equal((await f.request(null,'/api/survey','POST',answer({website:'http://spam.example'}),'https://sandy.test',ip(1))).status,202);
 assert.equal((await f.request(null,'/api/survey','POST',answer({turnstileToken:'bot'}),'https://sandy.test',ip(2))).status,403);
 assert.equal((await f.request(null,'/api/survey','POST',answer(),'https://evil.example',ip(3))).status,403);
 const bad=await worker.fetch(new Request('https://sandy.test/api/survey',{method:'POST',headers:{Origin:'https://sandy.test','Content-Type':'application/json',...ip(4)},body:'{not json'}),f.env);
 assert.equal(bad.status,400);
 const caught=f.sql.prepare('SELECT reason,detail FROM club_spam_quarantine').all();
 assert.deepEqual(caught.map(r=>r.reason).sort(),['cross_origin','honeypot','malformed','turnstile_failed']);
 for(const r of caught)assert.match(r.detail,/^Sports survey: /);
 assert.equal(f.count('club_survey_responses'),0);
});

test('hourly rate limit per source quarantines the extra responses',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 for(let i=0;i<=SURVEY_LIMITS.perSourcePerHour;i++)assert.equal((await f.request(null,'/api/survey','POST',answer(),'https://sandy.test',ip(9))).status,202);
 assert.equal(f.count('club_survey_responses'),SURVEY_LIMITS.perSourcePerHour);
 assert.equal(f.count('club_spam_quarantine',"reason='rate_limited'"),1);
});

test('Webmaster and Secretary see tallies by sport and goal and can export CSV; nobody else can',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 await f.request(null,'/api/survey','POST',answer(),'https://sandy.test',ip(1));
 await f.request(null,'/api/survey','POST',answer({choices:[{sport:'Flag football',goal:'compete'},{sport:'Mixed beach volleyball',goal:'compete'}],town:'Visitor'}),'https://sandy.test',ip(2));
 assert.equal(await f.statusOf('asst','/api/committee/survey'),200,'the Assistant Secretary holds the Secretary’s access');
 for(const who of ['pres','vp','treasurer','other','member','demo']){
  assert.equal(await f.statusOf(who,'/api/committee/survey'),403,who);assert.equal(await f.statusOf(who,'/api/committee/survey.csv'),403,who);
 }
 assert.equal(await f.statusOf(null,'/api/committee/survey'),401);
 const t1=await f.call('sec','/api/committee/survey');
 assert.equal(t1.total,2);
 const vb=t1.bySport.find(s=>s.sport==='Mixed beach volleyball'),flag=t1.bySport.find(s=>s.sport==='Flag football');
 assert.deepEqual(vb.goals,{casual:0,training:0,compete:2});assert.equal(vb.firstChoice,1);assert.equal(vb.averageRank,1.5);
 assert.deepEqual(flag.goals,{casual:1,training:0,compete:1});
 assert.equal(t1.bySport.length,20);
 assert.deepEqual(t1.towns.map(x=>x.value).sort(),['Amity','Visitor']);
 const res=await f.request('web','/api/committee/survey.csv');
 assert.equal(res.status,200);assert.match(res.headers.get('content-type'),/text\/csv/);assert.match(res.headers.get('content-disposition'),/attachment/);
 const lines=(await res.text()).trim().split('\r\n');
 assert.equal(lines[0],'response_id,received_utc,age_group,town,how_often,rank,sport,goal,other_sports,other_fitness');
 assert.equal(lines.length,1+5);
 assert.ok(lines.some(l=>l.endsWith(',1,Mixed beach volleyball,Compete in regional competitions,,')));
});

test('people can name other sports they would love on the sand, with or without ranking them',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 const post=(b,n)=>f.request(null,'/api/survey','POST',answer(b),'https://sandy.test',ip(n));
 assert.equal((await post({choices:[],otherSports:'Roundnet,  touch footy'},1)).status,202,'other sports alone is a valid answer');
 assert.equal((await post({choices:[{sport:'Your sport on sand',goal:'casual'}],otherSports:'roundnet,  touch footy'},2)).status,202);
 assert.equal((await post({choices:[{sport:'Your sport on sand',goal:'casual'}],otherSports:''},3)).status,400,'ranking your own sport needs its name');
 assert.equal((await post({choices:[],otherSports:'visit https://spam.example'},3)).status,400,'no links');
 assert.equal((await post({choices:[],otherSports:'me@example.com'},3)).status,400,'no contact details');
 const t1=await f.call('sec','/api/committee/survey');
 assert.deepEqual(t1.otherSports,[{value:'Roundnet, touch footy',count:2}],'grouped regardless of case and spacing');
 assert.equal((await post({choices:[],otherFitness:'Sunrise yoga'},4)).status,202,'a fitness activity alone is a valid answer');
 assert.deepEqual((await f.call('sec','/api/committee/survey')).otherFitness,[{value:'Sunrise yoga',count:1}]);
 assert.match(readFileSync(new URL('../sports.html',import.meta.url),'utf8'),/Which other non-sport fitness activities would you like to see included\?<input name="otherFitness"/);
 const csv=await (await f.request('web','/api/committee/survey.csv')).text();
 assert.match(csv,/,,,Roundnet, touch footy|,,,"Roundnet, touch footy"/);
 const page=readFileSync(new URL('../sports.html',import.meta.url),'utf8');
 assert.match(page,/Which other sports would you love to play on a sand arena\?<input name="otherSports"/);
});

test('before migration 0004 the officer view shows empty tallies instead of an error',async t=>{
 const f=fixture(t,{nominations:true});mockNetwork(t);
 const t1=await f.call('web','/api/committee/survey');
 assert.equal(t1.total,0);assert.equal(t1.migrationNeeded,true);
 assert.equal((await f.request('sec','/api/committee/survey.csv')).status,200);
});

test('beach tennis and pickleball have separate choices and earlier answers keep their original meaning',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 const cfg=await f.call(null,'/api/survey');
 const racquetChoices=cfg.sports.filter(s=>/tennis|pickleball/i.test(s));
 assert.deepEqual(racquetChoices,['Beach tennis','Pickleball']);
 const post=(choices,n)=>f.request(null,'/api/survey','POST',answer({choices}),'https://sandy.test',ip(n));
 assert.equal((await post([{sport:'Beach tennis',goal:'training'},{sport:'Pickleball',goal:'casual'}],1)).status,202);
 assert.equal((await post([{sport:'Tennis and pickleball crossover',goal:'compete'}],2)).status,202);
 const totals=await f.call('web','/api/committee/survey');
 assert.deepEqual(Object.fromEntries(totals.bySport.filter(s=>/tennis|pickleball/i.test(s.sport)).map(s=>[s.sport,s.goals])),{
  'Beach tennis':{casual:0,training:1,compete:0},
  'Pickleball':{casual:1,training:0,compete:0},
  'Tennis and pickleball crossover (earlier survey option)':{casual:0,training:0,compete:1}
 });
});

test('every current survey choice can be ranked in a single response',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 const choices=SPORTS.map(sport=>({sport,goal:'casual'}));
 const res=await f.request(null,'/api/survey','POST',answer({choices,otherSports:'Roundnet'}),'https://sandy.test',ip(1));
 assert.equal(res.status,202,await res.text());
 const rows=f.sql.prepare('SELECT sport,rank FROM club_survey_choices ORDER BY rank,rowid').all();
 assert.deepEqual(rows.map(r=>r.sport),SPORTS);
 assert.equal(rows.at(-1).rank,Math.min(SPORTS.length,20));
});

// Optional contact details: name, phone and email are never required, need the consent tick when any is given,
// are stored in a side table with the consent time, and are readable only by the Webmaster and Secretary.
const CONSENT="Sandy Sports can keep these details and get in touch about the club. This doesn't sign me up to the club or to any mailing list.";
const post=(f,b,n)=>f.request(null,'/api/survey','POST',answer(b),'https://sandy.test',ip(n));

test('contact details are optional: a response with none stores no contact row',async t=>{
 const f=fixture(t,withContacts),calls=mockNetwork(t);switchOn(f.env);
 assert.equal((await post(f,{},1)).status,202);
 assert.equal((await post(f,{name:'',phone:'  ',email:'',contactConsent:false},2)).status,202);
 assert.equal((await post(f,{contactConsent:true},3)).status,202,'ticking the box with nothing to keep is harmless');
 assert.equal(f.count('club_survey_responses'),3);assert.equal(f.count('club_survey_contacts'),0);
 assert.ok(calls.every(u=>u.startsWith('https://challenges.cloudflare.com/')),'no email or other network call');
});

test('any contact detail needs the consent tick, enforced by the server',async t=>{
 const f=fixture(t,withContacts);mockNetwork(t);switchOn(f.env);
 let n=0;
 for(const c of [{name:'Pat Fictional'},{phone:'0412 345 678'},{email:'pat@example.test'},{name:'Pat',phone:'0412 345 678',email:'pat@example.test'},{name:'Pat',contactConsent:'true'},{name:'Pat',contactConsent:1},{name:'Pat',contactConsent:false}]){
  const res=await post(f,c,++n);
  assert.equal(res.status,400,JSON.stringify(c));assert.match((await res.json()).error,/Tick the box/);
 }
 assert.equal(f.count('club_survey_responses'),0);assert.equal(f.count('club_survey_contacts'),0);
 assert.equal((await post(f,{name:'Pat Fictional',contactConsent:true},++n)).status,202);
 assert.equal(f.count('club_survey_contacts'),1);
});

test('email and phone are checked when given; phone is lenient about formatting',async t=>{
 const f=fixture(t,withContacts);mockNetwork(t);switchOn(f.env);
 let n=0;
 const bad=async c=>{const res=await post(f,{contactConsent:true,...c},++n);assert.equal(res.status,400,JSON.stringify(c));return (await res.json()).error};
 for(const email of ['nope','a@b','a@@b.com','a b@example.test','a@example.','pat@exa mple.test','<x>@example.test','a@b..com','x'.repeat(250)+'@example.test'])assert.match(await bad({email}),/email/i,email);
 for(const phone of ['abc','12345','0412 345 67x','+1','041234567890123','+',"07 3409 1234 ext 5"])assert.match(await bad({phone}),/phone/i,phone);
 assert.equal(f.count('club_survey_responses'),0,'nothing is stored for a rejected response');
 const good=['0412 345 678','0412345678','(07) 3409 1234','07-3409-1234','+61 412 345 678','+61412345678','61412345678','3409 1234','1300 123 456','+44 20 7946 0958'];
 for(const phone of good)assert.equal((await post(f,{phone,contactConsent:true},++n)).status,202,phone);
 assert.equal((await post(f,{email:'Pat.Fictional+club@Example.TEST',contactConsent:true},++n)).status,202);
 assert.ok(f.sql.prepare('SELECT 1 FROM club_survey_contacts WHERE email=?').get('pat.fictional+club@example.test'),'email is stored lowercase');
 assert.equal(f.count('club_survey_contacts'),good.length+1);
});

test('contact details are stored with the response, the consent flag and the time, and only once per submission',async t=>{
 const f=fixture(t,withContacts);mockNetwork(t);switchOn(f.env);
 const body=answer({name:'  Pat   Fictional ',phone:'0412 345 678',email:'pat@example.test',contactConsent:true});
 const before=Date.now();
 assert.equal((await f.request(null,'/api/survey','POST',body,'https://sandy.test',ip(1))).status,202);
 assert.equal((await f.request(null,'/api/survey','POST',body,'https://sandy.test',ip(1))).status,202,'a retry adds nothing');
 const resp=f.sql.prepare('SELECT * FROM club_survey_responses').get(),c=f.sql.prepare('SELECT * FROM club_survey_contacts').get();
 assert.equal(f.count('club_survey_contacts'),1);
 assert.equal(c.response_id,resp.id);assert.equal(c.name,'Pat Fictional');assert.equal(c.phone,'0412 345 678');assert.equal(c.email,'pat@example.test');assert.equal(c.consent,1);
 assert.ok(Date.parse(c.consent_utc)>=before-1000&&Date.parse(c.consent_utc)<=Date.now()+1000);
 assert.ok(!JSON.stringify(resp).includes('Pat'),'the responses table itself holds no contact details');
});

test('spam protection still works and never copies contact details into the quarantine',async t=>{
 const f=fixture(t,withContacts);mockNetwork(t);switchOn(f.env);
 const who={name:'Spam Person',phone:'0412 345 678',email:'spam@example.test',contactConsent:true};
 assert.equal((await post(f,{...who,website:'http://spam.example'},1)).status,202);
 assert.equal((await post(f,{...who,turnstileToken:'bot'},2)).status,403);
 assert.equal((await f.request(null,'/api/survey','POST',answer(who),'https://evil.example',ip(3))).status,403);
 for(let i=0;i<SURVEY_LIMITS.perSourcePerHour;i++)await post(f,{},9);
 assert.equal((await post(f,who,9)).status,202);
 assert.equal(f.count('club_survey_contacts'),0,'nothing caught is kept as a contact');
 const q=JSON.stringify(f.sql.prepare('SELECT * FROM club_spam_quarantine').all());
 assert.ok(q.includes('honeypot')&&q.includes('turnstile_failed')&&q.includes('rate_limited'));
 for(const secret of ['Spam Person','spam@example.test','0412 345 678'])assert.ok(!q.includes(secret),'quarantine must not hold '+secret);
});

test('only the Webmaster and Secretary (and Assistant Secretary) can read contact details',async t=>{
 const f=fixture(t,withContacts);mockNetwork(t);switchOn(f.env);
 await post(f,{name:'Pat Fictional',phone:'0412 345 678',email:'pat@example.test',contactConsent:true},1);
 await post(f,{},2);
 for(const who of ['web','sec','asst']){
  const res=await f.call(who,'/api/committee/survey/contacts');
  assert.equal(res.contacts.length,1,who);
  assert.deepEqual([res.contacts[0].name,res.contacts[0].phone,res.contacts[0].email],['Pat Fictional','0412 345 678','pat@example.test']);
  assert.ok(res.contacts[0].consentUtc);assert.match(res.contacts[0].sports,/Mixed beach volleyball/);
 }
 for(const who of ['pres','vp','treasurer','other','member','demo'])assert.equal(await f.statusOf(who,'/api/committee/survey/contacts'),403,who);
 assert.equal(await f.statusOf(null,'/api/committee/survey/contacts'),401);
 assert.equal((await f.request('sec','/api/committee/survey/contacts','POST',{})).status,404,'read only');
 // The tallies and the existing CSV carry no contact details.
 const tallies=JSON.stringify(await f.call('sec','/api/committee/survey')),csv=await (await f.request('sec','/api/committee/survey.csv')).text();
 for(const secret of ['Pat Fictional','pat@example.test','0412 345 678']){assert.ok(!tallies.includes(secret));assert.ok(!csv.includes(secret))}
 assert.equal(f.count('club_survey_responses'),2);
});

test('before migration 0013 a submission with contact details still works and officers see an empty list',async t=>{
 const f=fixture(t,opts);mockNetwork(t);switchOn(f.env);
 assert.deepEqual(await f.call('sec','/api/committee/survey/contacts'),{contacts:[]});
 assert.equal((await post(f,{email:'pat@example.test',contactConsent:true},1)).status,202);
 assert.equal((await f.call('sec','/api/committee/survey/contacts')).contacts[0].email,'pat@example.test');
});

test('the survey form, script, admin screen and migration carry the optional contact feature',async t=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const interest=read('interest.html');
 assert.ok(interest.includes(CONSENT),'wording matches interest.html');
 const pages=['sports.html'];
 const page=read('sports.html');
 for(const p of pages){assert.ok(page.includes(CONSENT));assert.match(page,/name="name"[^>]*><\/label>/);assert.match(page,/name="phone" type="tel"/);assert.match(page,/name="email" type="email"/)}
 assert.doesNotMatch(page,/name="(name|phone|email)"[^>]*required/,'none of the contact fields is required');
 assert.doesNotMatch(page,/name="contactConsent"[^>]*required/,'consent is enforced by the script and server, only when contact is given');
 assert.match(page,/name="website" tabindex="-1"/,'honeypot kept');
 assert.match(page,/id="survey-status" role="status">Name, phone and email are optional\.</);
 const js=read('survey.js'),admin=read('club-survey-ui.js'),adminHtml=read('club-admin.html');
 assert.match(js,/contactConsent:consent/);assert.match(js,/turnstileToken:token/);assert.match(js,/Name, phone and email are optional\./);
 assert.match(admin,/\/api\/committee\/survey\/contacts/);assert.match(admin,/mayReadSurveyContacts/);
 assert.match(adminHtml,/id="survey-contacts" hidden/);
 const mig=read('backend/migrations/0013_survey_contacts.sql');
 assert.match(mig,/CREATE TABLE IF NOT EXISTS club_survey_contacts/);
 assert.doesNotMatch(mig.replace(/^--.*$/gm,'').replace(/ON DELETE CASCADE/g,''),/\b(ALTER|DROP|DELETE|UPDATE|INSERT)\b/i,'additive only');
 // The old claim is gone everywhere it appeared.
 const {readdirSync}=await import('node:fs');
 for(const file of readdirSync(new URL('../',import.meta.url)).filter(x=>/\.(html|js|py)$/.test(x))){
  const text=read(file);
  assert.doesNotMatch(text,/We do not ask for your name, email or contact details/,file);
  assert.doesNotMatch(text,/No names or emails\./,file);
 }
});
