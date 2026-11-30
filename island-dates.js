// Dates worth knowing when planning on Minjerribah: QLD and NSW school holidays, public holidays,
// full and new moons, solstices and equinoxes, and the NSW clock changes (QLD keeps one time).
// Holiday dates come from the QLD and NSW education departments and qld.gov.au / nsw.gov.au,
// checked November 2026. Moons and seasons are calculated (Meeus, Astronomical Algorithms),
// so they carry on by themselves; holiday lists need a top-up each year as they're announced.

export const SOURCES=[
 ['QLD school holidays','https://education.qld.gov.au/about-us/calendar/term-dates'],
 ['NSW school holidays (Eastern division)','https://education.nsw.gov.au/schooling/calendars'],
 ['QLD public holidays','https://www.qld.gov.au/recreation/travel/holidays/public'],
 ['NSW public holidays','https://www.nsw.gov.au/living-in-nsw/public-holidays']
];

// School holidays as the days kids are off: from the day after the last day of term to the day
// before the first day of the next, weekends and student-free (development) days included.
// QLD lists its holidays this way already. NSW lists weekdays only, so these are worked out
// from the NSW term dates (Eastern division).
const QLD_SCHOOL=[
 ['2025-12-13','2026-01-26'],['2026-04-03','2026-04-19'],['2026-06-27','2026-07-12'],['2026-09-19','2026-10-05'],['2026-12-12','2027-01-26'],
 ['2027-03-26','2027-04-11'],['2027-06-26','2027-07-11'],['2027-09-18','2027-10-04'],['2027-12-11','2028-01-23']
];
const NSW_SCHOOL=[
 ['2025-12-20','2026-02-01'],['2026-04-03','2026-04-21'],['2026-07-04','2026-07-20'],['2026-09-26','2026-10-12'],['2026-12-18','2027-02-02'],
 ['2027-04-10','2027-04-28'],['2027-07-03','2027-07-19'],['2027-09-25','2027-10-10'],['2027-12-18','2028-01-28']
];
// The last date each list covers, so the calendar can say when it runs out.
export const SCHOOL_KNOWN_TO='2028-01-23';

// Public holidays. where: both, qld, nsw, local (Redlands Coast, which includes Straddie).
const PUBLIC=[
 ['2026-01-01','New Year’s Day','both'],['2026-01-26','Australia Day','both'],
 ['2026-04-03','Good Friday','both'],['2026-04-04','Easter Saturday','both'],['2026-04-05','Easter Sunday','both'],['2026-04-06','Easter Monday','both'],
 ['2026-04-25','Anzac Day','both'],['2026-04-27','Extra Anzac Day holiday','nsw'],
 ['2026-05-04','Labour Day','qld'],['2026-06-08','King’s Birthday','nsw'],
 ['2026-08-10','Redlands Coast show holiday','local'],['2026-08-12','Ekka Wednesday (Brisbane area)','qld'],
 ['2026-10-05','King’s Birthday','qld'],['2026-10-05','Labour Day','nsw'],
 ['2026-12-24','Christmas Eve, from 6pm','qld'],['2026-12-25','Christmas Day','both'],['2026-12-26','Boxing Day','both'],['2026-12-28','Boxing Day holiday','both'],
 ['2027-01-01','New Year’s Day','both'],['2027-01-26','Australia Day','both'],
 ['2027-03-26','Good Friday','both'],['2027-03-27','Easter Saturday','both'],['2027-03-28','Easter Sunday','both'],['2027-03-29','Easter Monday','both'],
 ['2027-04-25','Anzac Day','both'],['2027-04-26','Anzac Day holiday','both'],
 ['2027-05-03','Labour Day','qld'],['2027-06-14','King’s Birthday','nsw'],
 ['2027-08-09','Redlands Coast show holiday (Monday of Ekka week, to be confirmed)','local'],['2027-08-11','Ekka Wednesday (Brisbane area)','qld'],
 ['2027-10-04','King’s Birthday','qld'],['2027-10-04','Labour Day','nsw'],
 ['2027-12-24','Christmas Eve, from 6pm','qld'],['2027-12-25','Christmas Day','both'],['2027-12-26','Boxing Day','both'],['2027-12-27','Christmas Day holiday','both'],['2027-12-28','Boxing Day holiday','both'],
 ['2028-01-01','New Year’s Day','both'],['2028-01-03','New Year’s Day holiday','qld'],['2028-01-26','Australia Day','both']
];
export const PUBLIC_KNOWN_TO='2028-01-26';

