// Beach conditions for planning pop-up sessions, adapted from the PLFC Clubhouse fishing board (same author).
// One Open-Meteo weather call and one marine call per forecast location cover the next 3 days (past that a forecast isn't worth planning on), cached for 15 minutes,
// summarised per session shift. Tides are the official MSQ/BOM Brisbane Bar reference predictions (tides.mjs).
// Forecasts are models, not observations: BOM warnings and what the beach looks like on the day come first.
import {json} from './shared.mjs';
import {BEACH_LOCATIONS} from './beaches.mjs';
import {getTides} from './tides.mjs';

const CACHE_MS=15*60*1000,OFFSET_MS=10*3_600_000,DAY_MS=86_400_000,TIMEZONE='Australia/Brisbane';
// Shift windows in Brisbane hours. Afternoon runs to sunset.
export const SHIFTS=Object.freeze({
 morning:Object.freeze({key:'morning',label:'Morning',time:'7am to 10am',from:6,to:10}),
 midday:Object.freeze({key:'midday',label:'Midday',time:'11am to 2pm',from:10,to:14}),
 afternoon:Object.freeze({key:'afternoon',label:'Afternoon',time:'3pm to sunset',from:14,to:19}),
});
const localDate=ms=>new Date(ms+OFFSET_MS).toISOString().slice(0,10);
const localHour=ms=>new Date(ms+OFFSET_MS).getUTCHours();
const num=(v,min=-Infinity,max=Infinity)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;
const max=list=>{const v=list.filter(x=>x!==null);return v.length?Math.max(...v):null};
const avg=list=>{const v=list.filter(x=>x!==null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
// Average wind direction as a vector, so 350° and 10° average to north, not south.
const meanDir=list=>{const v=list.filter(x=>x!==null);if(!v.length)return null;const s=v.reduce((a,d)=>a+Math.sin(d*Math.PI/180),0),c=v.reduce((a,d)=>a+Math.cos(d*Math.PI/180),0);return (Math.atan2(s,c)*180/Math.PI+360)%360};
// The "worst" weather code in the window decides the icon: storms beat rain beat cloud.
const worst=list=>{const v=list.filter(x=>x!==null);return v.length?Math.max(...v):null};

function url(kind,place,days){
 const u=new URL(kind==='weather'?'https://api.open-meteo.com/v1/forecast':'https://marine-api.open-meteo.com/v1/marine');
 for(const [k,v] of Object.entries({latitude:place.latitude,longitude:place.longitude,timezone:TIMEZONE,timeformat:'unixtime',forecast_days:days}))u.searchParams.set(k,String(v));
 if(kind==='weather'){
  u.searchParams.set('hourly','temperature_2m,precipitation_probability,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,uv_index,is_day');
  u.searchParams.set('daily','sunrise,sunset,uv_index_max');u.searchParams.set('wind_speed_unit','kmh');
 }else{u.searchParams.set('hourly','wave_height,swell_wave_height');u.searchParams.set('cell_selection','sea')}
 return u;
}
async function fetchJSON(u,{fetchImpl,cache,now,timeoutMs}){
 const key=new Request(u.toString());
 if(cache){try{const hit=await cache.match(key);if(hit){const r=await hit.json();if(now-Date.parse(r.retrievedAt)<CACHE_MS)return r}}catch{}}
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{
  const res=await fetchImpl(u.toString(),{signal:controller.signal,headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('Provider returned HTTP '+res.status);
  const record={retrievedAt:new Date(now).toISOString(),data:await res.json()};
  if(cache){try{await cache.put(key,new Response(JSON.stringify(record),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=900'}}))}catch{}}
  return record;
 }finally{clearTimeout(timer)}
}
function hoursOf(data,fields){
 const out=[];(data?.hourly?.time||[]).forEach((s,i)=>{if(typeof s!=='number')return;const ms=s*1000,row={ms,date:localDate(ms),hour:localHour(ms)};
  for(const [f,[p,lo,hi]] of Object.entries(fields))row[f]=num(data.hourly[p]?.[i],lo,hi);out.push(row)});
 return out;
}
export async function getOutlook(key='point-lookout',options={}){
 const place=BEACH_LOCATIONS[key]||BEACH_LOCATIONS['point-lookout'],days=Math.min(3,Math.max(1,options.days||3));
 const ctx={fetchImpl:options.fetchImpl??globalThis.fetch,cache:options.cache===undefined?globalThis.caches?.default:options.cache,now:options.now??Date.now(),timeoutMs:options.timeoutMs??6000};
 const [w,m]=await Promise.allSettled([fetchJSON(url('weather',place,days),ctx),fetchJSON(url('marine',place,days),ctx)]);
 const wd=w.status==='fulfilled'?w.value.data:null,md=m.status==='fulfilled'?m.value.data:null;
 const wh=hoursOf(wd,{temp:['temperature_2m',-90,65],rain:['precipitation_probability',0,100],code:['weather_code',0,99],wind:['wind_speed_10m',0,400],gust:['wind_gusts_10m',0,500],dir:['wind_direction_10m',0,360],uv:['uv_index',0,20],isDay:['is_day',0,1]});
 const mh=hoursOf(md,{wave:['wave_height',0,30],swell:['swell_wave_height',0,30]});
 const daily=new Map();(wd?.daily?.time||[]).forEach((s,i)=>{if(typeof s!=='number')return;const at=v=>typeof v==='number'?new Date(v*1000).toISOString():null;
  daily.set(localDate(s*1000),{sunrise:at(wd.daily.sunrise?.[i]),sunset:at(wd.daily.sunset?.[i]),uvMax:num(wd.daily.uv_index_max?.[i],0,20)})});
 const start=localDate(ctx.now),out=[];
 for(let i=0;i<days;i++){
  const date=new Date(Date.parse(start+'T00:00:00Z')+i*DAY_MS).toISOString().slice(0,10),d=daily.get(date)||{};
  const sunsetHour=d.sunset?localHour(Date.parse(d.sunset))+1:19;
  const shifts={};
  for(const s of Object.values(SHIFTS)){
   const to=s.key==='afternoon'?sunsetHour:s.to,hs=wh.filter(h=>h.date===date&&h.hour>=s.from&&h.hour<to),ms=mh.filter(h=>h.date===date&&h.hour>=s.from&&h.hour<to);
   shifts[s.key]=hs.length?{temp:max(hs.map(h=>h.temp)),rain:max(hs.map(h=>h.rain)),code:worst(hs.map(h=>h.code)),wind:avg(hs.map(h=>h.wind)),gust:max(hs.map(h=>h.gust)),dir:meanDir(hs.map(h=>h.dir)),uv:max(hs.map(h=>h.uv)),wave:max(ms.map(h=>h.wave))}:null;
  }
  let tides=[];try{const t=getTides(date,place.key);if(t.status==='available')tides=t.events}catch{}
  out.push({date,sunrise:d.sunrise||null,sunset:d.sunset||null,uvMax:d.uvMax??null,shifts,tides});
 }
 return {location:{...place},timezone:TIMEZONE,days:out,status:wd&&md?'available':wd||md?'partial':'unavailable',
  retrievedAt:w.status==='fulfilled'?w.value.retrievedAt:null,
  notes:['Forecasts are Open-Meteo models for '+place.name+', not observations. BOM warnings and what the beach looks like on the day come first.',
   'Tides are official Maritime Safety Queensland / Bureau of Meteorology predictions for the Brisbane Bar reference station, with no local correction for the island beaches.'],
  sources:[{name:'Open-Meteo',url:'https://open-meteo.com/',licence:'CC BY 4.0'},{name:'Maritime Safety Queensland tide predictions',url:'https://www.msq.qld.gov.au/tides/open-data',licence:'CC BY 4.0'}],
  warningsUrl:'https://www.bom.gov.au/qld/warnings/',radarUrl:'https://www.bom.gov.au/weather-and-climate/rain-radar-and-weather-maps?radar=66-brisbane-(mt-stapylton)'};
}
export async function conditionsEndpoint(req,env){
 if(req.method!=='GET')return json({error:'Conditions are read-only.',code:'method_not_allowed'},405);
 const key=new URL(req.url).searchParams.get('place')||'point-lookout';
 if(!Object.hasOwn(BEACH_LOCATIONS,key))return json({error:'Choose a known beach.',code:'invalid_place'},400);
 return json(await getOutlook(key,{cache:env.__conditionsCache}),200,{'Cache-Control':'public, max-age=900'});
}
