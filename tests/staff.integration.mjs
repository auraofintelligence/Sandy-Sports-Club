import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './d1-fixture.mjs';
import {rosterChecks,hoursOf} from '../worker/staff.mjs';
async function join(f,username){
 const res=await f.request(null,'/api/join','POST',{fullName:'Fictional '+username,email:username+'@example.test',town:'Dunwich',audienceRegion:'local',
  username,password:'sandy77',adult:true,contactConsent:true,termsAccepted:true,termsVersion:'sandy-participation-v1',gender:'female',dob:'1990-06-15'});
 assert.equal(res.status,201);return (res.headers.get('set-cookie')||'').match(/__Host-sandy_session=([a-f0-9]{64})/)[1];
}
const today=new Date(Date.now()+36e6).toISOString().slice(0,10);
const plus=n=>new Date(Date.parse(today+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);

test('hours and roster checks speak plainly',()=>{
 assert.equal(hoursOf('17:00','23:30',30),6);assert.equal(hoursOf('22:00','02:00',0),4,'past midnight');
 const p=(id,creds,extra={})=>({id,firstName:id,state:'active',canDuty:false,creds:creds.map(k=>({kind:k,label:k,current:true,soon:false})),...extra});
 const s=(id,area,staffId,extra={})=>({id,day:today,starts:'16:00',ends:'22:00',area,staffId,duty:false,state:'published',...extra});
 const checks=rosterChecks([s('a','bar','Ann'),s('b','kitchen','Bo'),s('c','coaching','Cy'),s('d','bar',null)],[p('Ann',[]),p('Bo',[]),p('Cy',[])]);
 const text=checks.map(c=>c.text).join(' | ');
 for(const want of [/No duty manager/,/Ann is on the bar without a current RSA/,/Cy is coaching without a current blue card/,/Open shift: Bar/,/no approved manager/,/no food safety supervisor/,/No first aider/])assert.match(text,want);
 const ok=rosterChecks([s('a','bar','Ann',{duty:true})],[p('Ann',['rsa','rmlv','first_aid'],{canDuty:true})]);
 assert.deepEqual(ok,[],'a fully covered day has nothing to fix');
});

test('committee hires, the manager rosters, staff enter hours, approved hours export for payroll',async t=>{
 const f=fixture(t,{});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const kim=await join(f,'kimmanager'),ali=await join(f,'alibar'),vol=await join(f,'volunteer'),nobody=await join(f,'justamember');
 // Only the people offices (Webmaster, President, Vice President, Treasurer) open the desk.
 for(const who of ['sec','asst','other'])assert.equal(await f.statusOf(who,'/api/committee/staff'),403,who);await f.call('web','/api/committee/staff');
 await f.call('vp','/api/committee/staff');
 assert.deepEqual(await f.call(nobody,'/api/member/work'),{staff:null},'members who are not staff see nothing');
 for(const m of ['kimmanager','alibar','volunteer'])await f.call('pres','/api/committee/staff','POST',{action:'staff-add',member:m});
 await f.call('pres','/api/committee/staff','POST',{action:'staff-add',member:'nobody-here'},404);
 let d=await f.call('treasurer','/api/committee/staff');
 const id=name=>d.staff.find(s=>s.name.includes(name)).id;
 await f.call('treasurer','/api/committee/staff','POST',{action:'staff-save',id:id('kimmanager'),position:'Club manager',areas:['manage','bar'],kind:'full_time',award:'clubs',level:'Club manager',rate:'38.50',payrollId:'123456789',manager:true},400);
 await f.call('treasurer','/api/committee/staff','POST',{action:'staff-save',id:id('kimmanager'),position:'Club manager',areas:['manage','bar'],kind:'full_time',award:'clubs',level:'Club manager',rate:'38.50',payrollId:'EMP-001',manager:true});
 await f.call('treasurer','/api/committee/staff','POST',{action:'staff-save',id:id('alibar'),position:'Bar attendant',areas:['bar'],kind:'casual',award:'clubs',level:'Level 2',rate:'31.20',payrollId:'EMP-002'});
 await f.call('treasurer','/api/committee/staff','POST',{action:'staff-save',id:id('volunteer'),position:'Sausage sizzle',areas:['bar','events'],kind:'volunteer',award:'na',rate:''});
 // Credentials: kind and expiry only. Numbers are refused.
 await f.call('pres','/api/committee/staff','POST',{action:'cred-save',staffId:id('alibar'),kind:'rsa',expiresOn:'',note:'RSA 1234 5678 9012'},400);
 await f.call('pres','/api/committee/staff','POST',{action:'cred-save',staffId:id('alibar'),kind:'rsa',expiresOn:'',note:'Sighted the certificate'});
 await f.call('pres','/api/committee/staff','POST',{action:'cred-save',staffId:id('kimmanager'),kind:'rmlv',expiresOn:plus(400)});
 await f.call('pres','/api/committee/staff','POST',{action:'cred-save',staffId:id('kimmanager'),kind:'first_aid',expiresOn:plus(20)});

 // The club manager builds the roster in My work.
 const me=await f.call(kim,'/api/member/work');assert.equal(me.lead,true);assert.equal(me.clubManager,true);
 const save=b=>f.call(kim,'/api/member/work','POST',{action:'shift-save',...b});
 await save({day:today,starts:'15:00',ends:'23:00',area:'manage',staffId:id('kimmanager'),duty:true});
 await save({day:today,starts:'16:00',ends:'22:00',area:'bar',staffId:id('alibar')});
 await save({day:today,starts:'16:00',ends:'22:00',area:'bar',staffId:id('volunteer')});
 await save({day:plus(1),starts:'16:00',ends:'22:00',area:'bar'});
 let w=await f.call(kim,'/api/member/work');
 assert.ok(w.checks.some(c=>/Fictional volunteer|volunteer/i.test(c.text)||/without a current RSA/.test(c.text)),'volunteer on the bar without an RSA is flagged');
 assert.ok(w.checks.some(c=>/first aid runs out/i.test(c.text)),'first aid running out is flagged');
 assert.ok(w.checks.some(c=>/No duty manager/.test(c.text)&&c.day===plus(1)));
 // Ali can't see draft shifts or change the roster.
 assert.equal((await f.call(ali,'/api/member/work')).myShifts.length,0,'drafts stay hidden');
 await f.call(ali,'/api/member/work','POST',{action:'shift-save',day:today,starts:'10:00',ends:'12:00',area:'bar'},403);
 await f.call(kim,'/api/member/work','POST',{action:'publish',from:today,to:plus(13)});
 let a=await f.call(ali,'/api/member/work');
 assert.equal(a.myShifts.length,1);assert.equal(a.onDuty.who,'Fictional');
 assert.equal(a.open.length,1,'the open bar shift tomorrow is offered to bar staff');
 await f.call(ali,'/api/member/work','POST',{action:'hand-up',shiftId:a.open[0].id});
 w=await f.call(kim,'/api/member/work');
 const openShift=w.roster.find(s=>s.day===plus(1));assert.deepEqual(openShift.hands,[id('alibar')]);
 await f.call(kim,'/api/member/work','POST',{action:'assign',shiftId:openShift.id,staffId:id('alibar')});

 // Ali enters today's hours; the manager queries, Ali fixes, the manager approves.
 const shift=a.myShifts[0];
 await f.call(ali,'/api/member/work','POST',{action:'hours',shiftId:openShift.id,started:'16:00',finished:'22:00'},409);
 await f.call(ali,'/api/member/work','POST',{action:'hours',shiftId:shift.id,started:'16:05',finished:'22:40',breakMins:30});
 w=await f.call(kim,'/api/member/work');const sheet=w.approvals[0];assert.equal(sheet.hours,6.08);
 await f.call(kim,'/api/member/work','POST',{action:'query',id:sheet.id,note:'Did you stay till 22:40?'});
 await f.call(ali,'/api/member/work','POST',{action:'hours',shiftId:shift.id,started:'16:05',finished:'22:30',breakMins:30});
 await f.call(kim,'/api/member/work','POST',{action:'approve',id:sheet.id});
 await f.call(ali,'/api/member/work','POST',{action:'hours',shiftId:shift.id,started:'16:00',finished:'23:00'},409);
 await f.call(kim,'/api/member/work','POST',{action:'correct',id:sheet.id,started:'16:00',finished:'22:30',breakMins:30,reason:'Rostered start, signed in early'});

 // Payroll export: employees only, with the base rate and day type. No tax or bank details anywhere.
 const csv=await f.request(kim,'/api/member/work/payroll.csv?from='+plus(-7)+'&to='+plus(7));
 assert.equal(csv.status,200);const body=await csv.text();
 assert.match(body,/^employer,payroll_id,name,employment,award,level,date,day_type,area,position,start,finish,unpaid_break_mins,hours,base_hourly_rate,already_exported/);
 assert.match(body,/Sandy Sports Club,EMP-002,Fictional alibar,Casual,Registered and Licensed Clubs Award \[MA000058\],Level 2,/);
 assert.match(body,/,16:00,22:30,30,6\.00,31\.20,no/);
 assert.doesNotMatch(body,/volunteer/i);
 assert.equal((await f.request(ali,'/api/member/work/payroll.csv?from='+plus(-7)+'&to='+plus(7))).status,403);
 await f.call(kim,'/api/member/work','POST',{action:'mark-exported',from:plus(-7),to:plus(7)});
 await f.call(kim,'/api/member/work','POST',{action:'correct',id:sheet.id,started:'16:00',finished:'22:00',breakMins:30,reason:'x'},409);
 d=await f.call('treasurer','/api/committee/staff');
 assert.equal(d.timesheets.find(x=>x.id===sheet.id).corrections,1);
 assert.equal(d.staff.find(s=>s.name.includes('alibar')).rate,'31.20','pay rates show on the committee desk');
 assert.equal((await f.call(ali,'/api/member/work')).staff.rate,undefined,'pay rates never go to the staff tab');
 assert.equal(d.setup.length,14);

 // Duty log: only today's duty manager, and closing needs the close-up checks.
 await f.call(ali,'/api/member/work','POST',{action:'duty',notes:'x'},403);
 w=await f.call(kim,'/api/member/work');assert.ok(w.duty);
 await f.call(kim,'/api/member/work','POST',{action:'duty',checks:{site:true,cash:true},notes:'Quiet night',close:true},400);
 await f.call(kim,'/api/member/work','POST',{action:'duty',checks:{site:true,cashup:true,barlock:true,kitchenclean:true,handover:true},incidents:'Refused service to one guest, left calmly.',handover:'Keg on tap 2 is nearly out.',close:true});
 await f.call(kim,'/api/member/work','POST',{action:'duty',notes:'late'},409);
 assert.match((await f.call('pres','/api/committee/staff')).duty[0].handover,/Keg/);

 // Ending someone frees their future shifts but keeps the record.
 await f.call('pres','/api/committee/staff','POST',{action:'staff-end',id:id('alibar')});
 assert.deepEqual(await f.call(ali,'/api/member/work'),{staff:null});
 d=await f.call('pres','/api/committee/staff');
 assert.equal(d.roster.find(s=>s.day===plus(1)).staffId,null);assert.ok(d.timesheets.some(x=>x.id===sheet.id));
});

test('venue hire: spaces, enquiries, clashes, confirming and rostering a function',async t=>{
 const f=fixture(t,{});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const eve=await join(f,'eveevents'),bob=await join(f,'bobbar');
 for(const m of ['eveevents','bobbar'])await f.call('pres','/api/committee/staff','POST',{action:'staff-add',member:m});
 let d=await f.call('pres','/api/committee/staff');const sid=n=>d.staff.find(s=>s.name.includes(n)).id;
 await f.call('pres','/api/committee/staff','POST',{action:'staff-save',id:sid('eveevents'),position:'Events and entertainment manager',areas:['events','bar'],kind:'part_time',award:'clubs',rate:'34',events:true});
 await f.call('pres','/api/committee/staff','POST',{action:'staff-save',id:sid('bobbar'),position:'Bar attendant',areas:['bar'],kind:'casual',award:'clubs',rate:'31'});
 // Spaces
 const room=b=>f.call(eve,'/api/member/work','POST',{action:'space-save',...b});
 await room({name:'Conference room',kind:'room',seated:40,standing:60,hourly:'60',day:'400',features:'Screen, video calls, whiteboard'});
 await room({name:'Function deck',kind:'function',seated:120,standing:200,hourly:'150',day:'1200',features:'Bar, deck over the courts'});
 await f.call(bob,'/api/member/work','POST',{action:'space-save',name:'Nope',kind:'room'},403);
 // Public enquiry is closed until switched on, then open.
 const pub=await f.call(null,'/api/venue');assert.equal(pub.open,false);assert.equal(pub.spaces.length,2);
 const enquiry={day:plus(20),starts:'18:00',ends:'23:00',kind:'function',title:'Sam’s 40th',guests:90,contactName:'Sam Fictional',contactEmail:'sam@example.test',bar:'tab',catering:'buffet',entertainment:'dj',spaceIds:[pub.spaces.find(s=>s.name==='Function deck').id],privacy:true};
 assert.equal((await f.request(null,'/api/venue','POST',enquiry)).status,503);
 f.env.SANDY_VENUE_ENQUIRIES='enabled';
 assert.equal((await f.request(null,'/api/venue','POST',{...enquiry,privacy:false})).status,400);
 const res=await f.request(null,'/api/venue','POST',enquiry);assert.equal(res.status,202);
 const {ref}=await res.json();assert.match(ref,/^SS-[A-Z0-9]{6}$/);
 // The events manager sees it, with contact details; ordinary staff see bookings only on the day, without them.
 let w=await f.call(eve,'/api/member/work');const bk=w.bookings.find(b=>b.ref===ref);
 assert.equal(bk.state,'enquiry');assert.equal(bk.contactEmail,'sam@example.test');assert.equal(bk.suggestedQuote,'750.00','5 hours at the hourly rate');
 assert.equal((await f.call(bob,'/api/member/work')).bookings,undefined);
 // A second booking in the same space and time clashes once either is confirmed.
 const deck=pub.spaces.find(s=>s.name==='Function deck').id;
 await f.call(eve,'/api/member/work','POST',{action:'booking-save',day:plus(20),starts:'20:00',ends:'22:00',kind:'community',title:'Quiz night',contactName:'Lee',spaceIds:[deck]});
 await f.call(eve,'/api/member/work','POST',{action:'booking-state',id:bk.id,state:'confirmed'});
 w=await f.call(eve,'/api/member/work');const quiz=w.bookings.find(b=>b.title==='Quiz night');
 assert.ok(quiz.checks.some(c=>c.level==='stop'&&/Clashes with/.test(c.text)));
 await f.call(eve,'/api/member/work','POST',{action:'booking-state',id:quiz.id,state:'confirmed'},409);
 await f.call(eve,'/api/member/work','POST',{action:'booking-save',...enquiry,id:bk.id,guests:250,contactName:'Sam Fictional',quote:'1200',deposit:'300'});
 w=await f.call(eve,'/api/member/work');
 const sam=w.bookings.find(b=>b.id===bk.id);
 for(const want of [/more than the 200/,/Bar needed/,/Catering needed/,/function supervisor/,/Deposit of \$300\.00 not marked as paid/])assert.ok(sam.checks.some(c=>want.test(c.text)),String(want));
 // One click puts the function shifts on the roster as drafts, linked to the booking.
 await f.call(eve,'/api/member/work','POST',{action:'booking-staff',id:bk.id});
 await f.call(eve,'/api/member/work','POST',{action:'booking-staff',id:bk.id},409);
 const shifts=(await f.call('pres','/api/committee/staff?from='+plus(20))).roster.filter(s=>s.bookingId===bk.id);
 assert.deepEqual(shifts.map(s=>s.area).sort(),['bar','bar','events','front','kitchen','kitchen']);
 assert.equal(shifts[0].starts,'17:30','starts with setup time');assert.equal(shifts[0].ends,'23:30','ends after pack-down');
 // Cancelling the booking takes its unworked shifts off the roster.
 await f.call(eve,'/api/member/work','POST',{action:'booking-state',id:bk.id,state:'cancelled',note:'Changed venue'});
 assert.equal((await f.call('pres','/api/committee/staff?from='+plus(20))).roster.filter(s=>s.bookingId===bk.id).length,0);
});

test('the club employs unless the committee outsources to Ready SET Co-op; then its staff get a separate hours file and pre-vetted cards',async t=>{
 const f=fixture(t,{});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const kim=await join(f,'kimclub'),sam=await join(f,'samsetco');
 for(const m of ['kimclub','samsetco'])await f.call('pres','/api/committee/staff','POST',{action:'staff-add',member:m});
 let d=await f.call('pres','/api/committee/staff');const sid=n=>d.staff.find(s=>s.name.includes(n)).id;
 assert.deepEqual(d.provider,{name:'',decided:false,decidedAt:null},'the club employs by default');
 assert.ok(d.setup.some(s=>s.key==='labourhire'),'labour hire licence check is on the set-up list');
 assert.ok(d.setup.find(s=>s.key==='super').provider&&!d.setup.find(s=>s.key==='liquor').provider,'Ready SET Co-op can cover employer items, not the venue licences');
 await f.call('pres','/api/committee/staff','POST',{action:'staff-save',id:sid('kimclub'),position:'Club manager',areas:['manage','bar'],kind:'full_time',award:'clubs',rate:'38',payrollId:'EMP-1',manager:true});
 const placed={action:'staff-save',id:sid('samsetco'),employer:'provider',position:'Bar attendant',areas:['bar'],kind:'casual',award:'clubs',rate:'31',payrollId:'RS-77'};
 await f.call('pres','/api/committee/staff','POST',placed,409);
 await f.call('pres','/api/committee/staff','POST',{action:'provider',name:'Ready SET Co-op',decided:true});
 await f.call('pres','/api/committee/staff','POST',placed);
 await f.call('pres','/api/committee/staff','POST',{action:'provider',name:'Ready SET Co-op',decided:false},409);
 await f.call('pres','/api/committee/staff','POST',{action:'cred-save',staffId:sid('samsetco'),kind:'rsa',vetted:'provider'});
 d=await f.call('pres','/api/committee/staff');const s=d.staff.find(x=>x.id===sid('samsetco'));
 assert.equal(s.employer,'provider');assert.equal(s.creds[0].vettedLabel,'Pre-vetted by Ready SET Co-op');assert.equal(d.provider.decided,true);
 for(const id of [sid('kimclub'),sid('samsetco')])await f.call(kim,'/api/member/work','POST',{action:'shift-save',day:today,starts:'16:00',ends:'20:00',area:'bar',staffId:id,duty:id===sid('kimclub')});
 await f.call(kim,'/api/member/work','POST',{action:'publish',from:today,to:today});
 for(const who of [kim,sam]){const w=await f.call(who,'/api/member/work');await f.call(who,'/api/member/work','POST',{action:'hours',shiftId:w.myShifts[0].id,started:'16:00',finished:'20:00'})}
 for(const x of (await f.call(kim,'/api/member/work')).approvals)await f.call(kim,'/api/member/work','POST',{action:'approve',id:x.id});
 const file=async e=>(await (await f.request(kim,'/api/member/work/payroll.csv?from='+today+'&to='+today+'&employer='+e)).text());
 const rs=await file('provider'),club=await file('club');
 assert.match(rs,/^employer,payroll_id/);assert.match(rs,/Ready SET Co-op,RS-77,/);assert.doesNotMatch(rs,/EMP-1/);
 assert.match(club,/Sandy Sports Club,EMP-1,/);assert.doesNotMatch(club,/RS-77/);
 assert.match((await f.request(kim,'/api/member/work/payroll.csv?from='+today+'&to='+today+'&employer=provider')).headers.get('content-disposition'),/provider-hours/);
});
