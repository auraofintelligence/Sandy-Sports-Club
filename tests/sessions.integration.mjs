import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './d1-fixture.mjs';
import {getOutlook,SHIFTS} from '../worker/beach-conditions.mjs';
async function join(f,username){
 const res=await f.request(null,'/api/join','POST',{fullName:'Fictional '+username,email:username+'@example.test',town:'Dunwich',audienceRegion:'local',
  username,password:'sandy77',adult:true,contactConsent:true,termsAccepted:true,termsVersion:'sandy-participation-v1',gender:'female',dob:'1990-06-15'});
 assert.equal(res.status,201);return (res.headers.get('set-cookie')||'').match(/__Host-sandy_session=([a-f0-9]{64})/)[1];
}
const today=new Date(Date.now()+36e6).toISOString().slice(0,10);
test('Sandy Sports Sessions: shifts, volunteers apart from players, change and call off, and the public switch',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const ana=await join(f,'anaya');
 assert.deepEqual((await f.call(null,'/api/sessions')).sessions,[]);
 const posted=await f.call('web','/api/committee/sessions','POST',{action:'post',date:today,shifts:['morning','afternoon'],location:'Cylinder Beach',body:'Two courts.'},201);
 assert.equal(posted.made.length,2);
 const pub=await f.call(null,'/api/sessions');
 assert.deepEqual(pub.sessions.map(s=>s.shift),['morning','afternoon']);assert.equal(pub.public,false);
 assert.equal(pub.sessions[1].time,SHIFTS.afternoon.time);
 // Sessions are tagged records: an ordinary announcement with a similar title is not a session.
 await f.call('web','/api/committee/announcements','POST',{action:'create',title:'Sandy Sports Session lookalike',eventDate:today,audience:'all'},201);
 assert.equal((await f.call(null,'/api/sessions')).sessions.length,2);
 const afternoon=pub.sessions[1].id;
 // A volunteer helps; that's separate from players.
 await f.call(ana,'/api/member/sessions','POST',{action:'help',sessionId:afternoon,roles:['The stall and bracelets','Not a real role']});
 await f.call(ana,'/api/member/sessions','POST',{action:'free',date:today,shifts:['midday','nonsense']});
 let mine=await f.call(ana,'/api/member/sessions');
 assert.deepEqual(mine.sessions.find(s=>s.id===afternoon).myHelp.roles,['The stall and bracelets']);assert.deepEqual(mine.free[today],['midday']);
 const offer=await f.call(ana,'/api/member/sessions','POST',{action:'offer',date:today,shift:'midday',location:'Home Beach',roles:['Running the session']},201);
 await f.call(ana,'/api/committee/sessions',undefined,undefined,403);
 let crew=await f.call('web','/api/committee/sessions');
 const s=crew.sessions.find(x=>x.id===afternoon);
 assert.equal(s.helpers[0].roles[0],'The stall and bracelets');assert.equal(s.players.going,0);
 assert.equal(crew.free[today].midday.length,1);assert.equal(crew.offers[0].id,offer.id);
 // Using an offer marks it posted.
 await f.call('web','/api/committee/sessions','POST',{action:'post',date:today,shifts:['midday'],location:'Home Beach',offerId:offer.id},201);
 assert.equal((await f.call('web','/api/committee/sessions')).offers.length,0);
 // Change tells the volunteer; call off takes it off the public list.
 const changed=await f.call('web','/api/committee/sessions','POST',{action:'change',id:afternoon,time:'4pm to sunset',location:'Home Beach'});
 assert.equal(changed.told,1);
 assert.equal((await f.call(null,'/api/sessions')).sessions.find(x=>x.id===afternoon).location,'Home Beach');
 const off=await f.call('web','/api/committee/sessions','POST',{action:'calloff',id:afternoon});assert.equal(off.told,1);
 assert.ok(!(await f.call(null,'/api/sessions')).sessions.some(x=>x.id===afternoon));
 // Presets and the public switch.
 await f.call('web','/api/committee/sessions','POST',{action:'preset',label:'Cylinder · Afternoon',shift:'afternoon',location:'Cylinder Beach'},201);
 assert.equal((await f.call('web','/api/committee/sessions')).presets.length,1);
 assert.equal((await f.request(null,'/sessions.html')).status,404);
 await f.call('web','/api/committee/sessions','POST',{action:'public',on:true});
 assert.equal((await f.call(null,'/api/sessions')).public,true);
 await f.call(null,'/api/member/sessions',undefined,undefined,401);
});
test('Beach outlook summarises shifts and attaches the official tide reference',async()=>{
 const base=Math.floor(Date.now()/36e5)*3600,t=[...Array(96)].map((_,i)=>base+i*3600);
 const fetchImpl=async u=>({ok:true,json:async()=>u.includes('marine')?{hourly:{time:t,wave_height:t.map(()=>1.1),swell_wave_height:t.map(()=>.7)}}:
  {hourly:{time:t,temperature_2m:t.map(()=>27),precipitation_probability:t.map(()=>10),weather_code:t.map(()=>1),wind_speed_10m:t.map(()=>12),wind_gusts_10m:t.map(()=>20),wind_direction_10m:t.map(()=>350),uv_index:t.map(()=>9),is_day:t.map(()=>1)},daily:{time:[],sunrise:[],sunset:[]}}});
 const o=await getOutlook('point-lookout',{fetchImpl,cache:null,days:2});
 assert.equal(o.days.length,2);assert.equal(o.days[1].shifts.morning.temp,27);
 assert.ok(o.days[1].shifts.morning.dir>340||o.days[1].shifts.morning.dir<10,'wind direction averages as a vector');
 assert.ok(o.days[1].tides.length>=2,'official tide events for the day');
});

test('Session builder sees members’ usual availability, and the Webmaster sets a members-only WhatsApp group link',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const kai=await join(f,'kai');
 await f.call(kai,'/api/member/profile','POST',{version:0,bio:'',sports:[],skillLevel:'',availability:['Weekend morning'],filmMember:false,crewSkills:[],helping:['Setting up courts'],directoryVisible:false,showTown:false,shareContact:false});
 let c=await f.call('web','/api/committee/sessions');
 assert.deepEqual(c.usual,[{name:'Fictional kai',availability:['Weekend morning'],helping:['Setting up courts']}]);
 assert.equal(c.whatsapp,'');
 await f.call('web','/api/committee/sessions','POST',{action:'whatsapp',url:'https://example.com/not-whatsapp'},400);
 await f.call(kai,'/api/committee/sessions','POST',{action:'whatsapp',url:'https://chat.whatsapp.com/AbCdEf123456'},403);
 const set=await f.call('web','/api/committee/sessions','POST',{action:'whatsapp',url:'https://chat.whatsapp.com/AbCdEf123456'});
 assert.equal(set.whatsapp,'https://chat.whatsapp.com/AbCdEf123456');
 assert.equal((await f.call(kai,'/api/member/sessions')).whatsapp,'https://chat.whatsapp.com/AbCdEf123456');
 assert.ok(!('whatsapp' in (await f.call(null,'/api/sessions'))),'not on the public sessions feed');
 const {welcomeText}=await import('../worker/welcome.mjs');
 assert.match(welcomeText({name:'Kai',username:'kai',whatsapp:set.whatsapp}).text,/Join the members’ WhatsApp group: https:\/\/chat\.whatsapp\.com\/AbCdEf123456/);
 assert.ok(!/WhatsApp/.test(welcomeText({name:'Kai',username:'kai'}).text));
 assert.equal((await f.call('web','/api/committee/sessions','POST',{action:'whatsapp',url:''})).whatsapp,'');
});
