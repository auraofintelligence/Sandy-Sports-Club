import {DESIGN_SETS,GEAR_IDEAS,BULK_BUDGETS} from '../design-vote-sets.js';
import {fail,json,payload,dbFor,requireRole,epoch,now} from './shared.mjs';
import {sourceHash} from './nominations.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const cell=v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';
async function limit(req,env,db){
 const t=epoch(),expiry=(Math.floor(t/3600)+1)*3600;
 const source=await sourceHash(req,env,'design-votes/'+Math.floor(t/3600));
 const keys=[['design-votes/global/'+Math.floor(t/3600),2000]];
 if(source)keys.push(['design-votes/source/'+source,90]);
 const results=await db.batch([
  db.prepare('DELETE FROM club_login_attempts WHERE key IN (SELECT key FROM club_login_attempts WHERE expires_epoch<=? LIMIT 200)').bind(t),
  ...keys.map(([key])=>db.prepare('INSERT INTO club_login_attempts(key,count,expires_epoch) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=MIN(count+1,1000000) RETURNING count').bind(key,expiry))
 ]);
 if(results.slice(1).some((r,i)=>(r.results?.[0]?.count??Infinity)>keys[i][1]))fail(429,'A few too many votes just now. Please try again later.','rate_limited');
}
const surveySchema=`CREATE TABLE IF NOT EXISTS club_store_surveys(
 kind TEXT NOT NULL CHECK(kind IN ('gear','bulk')),
 response_key TEXT NOT NULL,
 answer_json TEXT NOT NULL CHECK(json_valid(answer_json)),
 updated_utc TEXT NOT NULL,
 PRIMARY KEY(kind,response_key))`;