const WHERE={both:'QLD and NSW',qld:'QLD',nsw:'NSW',local:'Redlands Coast, including Straddie'};
const iso=d=>d.toISOString().slice(0,10);
const add=(s,n)=>iso(new Date(Date.parse(s+'T00:00:00Z')+n*864e5));
const brisbane=ms=>new Date(ms+10*36e5); // QLD stays on UTC+10 all year
const hm=d=>String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');
const fromJde=jde=>(jde-2440587.5)*864e5-69e3; // TT to UT, near enough for these years
const R=Math.PI/180;

// New (phase 0) or full (phase 0.5) moon nearest lunation k (Meeus ch. 49).
export function moonJde(k){
 const T=k/1236.85,E=1-0.002516*T-0.0000074*T*T;
 let jde=2451550.09766+29.530588861*k+0.00015437*T*T-0.00000015*T**3+0.00000000073*T**4;
 const M=(2.5534+29.1053567*k-0.0000014*T*T-0.00000011*T**3)*R,
  Mp=(201.5643+385.81693528*k+0.0107582*T*T+0.00001238*T**3-0.000000058*T**4)*R,
  F=(160.7108+390.67050284*k-0.0016118*T*T-0.00000227*T**3+0.000000011*T**4)*R,
  O=(124.7746-1.56375588*k+0.0020672*T*T+0.00000215*T**3)*R,s=Math.sin;
 const full=Math.abs(k%1)>0.25;
 jde+=(full?-0.40614:-0.4072)*s(Mp)+(full?0.17302:0.17241)*E*s(M)+(full?0.01614:0.01608)*s(2*Mp)+(full?0.01043:0.01039)*s(2*F)
  +(full?0.00734:0.00739)*E*s(Mp-M)+(full?-0.00515:-0.00514)*E*s(Mp+M)+(full?0.00209:0.00208)*E*E*s(2*M)-0.00111*s(Mp-2*F)-0.00057*s(Mp+2*F)
  +0.00056*E*s(2*Mp+M)-0.00042*s(3*Mp)+0.00042*E*s(M+2*F)+0.00038*E*s(M-2*F)-0.00024*E*s(2*Mp-M)-0.00017*s(O)
  -0.00007*s(Mp+2*M)+0.00004*s(2*Mp-2*F)+0.00004*s(3*M)+0.00003*s(Mp+M-2*F)+0.00003*s(2*Mp+2*F)-0.00003*s(Mp+M+2*F)+0.00003*s(Mp-M+2*F)-0.00002*s(Mp-M-2*F)-0.00002*s(3*Mp+M)+0.00002*s(4*Mp);
 return jde;
}
function moons(from,to){
 const out=[],y=1970+Date.parse(from)/864e5/365.2425; // decimal year
 let k=Math.floor((y-2000)*12.3685)-2;
 for(;;k+=0.5){
  const t=brisbane(fromJde(moonJde(k))),d=iso(t);
  if(d>to)break;if(d<from)continue;
  out.push(Math.abs(k%1)>0.25?{date:d,kind:'moon',icon:'full',title:'Full moon',detail:'Full at '+hm(t)+' (Brisbane time)'}:{date:d,kind:'moon',icon:'new',title:'New moon',detail:'New at '+hm(t)+' (Brisbane time)'});
 }
 return out;
}

