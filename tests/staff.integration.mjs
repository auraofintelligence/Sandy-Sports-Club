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
 assert.match(body,/^payroll_id,name,employment,award,level,date,day_type,area,position,start,finish,unpaid_break_mins,hours,base_hourly_rate,already_exported/);
 assert.match(body,/EMP-002,Fictional alibar,Casual,Registered and Licensed Clubs Award \[MA000058\],Level 2,/);
 assert.match(body,/,16:00,22:30,30,6\.00,31\.20,no/);
 assert.doesNotMatch(body,/volunteer/i);
 assert.equal((await f.request(ali,'/api/member/work/payroll.csv?from='+plus(-7)+'&to='+plus(7))).status,403);
 await f.call(kim,'/api/member/work','POST',{action:'mark-exported',from:plus(-7),to:plus(7)});
 await f.call(kim,'/api/member/work','POST',{action:'correct',id:sheet.id,started:'16:00',finished:'22:00',breakMins:30,reason:'x'},409);
 d=await f.call('treasurer','/api/committee/staff');
 assert.equal(d.timesheets.find(x=>x.id===sheet.id).corrections,1);
 assert.equal(d.staff.find(s=>s.name.includes('alibar')).rate,'31.20','pay rates show on the committee desk');
 assert.equal((await f.call(ali,'/api/member/work')).staff.rate,undefined,'pay rates never go to the staff tab');
 assert.equal(d.setup.length,13);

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