const validLogos=new Set(DESIGN_SETS.flatMap(s=>Array.from({length:6},(_,i)=>s.first+i)));
function surveyAnswer(body){
 if(body.kind==='bulk'){
  if(typeof body.budget!=='string'||!Object.hasOwn(BULK_BUDGETS,body.budget))fail(400,'Choose a budget range.','invalid_budget');
  return {budget:body.budget};
 }
 const {items,logos=[]}=body;
 if(!Array.isArray(items)||!items.length||items.length>Object.keys(GEAR_IDEAS).length||
    items.some(i=>typeof i?.sku!=='string'||!Object.hasOwn(GEAR_IDEAS,i.sku)||!Number.isInteger(i.qty)||i.qty<1||i.qty>10)||
    new Set(items.map(i=>i.sku)).size!==items.length)fail(400,'Choose gear and a quantity from 1 to 10 for each item.','invalid_gear');
 if(!Array.isArray(logos)||logos.length>validLogos.size||logos.some(n=>!validLogos.has(n))||new Set(logos).size!==logos.length)
  fail(400,'Check your optional logo choices.','invalid_logos');
 return {items:items.map(({sku,qty})=>({sku,qty})),logos};
}
async function recordSurvey(req,env,db,actor,body){
 const answer=surveyAnswer(body);
 await limit(req,env,db);
 // Separate keys prevent matching budget responses to gear or individual logo votes.
 const id=actor?'account/'+actor.id:'visitor/'+body.visitorId;
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('store-survey/v1/'+body.kind+'/'+id));
 const key=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
 await db.prepare(surveySchema).run();
 await db.prepare(`INSERT INTO club_store_surveys(kind,response_key,answer_json,updated_utc) VALUES(?,?,?,?)
  ON CONFLICT(kind,response_key) DO UPDATE SET answer_json=excluded.answer_json,updated_utc=excluded.updated_utc`)
  .bind(body.kind,key,JSON.stringify(answer),now()).run();
 return json({ok:true,notice:body.kind==='gear'?'Thanks! Your gear choices are saved. No order was placed.':'Thanks! Your answer is saved. No payment or commitment has been made.'});
}
async function surveyTotals(db){
 await db.prepare(surveySchema).run();
 const gear=Object.entries(GEAR_IDEAS).map(([sku,name])=>({sku,name,responses:0,units:0,logos:{}}));
 const budgets=Object.entries(BULK_BUDGETS).map(([key,label])=>({key,label,responses:0}));
 let gearResponses=0;
 const {results=[]}=await db.prepare('SELECT kind,answer_json FROM club_store_surveys').all();
 for(const row of results){
  const answer=JSON.parse(row.answer_json);
  if(row.kind==='bulk'){
   const range=budgets.find(b=>b.key===answer.budget);
   if(range)range.responses++;
   continue;
  }
  gearResponses++;
  for(const {sku,qty} of answer.items){
   const product=gear.find(g=>g.sku===sku);
   if(!product)continue;
   product.responses++;
   product.units+=qty;
   for(const n of answer.logos)product.logos[n]=(product.logos[n]||0)+1;
  }
 }
 return {gearResponses,gear,budgets};
}
export async function designVotesEndpoint(req,env,path,actor){
 const db=dbFor(env);
 if(path==='/api/design-votes'){
  if(req.method==='GET')return json({sets:DESIGN_SETS,accountLinked:Boolean(actor),readOnly:Boolean(env.SANDY_SYNTHETIC_VIEW)});
  if(req.method!=='POST')fail(405,'That method is not supported.','method_not_allowed');
  const b=await payload(req,3000),set=DESIGN_SETS.find(s=>s.id===b.setId&&s.version===b.version);
  if(env.SANDY_SYNTHETIC_VIEW)fail(403,'This preview is view only.','read_only');
  if(typeof b.visitorId!=='string'||!uuid.test(b.visitorId))fail(400,'Please refresh the designs and try again.','invalid_vote');
  if(b.website)fail(400,'Please refresh and try again.','invalid_vote');
  if(b.kind==='gear'||b.kind==='bulk')return recordSurvey(req,env,db,actor,b);
  if(!set||b.kind!==undefined)fail(400,'Please refresh the designs and try again.','invalid_vote');
  if(!Array.isArray(b.choices)||b.choices.length>6||b.choices.some(n=>!Number.isInteger(n)||n<set.first||n>set.first+5)||new Set(b.choices).size!==b.choices.length||typeof b.none!=='boolean'||(b.none?b.choices.length!==0:b.choices.length===0))fail(400,'Tick a favourite, or choose None of these.','invalid_vote');
  await limit(req,env,db);
  // Hash the browser token before storage. Identity always comes from the verified session.
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sandy-design-votes/v1/'+b.visitorId));
  const token=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
  const voter=actor?'account/'+actor.id:'visitor/'+token;
  const choices=JSON.stringify([...b.choices].sort((a,b)=>a-b)),at=now();
  await db.prepare('INSERT INTO club_design_votes(voter_key,set_id,artwork_version,account_id,choices_json,none_selected,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(voter_key,set_id,artwork_version) DO UPDATE SET choices_json=excluded.choices_json,none_selected=excluded.none_selected,updated_utc=excluded.updated_utc').bind(voter,set.id,set.version,actor?.id||null,choices,b.none?1:0,at,at).run();
  return json({ok:true,notice:'Cheers, votes saved!',accountLinked:Boolean(actor)});
 }
 requireRole(actor,['webmaster']);
 if(req.method!=='GET')fail(405,'That method is not supported.','method_not_allowed');
 if(path==='/api/committee/design-votes.csv'){
  const rows=(await db.prepare('SELECT v.set_id,v.artwork_version,v.choices_json,v.none_selected,v.created_utc,v.updated_utc,v.account_id,a.username,a.display_name FROM club_design_votes v LEFT JOIN club_accounts a ON a.id=v.account_id ORDER BY v.set_id,v.created_utc').all()).results||[];
  const lines=[['set','artwork_version','choices','none_selected','created_utc','updated_utc','account_id','username','display_name'].join(',')];
  for(const r of rows)lines.push([r.set_id,r.artwork_version,JSON.parse(r.choices_json).join(' '),r.none_selected,r.created_utc,r.updated_utc,r.account_id,r.username,r.display_name].map(cell).join(','));
  return new Response(lines.join('\r\n')+'\r\n',{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="sandy-design-votes.csv"','Cache-Control':'no-store, private'}});
 }
 const rows=(await db.prepare('SELECT set_id,artwork_version,choices_json,none_selected,account_id FROM club_design_votes').all()).results||[];
 return json({...await surveyTotals(db),sets:DESIGN_SETS.map(s=>{
  const votes=rows.filter(v=>v.set_id===s.id&&v.artwork_version===s.version);
  return {...s,responses:votes.length,linked:votes.filter(v=>v.account_id).length,none:votes.filter(v=>v.none_selected).length,options:Array.from({length:6},(_,i)=>({number:s.first+i,votes:votes.filter(v=>JSON.parse(v.choices_json).includes(s.first+i)).length}))};
 })});
}