// Equinoxes and solstices (Meeus ch. 27), named for the southern hemisphere.
const TERMS=[[485,324.96,1934.136],[203,337.23,32964.467],[199,342.08,20.186],[182,27.85,445267.112],[156,73.14,45036.886],[136,171.52,22518.443],[77,222.54,65928.934],[74,296.72,3034.906],[70,243.58,9037.513],[58,119.81,33718.147],[52,297.17,150.678],[50,21.02,2281.226],[45,247.54,29929.562],[44,325.15,31555.956],[29,60.93,4443.417],[18,155.12,67555.328],[17,288.79,4562.452],[16,198.04,62894.029],[14,199.76,31436.921],[12,95.39,14577.848],[12,287.11,31931.756],[12,320.81,34777.259],[9,227.73,1222.114],[8,15.45,16859.074]];
export function seasonJde(year,i){
 const Y=(year-2000)/1000,c=[[2451623.80984,365242.37404,0.05169,-0.00411,-0.00057],[2451716.56767,365241.62603,0.00325,0.00888,-0.0003],[2451810.21715,365242.01767,-0.11575,0.00337,0.00078],[2451900.05952,365242.74049,-0.06223,-0.00823,0.00032]][i];
 const j0=c[0]+c[1]*Y+c[2]*Y*Y+c[3]*Y**3+c[4]*Y**4,T=(j0-2451545)/36525,W=(35999.373*T-2.47)*R,dl=1+0.0334*Math.cos(W)+0.0007*Math.cos(2*W);
 return j0+0.00001*TERMS.reduce((s,[a,b,cc])=>s+a*Math.cos((b+cc*T)*R),0)/dl;
}
const SEASONS=[['Autumn equinox','Day and night about even. Autumn starts by the stars'],['Winter solstice','Shortest day of the year'],['Spring equinox','Day and night about even. Spring starts by the stars'],['Summer solstice','Longest day of the year']];
function seasons(from,to){
 const out=[];
 for(let y=+from.slice(0,4);y<=+to.slice(0,4);y++)for(let i=0;i<4;i++){const t=brisbane(fromJde(seasonJde(y,i))),d=iso(t);if(d>=from&&d<=to)out.push({date:d,kind:'season',icon:'sun',title:SEASONS[i][0],detail:SEASONS[i][1]+'. '+hm(t)+' Brisbane time.'})}
 return out;
}

// NSW daylight saving: on at 2am the first Sunday in October, off at 3am the first Sunday in April.
const firstSunday=(y,m)=>{const d=new Date(Date.UTC(y,m,1));d.setUTCDate(1+(7-d.getUTCDay())%7);return iso(d)};
function clocks(from,to){
 const out=[];
 for(let y=+from.slice(0,4);y<=+to.slice(0,4);y++){
  out.push({date:firstSunday(y,3),kind:'season',icon:'clock',title:'NSW clocks go back',detail:'Daylight saving ends. NSW is back on the same time as Straddie'});
  out.push({date:firstSunday(y,9),kind:'season',icon:'clock',title:'NSW clocks go forward',detail:'Daylight saving starts. NSW is an hour ahead of Straddie until April'});
 }
 return out.filter(x=>x.date>=from&&x.date<=to);
}

// Everything between two dates (inclusive, YYYY-MM-DD), one entry per day per item.
export function islandDates(from,to){
 const out=[];
 for(const [list,where] of [[QLD_SCHOOL,'qld'],[NSW_SCHOOL,'nsw']])for(const [a,b] of list){
  if(b<from||a>to)continue;
  for(let d=a<from?from:a;d<=b&&d<=to;d=add(d,1))out.push({date:d,kind:'school',where,title:where.toUpperCase()+' school holidays',start:a,end:b,detail:where.toUpperCase()+' state school kids are off from '+a+' to '+b});
 }
 for(const [d,t,w] of PUBLIC)if(d>=from&&d<=to)out.push({date:d,kind:'holiday',where:w,title:t,detail:'Public holiday: '+WHERE[w]});
 out.push(...moons(from,to),...seasons(from,to),...clocks(from,to));
 return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
}
