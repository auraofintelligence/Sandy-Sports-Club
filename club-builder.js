'use strict';
(() => {
const $=s=>document.getElementById(s), M=SandyModel, canvas=$('map'),ctx=canvas.getContext('2d');
const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const round=n=>Math.round(n*10)/10, fmt=n=>Math.round(n).toLocaleString('en-AU');
const clone=structuredClone;
const groups={
 Sport:[
 ['Beach volleyball',16,8,'court',3,4],['Beach tennis',16,8,'court',2,4],['AirBadminton',16,6,'court',2,4],
 ['Beach football',36,27,'field',2,10],['Beach handball',27,12,'field',2,8],['Flag football',64,23,'field',2,10],
 ['Beach cricket',30,22,'field',2,12],['Bocce',12,3,'court',1,4],['Sand training',12,10,'sand',1,8]],
 Cinema:[['LED screen',8,1,'screen',1],['Projection screen',6,1,'screen',1],['Seating block',12,8,'seats',1],['Picnic lawn',10,8,'lawn',0],['Sound desk',3,2,'booth',.5],['Stage',8,4,'stage',1],['Power station',2,2,'power',1]],
 Site:[['Clubhouse',12,7,'house',1],['Shade shelter',6,4,'shade',.5],['Access path',12,2,'path',0],['Entry',3,2,'gate',0],['Accessible toilet',3,3,'wc',0],['Drinking water',2,2,'water',0],['Gear shed',6,3,'shed',0],['Food stall',3,3,'food',0],['Keep clear',8,8,'exclude',0],['Tree canopy',6,6,'tree',0],['Parking bay',5,2.6,'parking',0],['Custom space',8,6,'custom',0]]
};
const palette={court:'#ffe5a0',field:'#ffdb80',sand:'#f1d49b',screen:'#052836',seats:'#a0dfeb',lawn:'#b1e0ae',booth:'#edb4ee',stage:'#ceaddf',power:'#ffd867',house:'#fc9578',shade:'#a6ead5',path:'#fbf4e0',gate:'#cdfff4',wc:'#9dcce7',water:'#85dcea',shed:'#dbb38a',food:'#fdb67b',exclude:'#ff9182',tree:'#74c584',parking:'#cedbd9',custom:'#d8c3f0'};
function piece(g,i,x=0,y=0,a=0){
 const [name,w,h,kind,pad,cap=0]=groups[g][i];
 return {name,w,h,kind,pad,cap,x,y,a,use:g==='Site'?'Both':g};
}
function initialSite(i){
 const [place,town,lon,lat,lot,sketch,parcels]=sandySites[i];
 return {base:i,place,town,lon,lat,lot,poly:sketch||parcels[0].map(M.frame(lon,lat).xy),drawn:false};
}
function design(s){
 return {...clone(s),name:s.place+' club',guests:64,scene:'Sport',items:[]};
}
function example(){
 const d=design(initialSite(0));
 function put(g,i,x,y){const p=M.turn([x,y],37);d.items.push(piece(g,i,round(7+p[0]),round(-4+p[1]),37))}
 put('Sport',0,0,-17);put('Sport',1,0,1);put('Site',0,0,23);put('Site',1,-16,-17);put('Site',4,-16,3);
 put('Cinema',0,0,-24);put('Cinema',2,0,-10);put('Cinema',2,0,3);put('Site',5,-16,-4);
 d.name='Ballow sand & screen';return d;
}
const key='sandy.builder.v1',maxHistory=80;
const SW=SandyWorld,venues=new Map(),undoBySite=new Map();
let route=null,overlay=false,markers=[],nearby=[],neighbours=[],wide=false,priorSea=false;
let saved=[],customSites=[],d=demo3d(),selected=0,group='Sport',history=[],future=[],tip=0,answer='',canSave=true;
try{
 const raw=JSON.parse(localStorage.getItem(key)||'null');
 if(raw){
  for(const s of [...(raw.venues||[]),...(raw.saved||[])])if(!venues.has(SW.id(s)))venues.set(SW.id(s),s);
  if(raw.route)route=SW.concept(raw.route);
  overlay=!!raw.overlay;
  d=raw.d;saved=raw.saved;customSites=raw.customSites;selected=d.items.findIndex(t=>d.scene==='Cinema'?t.kind==='seats'&&t.use!=='Sport':Sports.is(t)&&t.use!=='Cinema');group=d.scene}
}catch{canSave=false}
function persist(){
 venues.set(SW.id(d),d);
 try{localStorage.setItem(key,JSON.stringify({d,saved,customSites,venues:[...venues.values()].filter(s=>s!==d),route,overlay}));canSave=true}
 catch{canSave=false}
 $('status').textContent=canSave?'Saved on this device':'Export to keep this design';
}
let op='',points=[],pending=null,drag=null,at=[0,0],scale=3,W=0,H=0,grid=true,aerial=true,photo=null,timer,request=0,notice='';
const siteOptions=()=>sandySites.map((_,i)=>initialSite(i)).concat(customSites);
const current=()=>d.items[selected], active=t=>t.shared||t.use==='Both'||t.use===d.scene;
function checkpoint(){history.push(clone(d));if(history.length>maxHistory)history.shift();future=[]}
function changed(reset=false){
 showOriginal=false;cameraReset=reset;levelDraw=false;engine?.exit();
 tip=0;answer='';if(reset){wide=false;selected=-1;navigation='build';op='';points=[];pending=null;group=d.scene;displayParts();$('prompt').hidden=true;if(!three)fit()}
 refresh();persist();
}
function undo(src,dst){
 if(!src.length)return;
 const prev=d;dst.push(d);d=src.pop();selected=-1;group=d.scene;displayParts();
 changed(prev.lon!==d.lon||prev.lat!==d.lat);
}
function update(t){checkpoint();t();changed()}
function show(html){$('body').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function close(){$('modal').close()}
function bind(id,fn){$(id).onclick=fn}
function areaText(n){return n==null?'Free build':fmt(n)+' m²'}
function siteName(s){return s.place+' · '+s.town}
function siteChoices(sites){return sites.map((s,i)=>'<option value="'+i+'">'+escape(siteName(s))+'</option>').join('')}
function useSite(s,keep=false){
 stopTool();
 checkpoint();const prev=d;
 d=design(s);d.mode='free';
 if(keep){d.items=clone(prev.items);d.sea=!!prev.sea;d.guests=prev.guests;d.scene=prev.scene;d.name=(prev.name+' / '+s.place).slice(0,70)}
 group=d.scene;displayParts();changed(true);close();
}
function pickSite(copy){
 const options=siteOptions();
 show('<h2>'+(copy?'Try this club elsewhere':'Open a site')+'</h2><p>'+ (copy?'Take the whole kit to a new starting pin. You can move it again.':'Start a fresh plan, or bring this design across.')+' Your current layout will remain in My designs.</p><select id="dest" aria-label="Destination">'+siteChoices(options)+'</select><div class="row"><button class="primary" id="carry">Bring this layout</button><button id="empty">Start fresh</button></div><div class="pinList" id="pinList"></div>');
 function visits(){
  const pin=options[+$('dest').value];
  $('pinList').innerHTML=saved.map((s,i)=>s.lon===pin.lon&&s.lat===pin.lat?'<button class="choice" data-visit="'+i+'">Resume '+escape(s.name)+'<small>'+s.items.length+' pieces · '+s.scene+'</small></button>':'').join('');
  for(const b of $('pinList').children)b.onclick=()=>{const next=clone(saved[b.dataset.visit]);saveCopy();checkpoint();d=next;group=d.scene;displayParts();changed(true);close()};
 }
 $('dest').value=copy?Math.max(0,options.findIndex(s=>s.place!==d.place)):$('site').value;
 $('dest').onchange=visits;visits();
 const choose=keep=>{saveCopy();useSite(options[+$('dest').value],keep)};
 bind('carry',()=>choose(true));bind('empty',()=>choose(false));
}
function saveCopy(){saved.unshift(clone(d));persist()}
function library(){
 show('<h2>My designs</h2><p>Drafts stay in this browser. Export a JSON file to keep an independent copy or move it to another device.</p><button id="demo">Open Ballow example</button> <button id="clear">Clear this layout</button>'+
 (saved.map((s,i)=>{const st=M.stats(s,'Sport'),ci=M.stats(s,'Cinema');return '<div class="entry"><b>'+escape(s.name)+'</b><br>'+escape(siteName(s))+' · '+areaText(st.land)+'<br>'+st.capacity+' player places · '+ci.seats+' seat positions · '+(st.issues.length+ci.issues.length)+' checks across both sessions<div class="row"><button data-open="'+i+'">Open</button><button data-download="'+i+'">Export</button><button data-delete="'+i+'" class="danger">Remove copy</button></div></div>'}).join('')||'<p>No saved copies yet.</p>'));
 const swap=s=>{saveCopy();checkpoint();d=clone(s);changed(true);close()};
 bind('demo',()=>swap(example()));bind('clear',()=>swap({...d,items:[]}));
 $('body').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>swap(saved[b.dataset.open]));
 $('body').querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>download(saved[b.dataset.download]));
 $('body').querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Remove only this saved copy?')){saved.splice(+b.dataset.delete,1);persist();library()}});
}
function download(s){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'sandy-club-1',design:s,coordinates:'WGS84 origin, metres east and south, clockwise degrees',credit:'Parcel data © State of Queensland, CC BY 4.0. Sketches are proposals.'},null,2)],{type:'application/json'}));
 a.download=s.name.replace(/[^a-z0-9]+/gi,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function valid(s){
 const num=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max, str=x=>typeof x==='string'&&x.length<160;
 return s&&['free','guide','test'].includes(M.mode(s))&&(s.sea===undefined||typeof s.sea==='boolean')&&num(s.slope??0,-25,25)&&num(s.bearing??0,-180,180)&&[s.name,s.town,s.place,s.lot].every(str)&&num(s.lon,153.3,153.65)&&num(s.lat,-27.8,-27.3)&&Number.isInteger(s.base)&&num(s.base,-1,sandySites.length-1)&&typeof s.drawn==='boolean'&&num(s.guests,0,5000)&&['Sport','Cinema'].includes(s.scene)&&Array.isArray(s.poly)&&s.poly.length<=300&&s.poly.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>num(n,-3000,3000)))&&M.validPoly(s.poly)&&Array.isArray(s.items)&&s.items.length<=500&&s.items.every(t=>t&&str(t.name)&&typeof t.kind==='string'&&(Object.hasOwn(palette,t.kind)||t.kind==='grade'||t.kind==='landform'&&t.use==='Both'&&num(t.crown,0,.9)&&num(t.lift,-5,5))&&num(t.rise??0,0,1)&&num(t.lift??0,-5,5)&&num(t.space??0,0,30)&&(!t.shared||Sports.is(t)&&Object.hasOwn(Sports.rigs,t.rig))&&['Sport','Cinema','Both'].includes(t.use)&&num(t.pad,0,50)&&num(t.cap,0,5000)&&num(t.a,-360,360)&&[t.w,t.h].every(n=>num(n,.1,500))&&[t.x,t.y].every(n=>num(n,-3000,3000)));
}
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{if(f.size>4500000)throw Error();const pack=JSON.parse(await f.text());
 if(pack?.format==='minjerribah-world-1')return importAtlas(pack);
 if(pack?.version===2&&pack.lines){
  const data=SW.concept(pack);
  if(route&&!confirm('Replace the current route layer? Club layouts stay in place.'))return;
  route=data;overlay=true;persist();refresh();connections();return;
 }
 if(pack.format!=='sandy-club-1'||!valid(pack.design))throw Error();
 saveCopy();checkpoint();d=pack.design;if(d.base<0||d.drawn)registerSite();changed(true)}
 catch{show('<h2>Could not load this plan</h2><p>Choose a Sandy club JSON, an exported island GeoJSON or a Sandworm Tunnel Studio v2 JSON.</p>')}
};
function displayParts(){
 document.querySelectorAll('[data-group]').forEach(b=>b.classList.toggle('active',b.dataset.group===group));
 $('parts').innerHTML=groups[group].map(([name,w,h,k],i)=>{
 const court=['court','field'].includes(k);
 const art=court?'<rect x="6" y="9" width="32" height="20" fill="none"/><path d="M22 6v26"/>'+(k==='field'?'<circle cx="22" cy="19" r="6" fill="none"/>':'<path d="M20 8v22m4-22v22" stroke-dasharray="2 2"/>'):k==='screen'?'<path stroke="white" d="M7 24h30M12 26v4m20-4v4"/>':k==='seats'?'<path d="M7 12h30M7 19h30M7 26h30" stroke-width="4" stroke-dasharray="4 2"/>':'<path d="M4 6L22 19L40 6M22 19v13"/>';
 return '<button data-add="'+i+'"><svg viewBox="0 0 44 38" stroke="#284450" aria-hidden="true"><rect x="1" y="4" width="42" height="30" rx="4" fill="'+palette[k]+'"/>'+art+'</svg><span>'+name+'<small>'+w+' × '+h+' m</small></span></button>';
 }).join('');
 $('parts').querySelectorAll('button').forEach(b=>{b.onclick=()=>add(group,+b.dataset.add);trayDrag(b,+b.dataset.add)});
}
function add(g,i,where){
 navigation='build';
 const spot=where||(three?engine.centre():at);
 if(!d.sea&&Math.max(...spot.map(Math.abs))>2600){
  const point=pinAt(spot);if(!point)return;
  if(where)where=point;
 }
 if(g==='Sport'&&i>=0){
  const pad=where?d.items.findLast(t=>Sports.is(t)&&M.inside(M.rect(t),where)):current();
  if(Sports.is(pad)){
   selected=d.items.indexOf(pad);
   update(()=>{Sports.swap(pad,Sports.defaults[i]);d.scene='Sport'});
   if(innerWidth<981)go(canvas);
   return;
  }
 }
 if(d.items.length>=500)return alert('This layout holds 500 pieces. Save another layout to continue.');
 const t=i===-1?makeShared():piece(g,i);
 if(g==='Sport'&&i!==-1){t.shared=true;t.rig=Sports.defaults[i];t.space=0}
 checkpoint();if(t.use!=='Both')d.scene=t.use;
 const occupied=d.items.filter(t=>active(t)&&!M.terrain(t)&&!(d.scene==='Cinema'&&t.shared)).map(x=>M.rect(x,x.pad));
 // Search outwards for a free position, then leave any unresolved fit visible.
 let placed=false;
 const [l,top,rgt,bottom]=bounds(d.poly);
 const here=three?engine.centre():at,checking=M.mode(d)==='test';
 const centre=!checking||M.inside(d.poly,here)?here:[(l+rgt)/2,(top+bottom)/2];
 for(let r=0;r<=96&&!placed&&!where;r+=3)for(let j=0;j<=r*2;j++){
  t.x=round(centre[0]+r*Math.cos(j*3.8832));t.y=round(centre[1]+r*Math.sin(j*3.8832));
  const shape=M.rect(t,t.pad);
  if((!checking||M.within(d.poly,shape))&&!occupied.some(q=>M.overlaps(q,shape))){placed=true;break}
 }
 if(!placed){t.x=Land.clamp(round((where||centre)[0]),-3000,3000);t.y=Land.clamp(round((where||centre)[1]),-3000,3000)}
 d.items.push(t);selected=d.items.length-1;stopTool();changed();reveal(t);
 if(innerWidth<981)$('surface').scrollIntoView({block:'center'});
}
function inspector(){
 const t=current();
 $('object').innerHTML='<option value="-1">Site &amp; layout</option>'+d.items.map((p,i)=>'<option value="'+i+'">'+(i+1)+'. '+escape(p.name)+' · '+p.use+'</option>').join('');
 $('object').value=t?selected:-1;
 if(!t){$('inspector').innerHTML='<p class="small">Choose a piece above or tap it on the map to change its size, name and position.</p><p class="small">Use Free build to draw an optional guide. Dashed lines show space around each piece.</p>';return}
 const input=(f,title,min,max)=>'<label>'+title+'<input data-field="'+f+'" '+(min==null?'maxlength="50"':'type="number" min="'+min+'" max="'+max+'" step="0.1"')+' value="'+escape(t[f])+'"></label>';
 $('inspector').innerHTML=input('name','Piece name')+
 '<div class="row">'+input('w','Width m',.1,500)+input('h','Depth m',.1,500)+'</div><div class="row">'+input('a','Angle °',-360,360)+input('pad','Clearance m',0,50)+'</div>'+
 '<div class="row">'+input('x','East m',-3000,3000)+input('y','South m',-3000,3000)+'</div><div class="row"><label>Used for<select id="use"><option>Both</option><option>Sport</option><option>Cinema</option></select></label>'+(['court','field','sand'].includes(t.kind)?input('cap','Players',0,5000):'')+'</div>'+
 '<div class="row actions"><button id="spin">Turn 90°</button><button id="dup">Copy</button><button class="danger" id="del">Remove</button></div>';
 $('use').value=t.use;
 if(t.shared||M.terrain(t)){
  $('use').closest('.row').hidden=true;
  $('use').closest('.row').style.display='none';
 }
 $('use').onchange=e=>update(()=>{t.use=e.target.value;if(t.use!=='Both')d.scene=t.use});
 document.querySelectorAll('[data-field]').forEach(el=>el.onchange=()=>{
  if(!el.value.trim()||!el.checkValidity()){el.reportValidity();el.value=t[el.dataset.field];return}
  const f=el.dataset.field;checkpoint();t[f]=f==='name'?el.value.trim():f==='cap'?Math.round(+el.value):+el.value;changed();reveal(t);
 });
 bind('spin',()=>update(()=>t.a=(t.a+90)%360));
 bind('dup',()=>{if(d.items.length>=500)return;update(()=>{d.items.push({...t,x:Math.min(t.x+3,3000),y:Math.min(t.y+3,3000)});selected=d.items.length-1})});
 bind('del',remove);
}
function remove(){if(current())update(()=>{d.items.splice(selected,1);selected=-1})}
function choose(i){
 selected=i;const t=current();if(t&&!active(t))d.scene=t.use;
 if(t)reveal(t);refresh();persist();
}
function guidance(st){
 const tips=[],first=k=>st.list.find(t=>t.kind===k), push=(title,msg,t)=>tips.push({title,msg,t});
 for(const [t,type,msg] of st.issues)push(type==='edge'?'Check the boundary':'Give these two some room',msg,t);
 const screen=first('screen'),seats=first('seats'),path=first('path'),gate=first('gate'),court=first('court')||first('field');
 const topics={
 site:['Read the ground',sandySites[d.base]?.[7]||'What already happens on this ground? Mark existing paths or trees with Keep clear before laying out a court.'],
 film:['Plan the film',!screen?'Open Cinema and add a screen. Its turquoise arrow points at the audience.':!seats?'Add a seating block in front of the turquoise arrow. Leave an aisle for late arrivals.':'Check the view from the back row. Are people facing the screen, and can someone leave without crossing the picture?',screen||seats],
 access:['Walk in from the street',!gate?'Add an entry under Site, then sketch a path to the action. Where would someone arrive with a pram?':!path?'You have an entry. Add a path to show how someone gets to a court or a seat.':'Trace the journey from the entry to a seat and toilet. Check surface, gradients and turning room on the ground.',gate||path],
 space:['Allow room to play',court?'This '+court.name+' uses '+areaText((court.w+court.pad*2)*(court.h+court.pad*2))+' including your '+court.pad+' m clearance. Check the sport rules and where spectators stand.':'Choose a sport and edit the playing area and clearance separately. Which other games could share that patch?',court],
 shade:['Where do people cool down?',first('shade')?'Where does the shade fall in late afternoon? Check the waiting area as well as the players.':'Add shade and drinking water under Site. Try a spot outside the playing clearance.',first('shade')],
 money:['Think about running it','Try a smaller layout as a saved copy. Which parts could travel between clubs, and who would pack up the screen?'],
 seats:['Count the chairs',st.seats+' rough seat positions for '+d.guests+' guests. '+(st.seats<d.guests?'Try adding another seating block.':'Allow for aisles and wheelchair spaces before setting a ticket limit.'),seats],
 change:['Changeover','A piece set to Sport comes off the plan at film time. Switch it to Both if it stays put. Who will move the gear and where will it go?']
 };
 if(d.scene==='Cinema'){
  if(screen&&seats)for(const s of st.list.filter(x=>x.kind==='seats')){
   const [x,y]=M.turn([s.x-screen.x,s.y-screen.y],-screen.a);
   if(y<=0||Math.abs(x)>y+screen.w/2||Math.cos((s.a-screen.a)*Math.PI/180)<.7)
    push('Turn towards the picture','This seating block may face away or sit too far to the side. Put it in front of the screen arrow and match the two angles.',s);
  }
  if(!screen||!seats)push(...topics.film);if(st.seats<d.guests)push(...topics.seats);
 }
 push(...topics.site);push(...topics[d.scene==='Sport'?'space':'film']);push(...topics.access);push(...topics.shade);push(...topics.change);push(...topics.money);
 if(answer){
  const key=/overlap|clash|fit|wrong|conflict/.test(answer)?'check':/seat|people|guest|crowd/.test(answer)?'seats':/film|screen|cinema|movie/.test(answer)?'film':/access|path|enter|toilet|wheel/.test(answer)?'access':/shade|sun|water|heat/.test(answer)?'shade':/site|land|slope|wind|ground/.test(answer)?'site':/cost|price|budget|money/.test(answer)?'money':/change|night|move/.test(answer)?'change':/court|size|space|sport|play/.test(answer)?'space':'help';
  if(key==='check'&&st.issues.length)return tips;
  tips.unshift(key==='check'?{title:'Footprints look clear',msg:'No active layout warnings in this session. Check access and the other session too.'}:key==='help'?{title:'Try asking me about…',msg:'Court size, fit, cinema, guests, shade, access or the site. My tips use this layout and the active session.'}:{title:topics[key][0],msg:topics[key][1],t:topics[key][2]});
 }
 return tips;
}
let st;
function tutor(){
 const tips=guidance(st),p=tips[tip%tips.length];
 $('advice').innerHTML='<b>'+escape(p.title)+'</b>'+escape(p.msg);
 $('locate').hidden=!p.t;showHints();
 bind('locate',()=>{selected=d.items.indexOf(p.t);inspector();reveal(p.t,true);draw();$('surface').scrollIntoView({block:'center'})});
}
function refresh(){
 venues.set(SW.id(d),d);collectSites();terrainChanged();
 st=M.stats(d,d.scene);
 $('site').innerHTML=siteChoices(siteOptions());
 const match=siteOptions().findIndex(s=>s.place===d.place&&s.lon===d.lon&&s.lat===d.lat);
 if(match<0)$('site').add(new Option(siteName(d),'-1'));
 $('site').value=match;$('name').value=d.name;$('guests').value=d.guests;
 $('undo').disabled=!history.length;$('redo').disabled=!future.length;
 const sand=d.items.filter(Sports.is).reduce((a,t)=>a+t.w*t.h,0);
 const mode=M.mode(d);
 $('boundary').textContent=({free:'Free build',guide:'Guide only',test:'Test outline'})[mode]+' ▾';
 $('boundary').classList.toggle('checking',mode==='test');
 $('shift').disabled=!d.items.length;
 $('sea').textContent=d.sea?'Restore map':'Blank sea';
 $('photo').disabled=!!d.sea&&!showOriginal;
 $('totals').innerHTML='<span><b>'+(st.land==null?d.items.length:areaText(st.land))+'</b>'+(st.land==null?'Pieces':d.drawn?'Your guide':d.base===0?'Parcel':'Rough sketch')+'</span><span><b>'+areaText(sand)+'</b>Sand pads</span><span><b>'+st.issues.length+'</b>Checks</span>';
 $('trayMode').textContent=group==='Sport'&&Sports.is(current())?'Switch gear on this pad':'Drag onto the site';
 for(const b of $('parts').querySelectorAll('button')){
  const t=current(),i=+b.dataset.add;
  const swap=group==='Sport'&&Sports.is(t);
  b.classList.toggle('chosen',swap&&t.rig===Sports.defaults[i]);
  if(swap){
   const g=Sports.layout({...t,shared:true,rig:Sports.defaults[i]});
   b.querySelector('small').textContent=g.type==='none'?'Pack away':g.fits?g.count+' fit · '+g.cap+' players':'Needs '+g.need.join(' × ')+' m';
  }else b.querySelector('small').textContent=groups[group][i].slice(1,3).join(' × ')+' m';
 }
 $('meta').textContent=(d.sea?'Imagined sea · ': '')+(mode==='free'?'Free build · Starting pin only':guideLabel())+' · Concept only. Check survey, site access and approvals.';
 document.querySelectorAll('[data-scene]').forEach(b=>b.classList.toggle('active',b.dataset.scene===d.scene));
 $('report').textContent=st.list.length+' pieces · '+(d.scene==='Sport'?st.capacity+' player places':st.seats+' rough seat positions')+' · '+(st.issues.length?st.issues.length+' design checks. See Mozzie.':'No footprint clashes found.')+' '+(op?'':'Drag a piece or pan the map.');
 inspector();tutor();pieceTools();draw();
}
// One working layout per geographic pin. Older versions stay in My designs.
function allPins(){
 const pins=new Map(siteOptions().map(s=>[SW.id(s),s]));
 for(const [id,s] of venues)pins.set(id,s);
 return [...pins.values()];
}
function collectSites(){
 const f=M.frame(d.lon,d.lat);nearby=[];neighbours=[];
 for(const s of allPins()){
  const current=SW.id(s)===SW.id(d),p=f.xy([s.lon,s.lat]);
  const pieces=!current&&s.items&&!s.sea&&!d.sea?SW.project(s,d):[];
  nearby.push({s,p,current,pieces});
  neighbours.push(...pieces);
 }
 $('connections').setAttribute('aria-pressed',String(overlay));
}
function travel(s,focus=true){
 const prev=SW.id(d),next=SW.id(s),f=M.frame(d.lon,d.lat);
 const centre=f.ll(three?engine.centre():at);
 stopTool();showOriginal=false;levelDraw=false;engine?.exit();
 if(prev!==next){
  persist();undoBySite.set(prev,[history,future]);
  [history,future]=undoBySite.get(next)||[[],[]];
  d=venues.get(next)||design(s);group=d.scene;displayParts();
 }
 selected=-1;navigation='build';
 const rel=M.frame(d.lon,d.lat).xy(centre);
 if(focus){
  wide=false;changed(true);
  if(!three)switchView(true,true);
 }else{
  at=rel;if(three)engine.relocate(rel);
  changed();if(!three)camera();
 }
}
function pinAt(p){
 const [lon,lat]=M.frame(d.lon,d.lat).ll(p);
 if(!onIsland([lon,lat])){show('<h2>Explore Minjerribah</h2><p>Choose an island location closer to the coast to add a venue.</p>');return null}
 const candidate=nearby.find(q=>M.dist(q.p,p)<175);
 if(candidate)travel(candidate.s,false);
 else{
  const s={base:-1,lon,lat,lot:'',town:'Minjerribah',place:'Island idea '+(customSites.length+1),drawn:false,poly:[[-45,-35],[45,-35],[45,35],[-45,35]]};
  customSites.push(s);travel(s,false);
 }
 return M.frame(d.lon,d.lat).xy([lon,lat]);
}
function overview(island){
 stopTool();levelDraw=false;showOriginal=false;wide=true;selected=-1;navigation='build';
 if(three)switchView(false);
 at=M.frame(d.lon,d.lat).xy(island?[153.465,-27.558]:[153.4031,-27.498]);
 scale=island?Math.min((W-50)/20800,(H-60)/40700):Math.min((W-75)/1370,(H-66)/1680);
 if(!aerial){aerial=true;$('photo').setAttribute('aria-pressed',true)}
 refresh();camera();go(canvas);
}
bind('island',()=>overview(true));bind('bay',()=>overview(false));
bind('atlas',()=>{
 const pins=allPins();
 show('<h2>Venues on this island</h2><p>Each pin keeps a working layout. Visit a pin to keep building there. Saved alternatives stay in My designs.</p><button id="dropVenue" class="primary">New venue at view centre</button><div id="venueRows">'+pins.map((s,i)=>'<button class="choice" data-pin="'+i+'">'+escape(siteName(s))+'<small>'+(s.items?escape(s.name)+' · '+s.items.length+' pieces':'Start building')+'</small></button>').join('')+'</div>');
 for(const b of $('venueRows').children)b.onclick=()=>{close();travel(pins[+b.dataset.pin])};
 bind('dropVenue',()=>{close();$('new').click()});
});
function saveJSON(data,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
bind('allExport',()=>saveJSON(SW.collection([d,...[...venues.values()].filter(s=>s!==d)],route),'Minjerribah.geojson'));
function importAtlas(pack){
 if(!Array.isArray(pack.sites)||!pack.sites.length||pack.sites.length>100||!pack.sites.every(valid))throw Error();
 const r=pack.route?SW.concept(pack.route):null;
 if(!confirm('Merge '+pack.sites.length+' venues into this island? Matching layouts will be kept in My designs.'+(r?' The included route will become the active route.':'')))return;
 persist();
 for(const s of pack.sites){
  const old=venues.get(SW.id(s));if(old)saved.unshift(clone(old));
  venues.set(SW.id(s),s);
  if(s.base<0&&!customSites.some(q=>SW.id(q)===SW.id(s)))customSites.push({base:s.base,lon:s.lon,lat:s.lat,lot:s.lot,place:s.place,town:s.town,poly:s.poly,drawn:s.drawn});
 }
 if(r){route=r;overlay=true}
 history=[];future=[];undoBySite.clear();d=pack.sites[0];changed(true);overview(true);
}
function paintNeighbours(){
 if(scale<.2)return;
 for(const t of neighbours){
  if(!active(t)||M.terrain(t))continue;
  const [x,y]=screen([t.x,t.y]),gap=scale*Math.max(t.w,t.h);
  if(x<-gap||y<-gap||x>W+gap||y>H+gap)continue;
  path(M.rect(t).map(screen));ctx.fillStyle=palette[t.kind]||'white';ctx.fill();ctx.strokeStyle='#0b4856';ctx.lineWidth=1.4;ctx.stroke();
 }
}
function drawAtlas(){
 markers=[];
 if(op||showOriginal||levelDraw||d.sea&&!wide)return;
 const f=M.frame(d.lon,d.lat),viewScale=three?engine.pose().scale:scale,overview=viewScale<.95;
 const boxes=[];
 function mark(p,label,colour,action){
  const [x,y,z]=project(p);
  if(x<1||x>W-1||y<1||y>H-1||three&&(Math.abs(z)>1||!engine.contains(p)))return;
  const max=W<480?18:30,text=label.length>max?label.slice(0,max-1)+'…':label;
  ctx.font='600 12px Segoe UI, sans-serif';
  const w=ctx.measureText(text).width/2+10;
  let tx=Math.min(W-w-3,Math.max(w+3,x+(x>W/2?-w-13:w+13))),ty=Math.max(20,Math.min(H-23,y));
  const hit=(cx,cy)=>cy<92&&cx-w<210||cy<166&&cx+w>W-61||boxes.some(r=>Math.abs(r.x-cx)<r.w+w+2&&Math.abs(r.y-cy)<25);
  const other=Math.min(W-w-3,Math.max(w+3,x+(x>W/2?w+13:-w-13)));
  position:for(let j=0;j<16;j++)for(const offset of [j*26,-j*26])for(const cx of [tx,other]){
   if(ty+offset<15||ty+offset>H-25||hit(cx,ty+offset))continue;
   tx=cx;ty+=offset;break position;
  }
  boxes.push({x:tx,y:ty,w});
  line([[x,y],[tx,ty]],'white',1.5);
  ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fillStyle=colour;ctx.fill();ctx.strokeStyle='white';ctx.stroke();
  badge(text,tx,ty,colour);markers.push({x,y,tx,ty,w,action});
 }
 if(overlay&&route){
  for(const l of route.lines){
   const pts=l.points.map(p=>f.xy([p.lon,p.lat]));
   if(l.loop&&pts.length)pts.push(pts[0]);
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],n=Math.min(350,Math.max(1,Math.ceil(M.dist(a,b)/6)));
    const path=[];
    for(let j=0;j<=n;j++){
     const p=[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],q=project(p);
     if(three&&(!engine.contains(p)||Math.abs(q[2])>1))continue;
     path.push(q);
    }
    if(path.length>1){line(path,'#122e46',5);ctx.setLineDash([8,4]);line(path,l.colour,3);ctx.setLineDash([])}
   }
   for(const p of l.points)if(p.name&&viewScale>.19&&!SW.stations.some(s=>s.name===p.name))
    mark(f.xy([p.lon,p.lat]),(p.name.length>(W<480?10:21)?p.name.slice(0,W<480?9:20)+'…':p.name)+' · '+p.depth+' m','#584294',connections);
  }
 }
 if(overlay)for(const s of SW.stations)mark(f.xy([s.lon,s.lat]),s.name+' ↗','#66499e',()=>openStation(s));
 for(const q of nearby){
  if(!overview&&!wide&&(q.current||!q.pieces.length))continue;
  if(!overview&&q.current)continue;
  mark(q.p,q.s.place,q.current?'#ad5024':q.s.items?.length?'#00665f':'#143c50',()=>travel(q.s));
 }
}
function activateMarker(p){
 const m=markers.find(r=>Math.abs(p[0]-r.tx)<=r.w&&Math.abs(p[1]-r.ty)<=13)||markers.find(r=>M.dist(p,[r.x,r.y])<8);
 if(m){m.action();return true}
 if(op||d.sea)return false;
 const w=fromPixel(p),q=nearby.find(q=>q.pieces.some(t=>!M.terrain(t)&&active(t)&&M.inside(M.rect(t),w)));
 if(q){travel(q.s,false);return true}
 return false;
}
function followZoom(factor){
 if(op||factor<=1||d.sea&&!wide)return;
 const s=three?engine.pose().scale:scale;
 if(s<.75)return;
 const centre=three?engine.centre():at;
 const nearest=nearby.slice().sort((a,b)=>M.dist(a.p,centre)-M.dist(b.p,centre))[0];
 if(nearest&&!nearest.current&&M.dist(nearest.p,centre)<190)travel(nearest.s,false);
 if(wide&&s>1.6){wide=false;if(!three)switchView(true)}
}
// Exact example from Sandworm Tunnel Studio, 14 December 2026.
// Reference nodes locate proposals, not surveyed entrances.
const loop={"version":2,"title":"Dunwich loop","active":0,"dig":{"diameter":null,"yield":50,"all":true},"view":{"turn":-22,"pitch":43,"exag":6,"sat":true,"speed":1},"lines":[{"name":"Dunwich","colour":"#37e5c0","points":[{"lon":153.403497,"lat":-27.492814,"depth":14,"name":"One Mile"},{"lon":153.407409,"lat":-27.490508,"depth":20,"name":"Yuli-Moopi"},{"lon":153.409037,"lat":-27.491724,"depth":20,"name":""},{"lon":153.408407,"lat":-27.498101,"depth":22,"name":"Mallon Street Park & Ride"},{"lon":153.407309,"lat":-27.499856,"depth":22,"name":""},{"lon":153.406054,"lat":-27.500932,"depth":22,"name":"QUAMPI"},{"lon":153.402633,"lat":-27.502182,"depth":25,"name":"Junner Street"},{"lon":153.401462,"lat":-27.499841,"depth":23,"name":""},{"lon":153.401094,"lat":-27.498194,"depth":22,"name":"Sandy Screen"},{"lon":153.401616,"lat":-27.495102,"depth":19,"name":""}],"loop":true}]};
function openStation(s){
 const url=SW.stationUrl(s);
 $('modal').classList.add('station');
 show('<h2>'+s.name+' · Sandworm</h2><p>Local concept model. The map pin uses a route node. <a href="'+url+'" target="_blank" rel="noopener">Open full viewer ↗</a></p><iframe title="'+s.name+' 3D station" id="stationStage" src="'+url+'" allowfullscreen></iframe>');
}
$('modal').addEventListener('close',()=>{$('stationStage')?.remove();$('modal').classList.remove('station')});
function connections(){
 const url=route?SW.studio(route):null;
 show('<h2>Sandworm · Gumpi</h2><p>Explore a station in its original 3D viewer. Each cutaway has its own local height reference. The island pins show approximate route nodes.</p>'+
 SW.stations.map(s=>'<button class="choice" data-station="'+s.key+'">'+s.name+' · 3D station ↗<small>'+(s.key==='one'?'Yabby Street and the ferry landing':'Government concept and rail connection')+'</small></button>').join('')+
 '<div class="outlineActions"><button class="primary" id="showLayer">'+(overlay?'Hide layer':'Show on map')+'</button><button id="seeRoute">Dunwich loop</button><button id="readRoute">Import route</button></div>'+
 (route?'<h3>'+escape(route.title)+'</h3><p>'+route.lines.length+' lines. Dashed lines show the surface trace. Depth labels use the route file. </p><button id="saveRoute">Tunnel Studio JSON</button> '+(url?'<a class="action" href="'+url+'" target="_blank" rel="noopener">Edit in Tunnel Studio ↗</a>':'Use the JSON download for this large route.'):'<p>Open the example loop or import a Tunnel Studio v2 JSON. Your club layouts stay in place.</p>')+
 '<p class="small">Export island includes the venues and route. To bring back edits from Tunnel Studio, download its JSON and choose Import route here.</p>');
 for(const b of $('body').querySelectorAll('[data-station]'))b.onclick=()=>openStation(SW.stations.find(s=>s.key===b.dataset.station));
 bind('showLayer',()=>{overlay=!overlay;persist();close();if(overlay)overview(false);else refresh()});
 bind('seeRoute',()=>{if(route&&!confirm('Replace the current route layer with the Dunwich example?'))return;route=clone(loop);overlay=true;persist();close();overview(false)});
 bind('readRoute',()=>{close();$('file').click()});
 if(route)bind('saveRoute',()=>saveJSON(route,'Sandworm-route.json'));
}
bind('connections',connections);
function testEvent(){
 const a=M.stats(d,'Sport'),b=M.stats(d,'Cinema'),n=d.guests;
 const checks=s=>s.issues.map(x=>'<li>'+escape(x[2])+'</li>').join('')||'<li>No footprint clashes in this session.</li>';
 const count=d.items.filter(t=>!t.shared&&t.use!=='Both').length;
 const summary=d.items.filter(t=>t.shared).map(t=>{
  const setup=Sports.layout(t);
  const games=Object.keys(Sports.rigs).filter(rig=>rig!=='clear'&&Sports.layout({...t,rig}).fits);
  return '<h3>'+escape(t.name)+' · '+areaText(t.w*t.h)+'</h3><p>'+games.length+' alternate formats fit the same sand with '+(t.space??1.5)+' m per side. '+games.map(k=>Sports.rigs[k][0]).join(', ')+'.</p><p>'+(!setup.count?'Check the selected format.':'Pack down '+setup.count+' × '+setup.name+' before the film. '+setup.gear+'.')+' The sand and any earthworks stay put.</p>';
 }).join('');
 show('<h2>From sand to screen</h2><p>'+escape(d.name)+' · '+n+' guests · '+areaText(a.land)+'</p><h3>Sport session</h3><p>'+a.capacity+' player places. '+(a.capacity?Math.ceil(n/a.capacity)+' rounds if everybody plays once.':'Add playing spaces to estimate rounds.')+'</p><ul>'+checks(a)+'</ul>'+
 summary+'<h3>Changeover</h3><p>'+count+' session pieces leave or enter. Shared pads, level areas and permanent structures remain.</p><h3>Film session</h3><p>'+
 (b.list.some(t=>t.kind==='screen')?'Screen on site. ':'No screen on site. ')+b.seats+' potential chair positions. '+(b.seats<n?(n-b.seats)+' guests still need space.':'Check accessible positions and aisles before inviting guests.')+'</p><ul>'+checks(b)+'</ul><p class="small">Chair grid uses 0.65 × 1.1 m per position, rounded down in both directions. Player places are editable. Counts include all drawn pieces even if they clash. These are layout tests, not certified capacities.</p>');
}
// World coordinates remain in metres. Only the camera and basemap use pixels.
const world=([x,y])=>[(x-W/2)/scale+at[0],(y-H/2)/scale+at[1]];
const screen=([x,y])=>[(x-at[0])*scale+W/2,(y-at[1])*scale+H/2];
const bounds=poly=>{const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]};
function fit(pts=M.extent(d)){
 const [l,t,r,b]=bounds(pts);at=[(r+l)/2,(b+t)/2];scale=Math.min((W-58)/Math.max(48,r-l),(H-90)/Math.max(48,b-t),65);camera();
}
function reveal(t,focus=false){
 if(three){if(focus)engine.focus(t);return}
 const [x,y]=screen([t.x,t.y]);if(focus||x<0||y<0||x>W||y>H){at=[t.x,t.y];camera()}
}
function zoom(f,p=[W/2,H/2]){
 const before=world(p);scale=Math.max(Math.min(W,H)/48000,Math.min(100,scale*f));
 const after=world(p);at=at.map((v,i)=>v+before[i]-after[i]);camera();followZoom(f);
}
function camera(){
 clearTimeout(timer);request++;draw();
 if(aerial&&!three&&(wide||!d.sea||showOriginal||op==='pick'||pending))timer=setTimeout(loadMap,180);
}
function loadMap(){
 const id=request;
 // EPSG:3857 dynamic orthoimage for the visible area plus a panning margin.
 const f=M.frame(d.lon,d.lat), factor=1.28;
 const proj=([x,y])=>[x*111319.49079327357,6378137*Math.log(Math.tan(Math.PI/4+y*Math.PI/360))];
 const p=world([W*(1-factor)/2,H*(1-factor)/2]),q=world([W*(1+factor)/2,H*(1+factor)/2]);
 const box=[...proj(f.ll([p[0],q[1]])),...proj(f.ll([q[0],p[1]]))].map(n=>n.toFixed(2)).join(',');
 const img=new Image(), ratio=Math.min(1.75,2048/Math.max(W,H));
 $('load').textContent='QLD terrain · Loading aerial…';
 img.onload=()=>{if(id===request){photo={img,p,q,origin:[d.lon,d.lat]};$('load').textContent='© State of Queensland · Planet';draw()}};
 img.onerror=()=>{if(id===request){photo=null;$('load').textContent='Aerial unavailable · Terrain and grid';draw()}};
 img.src='https://spatial-img.information.qld.gov.au/arcgis/rest/services/Basemaps/LatestStateProgram_AllUsers/ImageServer/exportImage?bbox='+box+'&bboxSR=3857&imageSR=3857&size='+Math.round(W*ratio)+','+Math.round(H*ratio)+'&adjustAspectRatio=false&format=jpg&f=image';
}
function path(p,closed=true){
 ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(closed)ctx.closePath();
}
function line(p,color,w=1){path(p,false);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
function badge(msg,x,y,fill='#102f40ee'){
 ctx.font='600 12px Segoe UI, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=ctx.measureText(msg).width+16;
 ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x-w/2,y-11,w,22,5);ctx.fill();ctx.fillStyle='white';ctx.fillText(msg,x,y);
}
function paintPiece(t,i){
 const [x,y]=screen([t.x,t.y]),w=t.w*scale,h=t.h*scale,k=t.kind,sel=i===selected;
 const bad=!(t.shared&&d.scene==='Cinema')&&(st.issues.some(([piece])=>piece===t)||st.list.some(u=>u!==t&&M.overlaps(M.rect(t,t.pad),M.rect(u,u.pad))));
 const edge=bad?'#ff503d':sel?'#ffffff':'#173d46';
 ctx.save();ctx.translate(x,y);ctx.rotate(t.a*Math.PI/180);
 if(t.pad){
  const a=t.pad*scale;ctx.setLineDash([5,3]);ctx.strokeStyle=bad?'#ff6048':'#fff';ctx.lineWidth=1.5;ctx.fillStyle=bad?'#fc68453b':'#fff6c738';ctx.fillRect(-w/2-a,-h/2-a,w+2*a,h+2*a);ctx.strokeRect(-w/2-a,-h/2-a,w+2*a,h+2*a);ctx.setLineDash([]);
 }
 ctx.shadowColor='#071f2877';ctx.shadowOffsetY=3;ctx.shadowBlur=5;
 ctx.fillStyle=palette[k];ctx.fillRect(-w/2,-h/2,w,h);ctx.shadowColor='transparent';
 ctx.lineWidth=sel?3:bad?2.5:1.3;ctx.strokeStyle=edge;ctx.strokeRect(-w/2,-h/2,w,h);
 ctx.save();ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();
 if(t.shared){
  if(d.scene==='Sport'){
   const game=Sports.layout(t);
   for(const field of game.courts){
    ctx.save();ctx.translate(field.x*scale,field.y*scale);ctx.rotate(field.a*Math.PI/180);
    const u=field.w*scale,v=field.h*scale;ctx.lineWidth=1.8;ctx.strokeStyle=game.fits?'#fff':'#e84c2c';ctx.strokeRect(-u/2+1,-v/2+1,u-2,v-2);
    if(game.type==='net')line([[0,-v/2],[0,v/2]],'#193e47',2);
    if(game.type==='goals')for(const dir of [-1,1])line([[dir*(u/2-2),-v/6],[dir*(u/2-2),v/6]],'#e8673a',4);
    if(game.type==='cricket')line([[-u*.28,0],[u*.28,0]],'#ad8554',5);
    ctx.restore();
   }
  }
 }else if(k==='court'||k==='field'||k==='sand'){
  ctx.fillStyle='#ad793133';for(let j=0;j<Math.min(w*h/18,1300);j++)ctx.fillRect(((j*.71823)%1-.5)*w,((j*.3798)%1-.5)*h,1,1);
  ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.strokeRect(-w*.47,-h*.45,w*.94,h*.9);
  line([[0,-h/2],[0,h/2]],'#193e47',2);
  if(k==='field'){ctx.beginPath();ctx.arc(0,0,h*.19,0,Math.PI*2);ctx.strokeStyle='white';ctx.stroke()}
  if(k==='court'&&w>25)for(let j=0;j<Math.min(t.cap,10);j++){
   ctx.beginPath();ctx.arc(w*(j%2?1:-1)*(.15+.13*(j%3)),h*((j*3%7)-3)*.09,Math.min(5,scale*.48),0,7);
   ctx.fillStyle=j%2?'#007b82':'#e85532';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();
  }
 }else if(k==='seats'){
  ctx.fillStyle='#21536a';
  const pitch=Math.max(3,scale*.65);
  for(let a=0;a<Math.min(160,Math.floor(w/pitch));a++)for(let b=0;b<Math.min(120,Math.floor(h/(pitch*1.1/.65)));b++)ctx.fillRect(-w/2+(a+.1)*pitch,-h/2+(b*1.1/.65+.25)*pitch,pitch*.75,pitch*.85);
 }else if(k==='shade'||k==='house'||k==='shed'||k==='food'){
  line([[-w/2,-h/2],[0,0],[w/2,-h/2]],'#19353766',1.5);
  line([[-w/2,h/2],[0,0],[w/2,h/2]],'#19353766',1.5);
  line([[-w/2,0],[w/2,0]],'#fff7',2);
 }else if(k==='tree'){ctx.beginPath();ctx.arc(0,0,Math.min(w,h)*.45,0,7);ctx.fillStyle='#217357';ctx.fill()}
 else if(k==='exclude')for(let a=-w/2-h;a<w/2;a+=9)line([[a,h/2],[a+h,-h/2]],'#b3392b',2);
 ctx.restore();
 if(k==='screen')line([[-5,h/2+5],[0,h/2+12],[5,h/2+5]],'#67fff2',3);
 if(sel){ctx.fillStyle='#fff';for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]])ctx.fillRect(a*w/2-3,b*h/2-3,6,6)}
 ctx.restore();
 if(!sel&&scale>1.6){
  ctx.fillStyle=bad?'#ba2b1a':'#122f41';ctx.beginPath();ctx.arc(x,y,9,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 10px Segoe UI';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,x,y);
 }
}
// Instant shaded relief while aerial tiles load, including offline use.
let relief=null;
function reliefMap(){
 if(!land.spacing||scale>2||op==='pick'||land.sea)return;
 const span=W/scale,rise=H/scale;
 if(!relief||relief.lon!==d.lon||relief.lat!==d.lat||scale/relief.scale<.76||scale/relief.scale>1.65||
   Math.abs(at[0]-relief.x)+span/2>relief.w/2||Math.abs(at[1]-relief.z)+rise/2>relief.h/2){
  const w=span*1.5,h=rise*1.5,img=document.createElement('canvas');
  const nx=img.width=Math.max(64,Math.min(560,Math.round(W*.56))),ny=img.height=Math.max(64,Math.round(nx*h/w));
  const g=img.getContext('2d'),field=g.createImageData(nx,ny),data=field.data;
  const dx=w/nx,dz=h/ny,last=new Float32Array(nx);
  let left=0;
  for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++,k+=4){
   const y=land.natural(at[0]-w/2+(i+.5)*dx,at[1]-h/2+(j+.5)*dz);
   const shade=Land.clamp(((j?y-last[i]:0)/dz+(i?y-left:0)/dx)*125,-58,55);
   const t=Math.min(1,Math.abs(y)/75);
   if(y<0){data[k]=23-12*t;data[k+1]=120-65*t;data[k+2]=136-51*t}
   else if(y<1.8){data[k]=210;data[k+1]=201;data[k+2]=157}
   else{data[k]=103+shade-32*t;data[k+1]=156+shade-32*t;data[k+2]=118+shade-25*t}
   data[k+3]=255;last[i]=left=y;
  }
  g.putImageData(field,0,0);relief={img,lon:d.lon,lat:d.lat,scale,x:at[0],z:at[1],w,h};
 }
 const [x,y]=screen([relief.x-relief.w/2,relief.z-relief.h/2]);
 ctx.drawImage(relief.img,x,y,relief.w*scale,relief.h*scale);
}
function draw(){
 if(!W||!st)return;markers=[];
 const ratio=canvas.width/W;ctx.setTransform(ratio,0,0,ratio,0,0);
 if(three){drawThree();return}radar.hidden=true;
 ctx.fillStyle='#34535a';ctx.fillRect(0,0,W,H);reliefMap();
 if(land.sea&&!wide&&op!=='pick'&&!pending){ctx.fillStyle='#117d91';ctx.fillRect(0,0,W,H);$('load').textContent='Imagined sea'}
 else if(aerial&&photo&&photo.origin[0]===d.lon&&photo.origin[1]===d.lat){
  const [x,y]=screen(photo.p),[x1,y1]=screen(photo.q);ctx.drawImage(photo.img,x,y,x1-x,y1-y);
  ctx.fillStyle=d.scene==='Cinema'?'#09213988':'#12343840';ctx.fillRect(0,0,W,H);
 }
 const unit=[.5,1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000].find(n=>n*scale>=21)||20000;
 if(grid){
  const [x,y]=screen([0,0]),s=scale*unit;
  ctx.beginPath();for(let a=x%s;a<W;a+=s){ctx.moveTo(a,0);ctx.lineTo(a,H)}
  for(let a=y%s;a<H;a+=s){ctx.moveTo(0,a);ctx.lineTo(W,a)}
  ctx.strokeStyle='#ffffff2b';ctx.lineWidth=1;ctx.stroke();
 }
 const frame=M.frame(d.lon,d.lat);
 if(op==='pick'){
  sandySites.forEach(([name,,x,y],i)=>{
   const p=screen(frame.xy([x,y]));if(scale<.22&&i===1)return;
   if(scale<.05){
    const town=sandySites[i][1],side=i===3?1:-1;
    const xLabel=Math.max(53,Math.min(W-71,p[0]+side*60));
    const yLabel=Math.max(16,p[1]+(i===3?16:0));
    line([p,[xLabel,yLabel]],'#fff',1.5);
    ctx.beginPath();ctx.arc(p[0],p[1],4,0,7);ctx.fillStyle='#ffcf57';ctx.fill();
    badge(town,xLabel,yLabel);
   }else badge(name,p[0],p[1]);
  });
 }else{
  if(M.mode(d)!=='free'&&!op&&d.base>=0&&(d.drawn||d.base!==0))for(const ring of sandySites[d.base][6]){
   ctx.setLineDash([9,4]);path(ring.map(frame.xy).map(screen));ctx.strokeStyle='#91e9ff';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
  }
  if(M.mode(d)!=='free'&&!op){
   const test=M.mode(d)==='test';
   ctx.setLineDash(test?[]:[9,6]);line([...d.poly,d.poly[0]].map(screen),test?'#ffe486':'#b0ffef',2.3);ctx.setLineDash([]);
  }
  if(!showOriginal&&!pending&&(!wide||scale>.18)){
  for(const {t} of land.forms)drawForm(t);
  paintNeighbours();
  for(const pad of land.pads)padPreview(pad.t);
  for(const shared of [true,false])d.items.forEach((t,i)=>{if(!!t.shared===shared&&active(t)&&i!==selected&&!M.terrain(t))paintPiece(t,i)});
  if(current()&&active(current())){
   const t=current();if(!M.terrain(t))paintPiece(t,selected);const [x,y]=screen([t.x,t.y]);
   const top=bounds(M.rect(t).map(screen))[1];
   if(x>=0&&x<W&&y>=0&&y<H)badge(t.name.slice(0,19)+' · '+t.w+' × '+t.h+' m',Math.max(93,Math.min(W-97,x)),Math.max(19,top-19));
  }
 }
 }
 if(op!=='pick'&&!pending)drawAtlas();
 previewStamp();handleOverlay(current());if(drag?.kind==='level')padPreview(drag.box);
 if(points.length){
  const pp=points.map(screen);path(pp,op==='outline'&&pp.length>2);ctx.fillStyle='#05c9a133';if(op==='outline')ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle='#67fff2';ctx.stroke();
  pp.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,op==='outline'?7:4,0,7);ctx.fillStyle='white';ctx.fill();
   if(i)badge(round(M.dist(points[i-1],points[i]))+' m',(x+pp[i-1][0])/2,(y+pp[i-1][1])/2)});
 }
 if(pending&&op==='outline'&&!points.length){
  for(const colour of ['#0d3940','white']){
   const width=colour==='white'?2:5;
   line([[W/2-12,H/2],[W/2+12,H/2]],colour,width);
   line([[W/2,H/2-12],[W/2,H/2+12]],colour,width);
  }
  badge('Starting pin',W/2,H/2+31);
 }
 const len=unit*(unit*scale<43?2:1);
 line([[15,H-24],[15,H-18],[15+len*scale,H-18],[15+len*scale,H-24]],'#082837',5);
 line([[15,H-24],[15,H-18],[15+len*scale,H-18],[15+len*scale,H-24]],'white',2);
 badge((len>=1000?len/1000+' km':len+' m')+(grid?' · grid '+unit+' m':''),70,H-38);
 badge('↑ N',W-31,H-48);
}
function resize(){
 const {width,height}=canvas.getBoundingClientRect(),r=Math.min(window.devicePixelRatio||1,2),initial=!W;
 W=width;H=height;canvas.width=Math.round(W*r);canvas.height=Math.round(H*r);
 if(initial)fit();else camera();
}
function guideLabel(){
 if(d.drawn)return 'Your sketch';
 if(d.base<0)return 'Example frame around the pin';
 return d.base===0?'Mapped parcel · '+d.lot:'Rough site sketch · Not surveyed';
}
bind('boundary',()=>{
 stopTool();levelDraw=false;
 show('<h2>Build your way</h2><p>'+escape(d.place)+' · '+escape(guideLabel())+'. You can build on either side of any line.</p>'+
 [['free','Free build','Hide the lines. Place pieces anywhere.'],['guide','Show a guide','Dashed outline only. No edge checks.'],['test','Test the outline','Highlight pieces that cross the yellow line. Keep editing freely.']].map(([id,label,info])=>'<button class="choice" data-mode="'+id+'" aria-pressed="'+(M.mode(d)===id)+'">'+label+'<small>'+info+'</small></button>').join('')+
 '<div class="outlineActions"><button id="redraw">Draw a new guide</button><button id="reshape">Move corners</button>'+(d.drawn&&d.base>=0?'<button id="resetGuide">Original guide</button>':'')+'</div>');
 for(const b of $('body').querySelectorAll('[data-mode]'))b.onclick=()=>{
  close();update(()=>d.mode=b.dataset.mode);
  if(d.mode!=='free')$('fit').click();
 };
 function start(edit){
  close();showOriginal=false;beginPlan();selected=-1;op='outline';points=edit?clone(d.poly):[];
  if(edit)fit(points);
  refresh();promptTool();
 }
 bind('redraw',()=>start(false));bind('reshape',()=>start(true));
 if($('resetGuide'))bind('resetGuide',()=>{close();update(()=>{d.poly=clone(initialSite(d.base).poly);d.drawn=false;d.mode='guide'});$('fit').click()});
});
function stopTool(){op='';$('pop').classList.remove('active');for(const b of $('landTray').children)b.classList.remove('active');$('shift').classList.remove('active');pending=null;points=[];$('prompt').hidden=true;navUi();draw()}
function promptTool(){
 navUi();
 $('prompt').style.top=op==='pick'?'auto':'';
 $('prompt').style.bottom=op==='pick'?'65px':'';
 $('pinHere').hidden=!(pending&&op==='outline'&&!points.length);
 $('prompt').hidden=false;$('finish').hidden=op==='pick'||!!pending&&!points.length;$('back').hidden=!points.length;
 $('finish').disabled=op==='outline'&&points.length<3;
 $('finish').textContent=op==='measure'?'Done':'Finish';
 $('prompt').querySelector('span').textContent=op==='pick'?'Tap to zoom in. Tap your starting spot when close.':op==='outline'?(pending&&!points.length?'Pan to place the pin or tap to draw · ':'Tap to add, drag to move · ' )+points.length+' points · '+areaText(M.area(points)):'Tap points · '+round(points.reduce((a,p,i)=>a+(i?M.dist(points[i-1],p):0),0))+' m total';
 draw();
}
function registerSite(){
 const {base,place,town,lon,lat,lot,poly,drawn}=d;
 if(!customSites.some(s=>s.place===place&&s.lon===lon&&s.lat===lat&&JSON.stringify(s.poly)===JSON.stringify(poly)))customSites.push(clone({base,place,town,lon,lat,lot,poly,drawn}));
}
function startMap(){
 stopTool();levelDraw=false;showOriginal=false;beginPlan();
 show('<h2>Map your own site</h2><p>Name the ground, then tap the aerial map to zoom in. Build from a single pin or draw an optional guide. You can also enter a known island location.</p><label>Site name<input id="pin" maxlength="52" placeholder="My second Dunwich idea"></label><label>Town or area<input id="town" maxlength="46" value="'+escape(d.town)+'"></label><div class="row"><label>Latitude<input id="lat" type="number" step="any" placeholder="-27.50235"></label><label>Longitude<input id="lon" type="number" step="any" placeholder="153.40450"></label></div><label><input id="bring" type="checkbox" style="width:auto"> Bring the current layout</label><div class="row"><button id="here">Use map centre</button><button id="pick" class="primary">Find on island</button></div><p id="err"></p>');
 function start(here){
  const loc=$('lat').value||$('lon').value?[+$('lon').value,+$('lat').value]:null;
  if(loc&&!onIsland(loc)){$('err').textContent='Enter both island coordinates, longitude around 153.4 and latitude around -27.5.';return}
  const place=$('pin').value.trim();
  if(!place){$('err').textContent='Give this site a name first.';return}
  pending={place,town:$('town').value.trim()||'Minjerribah',bring:$('bring').checked};close();points=[];
  op='pick';if(loc||here)return focusPin(loc?M.frame(d.lon,d.lat).xy(loc):at,here&&!loc);
  at=M.frame(d.lon,d.lat).xy([153.455,-27.56]);scale=Math.min(H/45000,W/24000);camera();promptTool();
 }
 bind('pick',()=>start(false));bind('here',()=>start(true));
}
const onIsland=([x,y])=>x>=153.3&&x<=153.65&&y>=-27.8&&y<=-27.3;
function focusPin(p,keep=false){
 if(!onIsland(M.frame(d.lon,d.lat).ll(p)))return alert('Pick a location closer to North Stradbroke Island.');
 at=p;if(!keep)scale=Math.min(W,H)/190;op='outline';camera();promptTool();
}
bind('pinHere',()=>{
 if(!pending||points.length)return;
 const [lon,lat]=M.frame(d.lon,d.lat).ll(at);
 if(!onIsland([lon,lat]))return alert('Choose a starting pin near Minjerribah.');
 const {place,town,bring}=pending;
 saveCopy();useSite({base:-1,place,town,lon,lat,lot:'',drawn:false,poly:[[-45,-35],[45,-35],[45,35],[-45,35]]},bring);
 registerSite();persist();switchView(true);
});
function finish(){
 if(op!=='outline')return stopTool();
 if(!M.validPoly(points))return alert('Draw an outline without crossing edges or duplicate points.');
 const [l,t,r,b]=bounds(points);
 if(Math.max(r-l,b-t)>2600)return alert('Zoom closer. Outline a complex up to 2.6 km across.');
 const f=M.frame(d.lon,d.lat);
 const [lon,lat]=f.ll([(l+r)/2,(t+b)/2]);
 if(!onIsland([lon,lat]))return alert('Choose a site near Minjerribah.');
 if(!pending&&points.some(p=>p.some(v=>Math.abs(v)>3000)))return alert('Use Map a site to work this far from the current site.');
 saveCopy();checkpoint();
 if(pending){
  const {place,town,bring}=pending;
  const origin=M.frame(lon,lat),poly=points.map(p=>origin.xy(f.ll(p)));
  const prev=d;d=design({base:-1,place,town,lon,lat,lot:'',drawn:true,poly});
  if(bring){d.items=prev.items;d.guests=prev.guests;d.scene=prev.scene}
 }else{d.poly=clone(points);d.drawn=true}
 d.mode='guide';if(pending)registerSite();stopTool();changed(true);
}
const pixel=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
// Both cameras operate on the original plan and the same undo stack.
let engine,three=false,land,showOriginal=false,dirty=true,handles=[],cameraReset=true,levelDraw=false,renderPending=false,stagedMove=false;
function terrainChanged(){
 land=Land.model(neighbours.length?{...d,items:[...d.items,...neighbours]}:d,showOriginal);dirty=true;
}
let navigation='build',spaceHeld=false;
const radar=$('radar'),navMap=radar.getContext('2d');
let radarScale=1,radarDrag=false;
function navUi(){
 const effective=spaceHeld?'pan':navigation;
 $('navTools').hidden=!!pending||['outline','measure','pick'].includes(op)||!!(three&&engine.eye());
 for(const [id,key] of [['selectTool','build'],['panTool','pan'],['orbitTool','orbit']])
  $(id).setAttribute('aria-pressed',String(effective===key));
 canvas.style.cursor=spaceHeld?'grab':op||levelDraw?'crosshair':'grab';
 $('viewTip').textContent=tiltHint();
}
function setNavigation(tool){
 engine?.exit();stopTool();levelDraw=false;
 navigation=tool;pieceTools();draw();canvas.focus({preventScroll:true});
}
bind('selectTool',()=>setNavigation('build'));
bind('panTool',()=>setNavigation(navigation==='pan'?'build':'pan'));
bind('orbitTool',()=>setNavigation(navigation==='orbit'?'build':'orbit'));
function releasePan(){
 if(spaceHeld){spaceHeld=false;navUi()}
}
window.addEventListener('keyup',e=>{if(e.code==='Space')releasePan()});
window.addEventListener('blur',releasePan);
function drawRadar(){
 radar.hidden=!three||engine.eye();
 if(radar.hidden)return;
 const {x,z,yaw,distance}=engine.pose(),g=navMap;
 if(!radarDrag){
  const radius=Math.max(105,Math.abs(x)*.85,Math.abs(z)*1.2,...M.extent(d).map(([a,b])=>Math.max(Math.abs(a)*.85,Math.abs(b)*1.2)));
  radarScale=44/radius;
 }
 const xy=([u,v])=>[68+u*radarScale,48+v*radarScale];
 g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,136,96);
 g.strokeStyle='#9feced30';g.lineWidth=.6;g.beginPath();
 for(let j=-5;j<=5;j++){g.moveTo(68+j*16,0);g.lineTo(68+j*16,96);g.moveTo(0,48+j*16);g.lineTo(136,48+j*16)}g.stroke();
 function shape(points,fill,stroke){
  g.beginPath();points.forEach(p=>g.lineTo(...xy(p)));g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.stroke()}
 }
 if(M.mode(d)!=='free')shape(d.poly,null,'#9de5d8');
 if(!showOriginal)for(const t of d.items.filter(active)){
  if(t.kind==='grade')continue;
  if(t.kind==='landform'){
   g.beginPath();g.ellipse(...xy([t.x,t.y]),t.w*radarScale/2,t.h*radarScale/2,t.a*Math.PI/180,0,7);
   g.fillStyle=t.lift>0?'#dfce92aa':'#49aac9';g.fill();
  }else shape(M.rect(t),palette[t.kind]||'#fff');
 }
 g.fillStyle='white';g.font='bold 11px Segoe UI';g.fillText('↑ N',6,14);
 const [u,v]=xy([x,z]);g.translate(u,v);g.rotate(-yaw);
 g.beginPath();g.moveTo(0,0);const r=Math.min(48,Math.max(14,distance*radarScale));
 g.lineTo(-r*.64,-r);g.lineTo(r*.64,-r);g.closePath();g.fillStyle='#86fff96b';g.fill();
 g.beginPath();g.arc(0,0,4,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle='#013947';g.lineWidth=2;g.stroke();
}
function radarMove(e){
 const r=radar.getBoundingClientRect();
 engine.relocate([((e.clientX-r.left)/r.width-.5)*136/radarScale,((e.clientY-r.top)/r.height-.5)*96/radarScale]);
 draw();
}
radar.onpointerdown=e=>{radar.setPointerCapture(e.pointerId);radarDrag=true;radarMove(e)};
radar.onpointermove=e=>{if(radarDrag)radarMove(e)};
radar.onpointerup=radar.onpointercancel=()=>{radarDrag=false;draw()};
function switchView(on,reset=false){
 if(on&&!engine){
  try{engine=clubScene($('terrain'),()=>{schedule()})}
  catch(err){console.error(err);show('<h2>3D needs WebGL</h2><p>This browser could not start WebGL. Open this link in a hardware-accelerated browser. You can keep editing the same plan here.</p>');on=false}
 }
 const was3D=three;if(on)wide=false;
 if(!on&&was3D){at=engine.centre();scale=engine.pose().scale}
 if(!on&&navigation==='orbit')navigation='build';
 three=on;$('shift').classList.remove('active');op='';points=[];pending=null;$('prompt').hidden=true;levelDraw=false;
 document.body.classList.toggle('in3d',three);
 $('terrain').hidden=!three;$('three').classList.toggle('active',three);$('plan').classList.toggle('active',!three);
 dirty=true;engine?.exit();
 if(three){
  request++;clearTimeout(timer);cameraReset=reset;
  if(!reset&&!was3D){engine.resize(W,H);engine.relocate(at,scale)}
 }else camera();
 refresh();
}
function beginPlan(){if(three)switchView(false)}
function schedule(){if(renderPending)return;renderPending=true;requestAnimationFrame(()=>{renderPending=false;draw()})}
function project(p){return three?engine.project(p):screen(p)}
function fromPixel(p){return three?engine.worldAt(p):world(p)}
function handleOverlay(t){
 handles=[];if(wide&&scale<.3)return;
 if(!t||op||three&&!engine.contains([t.x,t.y],Math.hypot(t.w,t.h)/2)||navigation!=='build'||levelDraw||showOriginal||!active(t)||three&&engine.eye())return;
 const corners=M.rect(t).map(project);
 if(three&&corners.some(p=>p[2]>1||p[2]<-1))return;
 const c=project([t.x,t.y]),m=project(M.turn([0,-t.h/2],t.a).map((n,i)=>n+(i?t.y:t.x)));
 const len=Math.max(.1,M.dist(m,c)),rot=[m[0]+(m[0]-c[0])/len*36,m[1]+(m[1]-c[1])/len*36];
 line([...corners,corners[0]],'#012e3c',4);line([...corners,corners[0]],'#67ffde',2);
 line([m,rot],'#fff',2);
 [...corners,rot].forEach(([x,y],i)=>{
  const spin=i===4;handles.push({p:[x,y],i});
  ctx.beginPath();ctx.arc(x,y,spin?13:6.5,0,7);ctx.fillStyle=spin?'#ffce56':'white';ctx.fill();ctx.strokeStyle='#064759';ctx.lineWidth=2;ctx.stroke();
  if(spin){ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 17px Segoe UI';ctx.fillStyle='#113644';ctx.fillText('↻',x,y)}
 });
 if(drag?.kind==='resize'||drag?.kind==='rotate'||drag?.kind==='move')badge(t.w+' × '+t.h+' m   '+t.a+'°',c[0],c[1]);
}
function outline3(t,color,offset=.18,dash=false){
 const ring=Array.isArray(t)?t:M.rect(t),ps=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],n=Math.min(120,Math.ceil(M.dist(a,b)/1.5));
  for(let j=0;j<n;j++){
   const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
   ps.push(engine.project([x,z],land.ground(x,z)+offset));
  }
 }
 if(!ps.length)return;
 if(dash)ctx.setLineDash([6,5]);
 ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=2;
 ps.forEach((a,i)=>{
  const b=ps[(i+1)%ps.length];
  if(a[2]>1||a[2]<-1||b[2]>1||b[2]<-1)return;
  ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);
 });
 ctx.stroke();ctx.setLineDash([]);
}
function drawThree(){
 ctx.clearRect(0,0,W,H);engine.resize(W,H);
 if(dirty){
  engine.sync(d,land,[...d.items,...neighbours].filter(active),Sports.layout,palette,aerial,grid,showOriginal);dirty=false;
 }
 if(cameraReset){engine.focus(null);cameraReset=false}
 engine.render();drawRadar();
 const [cx,cz]=engine.centre(),spacing=land.spacing?.(cx,cz);
 $('load').textContent=(engine.photo()&&aerial?'© Queensland · Planet · ':'')+(land.sea?'Imagined sea':land.measured?(spacing?'DEM · '+spacing+' m grid':'Outside elevation grid'):'Model slope');
 if(!engine.eye()){
  drawAtlas();
  if(M.mode(d)!=='free')outline3(d.poly,M.mode(d)==='test'?'#ffe68a':'#b0ffef',.18,M.mode(d)==='guide');
  if(!showOriginal){
   for(const pad of land.pads)if(engine.contains([pad.t.x,pad.t.y]))outline3(pad.t,'#7bfbe2',.18,true);
   for(const [t] of st.issues)if(engine.contains([t.x,t.y]))outline3(M.rect(t,t.pad),'#ff6748',.26,true);
   if(current()&&active(current())&&current().pad&&engine.contains([current().x,current().y]))outline3(M.rect(current(),current().pad),'#fff9',.2,true);
  }
 }
 previewStamp();handleOverlay(current());
 if(levelDraw&&drag?.kind==='level')outline3(drag.box,'white');
}
// Reusable terrain and cinema pieces can be dropped at any map pin.
const formTypes=[['Sand island',68,48,2,.64],['Dune',28,11,3,.08],['Hollow',22,18,-2,.3]];
let formIndex=0,hover=null;
function formAt(x,y){
 const [name,w,h,lift,crown]=formTypes[formIndex];
 return {name,kind:'landform',w,h,lift,crown,use:'Both',x,y,a:0,cap:0,pad:0};
}
function drawForm(t){
 const [x,y]=screen([t.x,t.y]),raised=t.lift>=0;
 ctx.save();ctx.translate(x,y);ctx.rotate(t.a*Math.PI/180);ctx.scale(t.w*scale/2,t.h*scale/2);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(t.crown,raised?(t.lift>2.8?'#a6ce84ee':'#f6d18ff2'):'#103f67cf');
 g.addColorStop(.94,raised?'#ffe7becc':'#379ab29c');g.addColorStop(1,'#8cfff3aa');
 ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();ctx.restore();
}
function arm(tool){
 navigation='build';
 const cancel=op===tool&&(tool!=='form'||$('landTray').querySelector('.active')?.dataset.form===String(formIndex));
 stopTool();levelDraw=false;showOriginal=false;engine?.exit();hover=null;
 if(!cancel){op=tool;selected=-1}
 refresh();
}
function stamp(p){
 if(!d.sea&&Math.max(...p.map(Math.abs))>2600){
  const tool=op;const spot=pinAt(p);if(!spot)return;p=spot;op=tool;
 }
 const [x,y]=p.map(round),cinema=op==='pop';
 if(Math.max(Math.abs(x),Math.abs(y))>2980)return alert('Add another map pin for an idea this far away.');
 if(d.items.length+(cinema?2:1)>500)return alert('Save another layout to add more pieces.');
 checkpoint();stopTool();
 if(cinema){
  d.scene=group='Cinema';displayParts();
  const seats=piece('Cinema',2,x,round(y+8)),screen=piece('Cinema',0,x,round(y-8));
  seats.w=15;seats.h=8.8;screen.w=10;
  d.items.push(screen,seats);
 }else d.items.push(formAt(x,y));
 selected=d.items.length-1;changed();
}
function previewStamp(){
 if(!hover||!['pop','form'].includes(op)||drag?.moved)return;
 const [x,y]=hover;
 const ring=pts=>{
  const q=pts.map(project);
  if(three&&q.some(p=>Math.abs(p[2])>1))return;
  path(q);ctx.fillStyle='#58ffe645';ctx.fill();ctx.strokeStyle='#d4fff3';ctx.lineWidth=2;ctx.stroke();
 };
 if(op==='form'){
  const t=formAt(x,y);
  ring(Array.from({length:60},(_,i)=>[x+t.w/2*Math.cos(i*Math.PI/30),y+t.h/2*Math.sin(i*Math.PI/30)]));
 }else for(const side of [-1,1])ring(M.rect({x,y:y+side*8,w:side>0?15:10,h:side>0?8.8:1,a:0}));
}
bind('shapes',()=>{
 const tray=$('landTray');tray.hidden=!tray.hidden;
 if(tray.hidden&&op==='form')stopTool();
 pieceTools();draw();
});
bind('fold',()=>$('shapes').click());
for(const b of $('landTray').querySelectorAll('[data-form]'))b.onclick=()=>{formIndex=+b.dataset.form;arm('form')};
bind('sea',()=>{
 stopTool();showOriginal=false;
 update(()=>{d.sea=!d.sea;if(d.sea)d.mode='free'});
 if(!three)camera();
});
bind('pop',()=>arm('pop'));bind('shift',()=>arm('shift'));
function padPreview(box){
 path(M.rect(box).map(screen));ctx.fillStyle='#78e6cf55';ctx.fill();ctx.strokeStyle='#5effbc';ctx.lineWidth=2;ctx.setLineDash([7,4]);ctx.stroke();ctx.setLineDash([]);
}
function padFor(t){return {name:'Level pad',kind:'grade',cap:0,pad:0,use:'Both',x:t.x,y:t.y,a:t.a,w:t.w,h:t.h,lift:0}}
function levelPad(t){
 const old=d.items.findIndex(p=>p.kind==='grade'&&['x','y','w','h','a'].every(k=>p[k]===t[k]));
 if(old>=0){choose(old);return}
 if(d.items.length>=500)return;
 update(()=>{d.items.push(padFor(t));selected=d.items.length-1;levelDraw=false;showOriginal=false});
}
function focus(t){
 if(!t)return;
 if(three){engine.focus(t);draw()}else{at=[t.x,t.y];scale=Math.min(W,H)*.58/Math.max(t.w,t.h,3);camera()}
}
function arrange(t){
 const screens=d.items.filter(i=>i.kind==='screen'&&i.use!=='Sport');
 if(!screens.length)return;
 const s=screens.sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))[0];
 update(()=>{t.a=round(Math.atan2(s.x-t.x,t.y-s.y)*180/Math.PI);s.a=t.a})
}
function tiltHint(){
 if(!land)return '';
 if(three&&engine.eye())return 'Back row · Click or tap to return';
 if(spaceHeld)return 'Drag to pan · Release Space to return';
 if(navigation==='pan'&&!op)return 'Pan anywhere, even over pieces · Choose Build to edit';
 if(showOriginal)return 'Original terrain · Tap Show design to return';
 if(levelDraw)return 'Drag across the ground to make a level pad';
 if(op==='shift')return 'Drag anywhere to move the whole layout · Tap Move all to finish';
 if(op==='pop')return 'Tap the centre of your cinema to drop a screen and seats';
 if(op==='form')return 'Tap to place '+formTypes[formIndex][0].toLowerCase()+' · Then stretch, turn or change its height';
 if(d.sea&&!land.forms.length)return 'Imagined sea · Choose Shape land, then Sand island and tap to place';
 if(navigation==='orbit')return 'Drag to orbit around this spot · Pan to move';
 if(wide&&!three)return 'Tap a venue to build · Drag to travel · Zoom in for detail';
 if(three)return innerWidth<761?'Drag ground to pan · Pinch to zoom · Tap mini map':'Drag ground to pan · Space + drag anywhere · Scroll to zoom';
 if(!op)return 'Drag to move · Pull a corner · Turn with ↻';
 return '';
}
function pieceTools(){
 $('shift').classList.toggle('active',op==='shift');
 $('pop').classList.toggle('active',op==='pop');
 $('shapes').classList.toggle('active',!$('landTray').hidden);
 for(const b of $('landTray').querySelectorAll('[data-form]'))b.classList.toggle('active',op==='form'&&+b.dataset.form===formIndex);
 const t=current(),e=$('pieceTools'),eye=three&&engine.eye();
 const button=(id,s)=>'<button id="'+id+'">'+s+'</button>';
 let html='';
 navUi();$('audience').disabled=!eye&&(!t||t.kind!=='seats'||!d.items.some(s=>s.kind==='screen'&&active(s)));
 $('audience').textContent=eye?'Return to 3D':'Seat view';
 $('ground').textContent=levelDraw?'Cancel levelling':'Level ground';
 $('restore').textContent=showOriginal?'Show design':'Natural ground';$('restore').classList.toggle('on',showOriginal);
 $('closeup').disabled=!t;$('closeup').textContent='Focus';
 $('ground').disabled=showOriginal||eye;
 if(t&&!op&&!showOriginal&&!eye){
  html='<b>'+escape(t.name)+'</b> '+t.w+' × '+t.h+' m';
  if(Sports.is(t)){
   const game=Sports.layout(t);
   html+='<select id="rig" aria-label="Equipment on this sand"><option value="" disabled '+(!t.shared?'selected':'')+'>Change sport</option>'+Object.entries(Sports.rigs).map(([k,v])=>'<option value="'+k+'" '+(t.rig===k?'selected':'')+'>'+v[0]+'</option>').join('')+'</select>';
   if(t.shared&&t.rig!=='clear')html+=button('one',t.one?'Fit several':'Single court');
   html+=button('flatten','Level this pad');
   if(t.shared)html+='<span class="note">'+(game.fits?(game.count?game.count+' playing area'+(game.count===1?'':'s')+' · '+game.cap+' players · ':'')+game.gear:'Too small for this setup. Needs '+game.need.join(' × ')+' m.')+' · '+areaText(t.w*t.h)+' of shared sand · '+round(land.range(t))+' m height range</span>';
  }else if(t.kind==='landform'){
   html+='<label>Height <input type="range" id="lift" min="-5" max="5" step=".1" value="'+t.lift+'"></label><label>Flat centre <input type="range" id="crown" min="0" max=".9" step=".05" value="'+t.crown+'"></label><b id="reading"></b>';
  }else if(t.kind==='grade'){
   html+='<label>Lower <input type="range" id="lift" aria-label="Raise pad" min="-5" max="5" step=".1" value="'+t.lift+'"> Raise</label><b id="reading"></b>';
  }else if(t.kind==='seats'){
   const r=land.rows(t);
   html+=button('face','Face screen')+button('naturalRise','Follow slope')+'<label>Row rise <input id="rise" type="range" min="0" max="1" step=".01" value="'+r.rise+'"></label><b id="reading"></b>';
  }else html+=button('flatten','Level beneath');
  html+='<div class="options">'+button('editNum','Details')+button('quickDup','Copy')+button('quickDel','Remove')+'</div>';
 }else if(!showOriginal&&!op&&!eye)html='Pick a piece to move, resize or change it.';
 if((!land.measured||d.base<0)&&!land.sea&&!op)html+='<div class="note">Custom slope overrides the terrain. Set it to zero to use available elevation data.</div><label>Grade % <input type="range" min="-25" max="25" step="0.5" value="'+(d.slope||0)+'" id="slope"></label><label>Direction <input type="range" min="-180" max="180" value="'+(d.bearing||0)+'" id="bearing"></label><b id="incline"></b>';
 e.innerHTML=html;
 function reading(){
  if($('reading')&&t.kind==='landform')$('reading').textContent=t.lift+' m · '+Math.round(100*t.crown)+'% flat';
  if($('reading')&&t.kind==='grade'){const v=land.volumes();$('reading').textContent=(t.lift>0?'+':'')+t.lift+' m · Cut '+fmt(v.cut)+' / fill '+fmt(v.fill)+' m³ total (est.)'}
  if($('reading')&&t.kind==='seats'){
   const r=land.rows(t);$('reading').textContent=r.n+' rows · '+Math.round(r.rise*100)+' cm rise'+(r.back<r.front-.1?' · Back faces downhill':'');
  }
  if($('incline'))$('incline').textContent=(d.slope||0)+'% · '+(d.bearing||0)+'°';
 }
 reading();
 for(const id of ['lift','crown','rise','slope','bearing'])if($(id)){
  let first=true;
  $(id).oninput=ev=>{if(first)checkpoint();first=false;const target=['lift','crown','rise'].includes(id)?t:d;target[id]=+ev.target.value;terrainChanged();reading();schedule()};
  $(id).onchange=()=>{first=true;tutor();persist()};
 }
 if($('rig'))$('rig').onchange=ev=>update(()=>{Sports.swap(t,ev.target.value);d.scene='Sport'});
 if($('one'))bind('one',()=>update(()=>t.one=!t.one));
 if($('flatten'))bind('flatten',()=>levelPad(t));
 if($('face'))bind('face',()=>arrange(t));
 if($('naturalRise'))bind('naturalRise',()=>update(()=>delete t.rise));
 if($('quickDel')){
  bind('quickDel',remove);bind('quickDup',()=>$('dup').click());bind('editNum',()=>{if(innerWidth<=1320)document.querySelector('.right').classList.add('open');$('numbers').open=true;go($('numbers'))});
 }
}
function showHints(){
 if(!land)return;
 const t=current();
 const subject=answer||'';
 if(/outline|boundar|island|dune|erosion|tunnel|ocean|free build/.test(subject)||!subject&&!tip&&(t?.kind==='landform'||d.sea&&!t)){
  $('advice').innerHTML='<b>Imagine another shoreline</b>Overlap islands and dunes to shape a coast. Try a sand pad on the flat part and a cinema on a rise. Blank sea is an imagined surface. Water flow, erosion and tunnels are not simulated.';
  $('locate').hidden=true;return;
 }
 if(!subject&&!tip&&t?.shared&&d.scene==='Sport'&&!st.issues.length){
  const g=Sports.layout(t);
  const games=Object.keys(Sports.rigs).filter(rig=>rig!=='clear'&&Sports.layout({...t,rig}).fits);
  $('advice').innerHTML='<b>Reuse this sand</b>'+(g.fits?games.length+' formats fit this pad, one sport at a time. Try another sport on the left. Check which posts can stay and where the nets will go.':escape(g.name)+' needs '+g.need.join(' × ')+' m. Try another game or drag a corner to make room.');
  $('locate').hidden=true;return;
 }
 if(/slope|hill|level|step|earth|grade|sand|multipurpose|shared|multi-purpose/.test(subject)||!answer&&!tip&&t&&['grade','seats'].includes(t.kind)){
  let msg='Use one shared sand pad. Choose a game below the scene to change the equipment without building another court. Try Pack away before adding a film.';
  if(t?.kind==='grade')msg=d.sea?'Adjust the level to connect the islands or make a terrace. The sea is an imagined flat base.':'Orange shows cut and blue shows fill. Slide the level to balance both. This earthwork stays when you change sports. Check drainage and the edges on site.';
  else if(t?.kind==='seats'){
   const q=land.rows(t),h=round(q.back-q.front);
   msg=h<0?'Your back row is '+Math.abs(h)+' m downhill. Try turning the seats and moving the screen to the low side.':'You have '+h+' m of natural rise from front to back on this ground. Try Follow slope, then check the view from the back seat.';
  }else if(/slope|level|hill|grade|earth/.test(subject))msg='Select a court and choose Level this pad, or drag a level area. Keep the lower part for the screen and use a slope for the back rows.';
  $('advice').innerHTML='<b>Make the ground work for you</b>'+escape(msg);$('locate').hidden=true;
 }
}
const fingers=new Map();
let pinch=0;
function pickPiece(p,w){
 if(three){const i=engine.hit(p);if(i>=0)return i}
 const hit=t=>{
  if(!active(t))return false;
  if(t.kind!=='landform')return M.inside(M.rect(t),w);
  const [x,y]=M.turn([w[0]-t.x,w[1]-t.y],-t.a);
  return Math.hypot(x/t.w,y/t.h)<.5;
 };
 if(current()&&!M.terrain(current())&&hit(current()))return selected;
 const i=d.items.findLastIndex(t=>hit(t)&&!M.terrain(t)&&!(t.shared&&d.scene==='Cinema'));
 if(i>=0)return i;
 return d.items.findLastIndex(t=>hit(t)||active(t)&&M.dist(project([t.x,t.y]),p)<9);
}
canvas.onpointerleave=()=>{hover=null;if(op==='form'||op==='pop')schedule()};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(e.button>2)return;
 canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
 if(three&&engine.eye()){engine.exit();pieceTools();draw();return}
 const p=pixel(e);fingers.set(e.pointerId,p);
 if(fingers.size>1){pinch=M.dist(...fingers.values());if(drag?.moved)changed();drag=null;return}
 const w=fromPixel(p),handle=handles.findLast(h=>M.dist(p,h.p)<(e.pointerType==='touch'?15:10));
 let kind='pan',i=-1;
 const vertex=op==='outline'?points.findIndex(pt=>M.dist(screen(pt),p)<15):-1;
 const forcePan=spaceHeld||e.shiftKey||e.button===1||navigation==='pan'&&!op&&!levelDraw;
 if(forcePan)kind='pan';
 else if(three&&(e.button===2||navigation==='orbit'&&!op&&!levelDraw))kind='orbit';
 else if(vertex>=0)kind='vertex';
 else if(op==='shift'&&!e.shiftKey&&!e.button)kind='shift';
 else if(levelDraw)kind='level';
 else if(!op&&!showOriginal&&!e.shiftKey&&!e.button&&(!wide||scale>.3)){
  i=handle?selected:pickPiece(p,w);
  if(i>=0)kind=handle?handle.i===4?'rotate':'resize':'move';
 }else if(three&&(e.shiftKey||e.button))kind='pan';
 const t=d.items[i];
 drag={id:e.pointerId,kind,i,p,w,forcePan,prev:p,at:[...at],start:t?clone(t):null,corner:handle?.i,moved:false,vertex,origins:kind==='shift'?d.items.map(t=>[t.x,t.y]):null};
 if(t){selected=i;draw()}
};
canvas.onpointermove=e=>{
 const p=pixel(e);
 if(!fingers.has(e.pointerId)){
  if(op==='pop'||op==='form'){hover=fromPixel(p);schedule()}
  const handle=handles.findLast(h=>M.dist(p,h.p)<11);
  canvas.style.cursor=levelDraw||op?'crosshair':handle?(handle.i===4?'grab':'nwse-resize'):'grab';return;
 }
 fingers.set(e.pointerId,p);
 if(fingers.size>1){
  const next=M.dist(...fingers.values());
  if(pinch>0){if(three){engine.zoom(next/pinch);followZoom(next/pinch);schedule()}else zoom(next/pinch)}
  pinch=next;return;
 }
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moved&&M.dist(p,drag.p)<3)return;
 const {kind,i,start:s,corner}=drag,w=fromPixel(p);
 const dx=p[0]-drag.prev[0],dy=p[1]-drag.prev[1];drag.prev=p;
 if(kind==='vertex'){
  points[drag.vertex]=w;promptTool();
 }else if(kind==='shift'){
  if(!drag.moved)checkpoint();
  const delta=w.map((v,j)=>round(v-drag.w[j]));
  if(drag.origins.every(pt=>pt.every((v,j)=>Math.abs(v+delta[j])<=3000))){
   d.items.forEach((t,k)=>{const [x,y]=drag.origins[k];t.x=round(x+delta[0]);t.y=round(y+delta[1])});
   terrainChanged();st=M.stats(d,d.scene);schedule();
  }
 }else if(i>=0){
  if(!drag.moved)checkpoint();
  const t=d.items[i],cl=n=>Land.clamp(round(n),-3000,3000);
  if(kind==='move'){
   t.x=cl(s.x+w[0]-drag.w[0]);t.y=cl(s.y+w[1]-drag.w[1]);
  }else if(kind==='rotate'){
   const a=q=>Math.atan2(q[1]-s.y,q[0]-s.x)*180/Math.PI;
   const angle=s.a+a(w)-a(drag.w);
   t.a=round((e.shiftKey?Math.round(angle/15)*15:angle)%360);
  }else{
   const anchor=M.rect(s)[(corner+2)%4];
   const local=M.turn([w[0]-anchor[0],w[1]-anchor[1]],-s.a);
   const u=corner===0||corner===3?-1:1,v=corner<2?-1:1;
   t.w=Land.clamp(round(local[0]*u),.5,500);t.h=Land.clamp(round(local[1]*v),.5,500);
   const c=M.turn([t.w*u/2,t.h*v/2],s.a);t.x=cl(anchor[0]+c[0]);t.y=cl(anchor[1]+c[1]);
  }
  terrainChanged();st=M.stats(d,d.scene);schedule();
 }else if(kind==='level'){
  const [x,y]=drag.w;drag.box={x:round((x+w[0])/2),y:round((y+w[1])/2),w:round(Math.abs(w[0]-x)),h:round(Math.abs(w[1]-y)),a:0};schedule();
 }else if(three){
  if(kind==='orbit')engine.orbit(dx,dy);else engine.pan(dx,dy);schedule();
 }else{
  at=[drag.at[0]-(p[0]-drag.p[0])/scale,drag.at[1]-(p[1]-drag.p[1])/scale];camera();
 }
 drag.moved=true;
};
canvas.onpointerup=canvas.onpointercancel=e=>{
 fingers.delete(e.pointerId);
 if(!drag||drag.id!==e.pointerId)return;
 const {moved,i,kind,box,forcePan,p:startPixel}=drag;drag=null;
 if(!moved&&!op&&!forcePan&&e.type!=='pointercancel'&&activateMarker(startPixel))return;
 if(forcePan||kind==='orbit')return;
 if(kind==='vertex')return;
 if(i>=0||kind==='shift'){changed();return}
 if(kind==='level'){
  if(box&&box.w>=1&&box.h>=1&&box.w<=500&&box.h<=500&&Math.max(Math.abs(box.x),Math.abs(box.y))<=3000)levelPad(box);
  return;
 }
 if(moved||e.type==='pointercancel'||showOriginal)return;
 const p=fromPixel(pixel(e));
 if(op==='form'||op==='pop')return stamp(p);
 if(op==='pick'){
  if(scale<.65){at=p;zoom(Math.min(6,2/scale))}else focusPin(p);
 }else if(op){if(points.length<300){points.push(p);promptTool()}}
 else choose(-1);
};
canvas.addEventListener('wheel',e=>{e.preventDefault();const f=Math.exp(Land.clamp(-e.deltaY*.0016,-.45,.45));if(three){engine.zoom(f,pixel(e));followZoom(f);pieceTools();draw()}else zoom(f,pixel(e))},{passive:false});
canvas.ondblclick=()=>{if(current()&&!op&&!spaceHeld&&navigation==='build')focus(current())};
function trayDrag(button,i){
 button.onpointerdown=e=>{
  if(e.pointerType==='touch'||e.button!==0)return;
  const g=group;button.setPointerCapture(e.pointerId);let ghost=null;
  button.onpointermove=a=>{
   if(!ghost&&Math.hypot(e.clientX-a.clientX,e.clientY-a.clientY)<5)return;
   if(!ghost){ghost=document.createElement('span');ghost.className='dragpreview';ghost.textContent=groups[g][i][0];document.body.appendChild(ghost)}
   ghost.style.left=a.clientX+9+'px';ghost.style.top=a.clientY+8+'px';
  };
  button.onpointerup=button.onpointercancel=a=>{
   button.onpointermove=null;if(!ghost)return;
   ghost.remove();button.onclick=null;setTimeout(displayParts,100);
   const p=pixel(a);if(p[0]<0||p[0]>W||p[1]<0||p[1]>H||a.type==='pointercancel')return;
   add(g,i,fromPixel(p));
  };
 };
}
function makeShared(p){
 const t=piece('Sport',8);
 Object.assign(t,{name:'Shared sand',w:39,h:30,pad:0,space:1.5});
 Sports.swap(t,'volley');return t;
}
bind('multi',()=>add('Sport',-1));
bind('gear',()=>{
 const pad=Sports.is(current())?current():d.items.find(Sports.is);
 if(!pad){show('<h2>Share the sand</h2><p>Add a shared pad or court first. You can then compare equipment layouts without changing its dimensions.</p><button id="firstPad">Add a pad</button>');bind('firstPad',()=>{close();add('Sport',-1)});return}
 let space=pad.space??1.5;
 show('<h2>One pad, different games</h2><p>'+escape(pad.name)+' · '+pad.w+' × '+pad.h+' m · '+areaText(pad.w*pad.h)+' of sand</p><label>Clear space per side <b id="distance"></b><input id="margin" type="range" min="0" max="6" step=".5" value="'+space+'"></label><div id="formats"></div><p class="small">Concept sizes. Check the required playing area and run-off with the sport organiser. Select a game to apply this spacing and its equipment. Up to 16 simultaneous courts are shown.</p>');
 function list(){
  $('distance').textContent=space+' m';
  $('formats').innerHTML=Object.keys(Sports.rigs).map(rig=>{
   const g=Sports.layout({...pad,shared:true,rig,space,one:false});
   return '<button data-rig="'+rig+'"><strong>'+g.name+'</strong> '+(g.type==='none'?'Clear the playing surface':g.fits?g.count+' × '+g.w+' × '+g.h+' m · '+g.cap+' players':'Needs '+g.need.join(' × ')+' m')+'</button>';
  }).join('');
  for(const b of $('formats').children)b.onclick=()=>{close();selected=d.items.indexOf(pad);update(()=>{pad.space=space;pad.one=false;Sports.swap(pad,b.dataset.rig);d.scene='Sport';group='Sport';displayParts()});go(canvas)};
 }
 $('margin').oninput=e=>{space=+e.target.value;list()};list();
});
bind('hills',()=>{
 show('<h2>Try the hillside cinema</h2><p>Open a Ballow Road example with a level multi-sport pad, a screen at the low end and tiered seating uphill. Your current design stays in My designs.</p><button id="tryHills" class="primary">Explore in 3D</button>');
 bind('tryHills',()=>{saveCopy();checkpoint();d=demo3d();d.scene='Cinema';selected=d.items.findIndex(t=>t.kind==='seats');close();group='Cinema';displayParts();showOriginal=false;cameraReset=true;changed();switchView(true);if(three){engine.focus(current());draw()}});
});
bind('ground',()=>{navigation='build';stopTool();levelDraw=!levelDraw;pieceTools();draw()});
bind('restore',()=>{stopTool();showOriginal=!showOriginal;levelDraw=false;refresh();if(!three)camera()});
bind('audience',()=>{if(!three)switchView(true);if(!three)return;if(engine.eye())engine.exit();else if(current())engine.aim(current());pieceTools();draw()});
bind('closeup',()=>{focus(current());pieceTools()});
bind('plan',()=>switchView(false));bind('three',()=>switchView(true));
bind('moz',()=>document.querySelector('.right').classList.toggle('open'));
bind('hidecoach',()=>document.querySelector('.right').classList.remove('open'));
function demo3d(){
 const s=design(initialSite(0));s.name='Ballow hillside club';
 const pad=makeShared();Object.assign(pad,{x:15.2,y:-3.6,a:37});
 const drop=(g,i,u,v,angle=37)=>{const [x,y]=M.turn([u,v],37);return piece(g,i,round(pad.x+x),round(pad.y+y),angle)};
 const seats=drop('Cinema',2,-10,34,127);seats.w=18;seats.h=11;
 const screen=drop('Cinema',0,17,34,127);screen.w=12;
 const hut=drop('Site',0,0,-24);hut.w=13;
 const grade=padFor(pad);
 s.items=[pad,grade,seats,screen,hut,drop('Site',1,-24,9),drop('Site',4,23,-5),drop('Site',5,23,1)];
 return s;
}
document.addEventListener('keydown',e=>{
 if($('modal').open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if(e.code==='Space'&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();if(!spaceHeld){spaceHeld=true;navUi()}return;
 }
 if(!op&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&'wasd'.includes(e.key.toLowerCase())&&e.key.length===1){
  const [dx,dy]={w:[0,34],s:[0,-34],a:[34,0],d:[-34,0]}[e.key.toLowerCase()];
  if(three){engine.pan(dx,dy);pieceTools();draw()}else{at=[at[0]-dx/scale,at[1]-dy/scale];camera()}
  return;
 }
 if(e.key==='Escape'){navigation='build';levelDraw=false;showOriginal=false;engine?.exit();document.querySelector('.right').classList.remove('open');stopTool();refresh();return}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key)){e.preventDefault();$(e.key==='y'||e.shiftKey?'redo':'undo').click();return}
 if(op||!current()||showOriginal)return;
 if(e.key==='Delete')remove();
 const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 if(delta){e.preventDefault();update(()=>{for(const [i,k] of ['x','y'].entries())current()[k]=round(Math.max(-3000,Math.min(3000,current()[k]+delta[i]*(e.shiftKey?1:.1))))})}
});
function go(el){el.scrollIntoView({block:'center',behavior:'smooth'})}
bind('tray',()=>go($('catalog')));bind('settings',()=>{document.querySelector('.right').classList.add('open');$('numbers').open=true;go($('object'))});bind('coachlink',()=>go($('advice')));
bind('tour',()=>{
 const sp=M.stats(d,'Sport'),ci=M.stats(d,'Cinema');
 const tasks=[
 ['Start with the ground',sandySites[d.base]?.[7]||'Trace the usable area. What already needs to stay here?', 'Measure the site',()=>{$('ruler').click();go(canvas)}],
 ['Set up a game',sp.capacity?sp.capacity+' players at once. For '+d.guests+' people, plan for '+Math.ceil(d.guests/sp.capacity)+' rounds or test another court.':'Choose a playing area and add its clearance. Try rotating the court to follow the long edge.','Choose sports',()=>{document.querySelector('[data-scene="Sport"]').click();go($('catalog'))}],
 ['Test the changeover',ci.list.some(t=>t.kind==='screen')?'You have room drawn for '+ci.seats+' chairs before allowing for aisles. Try moving the screen. Which side is away from houses?':'Set a screen and aim its arrow into the seating. The same sand can host the game and the film.','Arrange cinema',()=>{document.querySelector('[data-scene="Cinema"]').click();go($('catalog'))}],
 ['Think like a visitor', ['gate','path','wc','water','shade'].map((k,i)=>d.items.some(t=>t.kind===k&&t.use==='Both')?'':['entry','path','toilet','water','shade'][i]).filter(Boolean).join(', ').replace(/^(.+)$/,'Still to consider in both sessions: $1.')||'Try following the route from the gate to the toilet and back. What could block the way?', 'Find site pieces',()=>{document.querySelector('[data-group="Site"]').click();go($('catalog'))}],
 ['Walk through both sessions',(sp.issues.length+ci.issues.length)+' fit alerts across both sessions. Check the red pieces and compare a different design before choosing.','Test event',testEvent]
 ];
 show('<h2>Design with Mozzie</h2><p>Choose any part of the walkthrough. Open this again as your plan changes.</p>'+tasks.map(([label,msg,action],i)=>'<div class="entry"><b>'+(i+1)+'. '+label+'</b><p>'+escape(msg)+'</p><button data-task="'+i+'">'+action+'</button></div>').join(''));
 document.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{close();tasks[b.dataset.task][3]()});
});
bind('new',startMap);bind('move',()=>pickSite(true));bind('library',library);bind('save',()=>{saveCopy();library()});
bind('export',()=>download(d));bind('review',testEvent);
bind('next',()=>{tip++;tutor()});
$('ask').onsubmit=e=>{e.preventDefault();answer=$('question').value.toLowerCase();tip=0;tutor();$('question').value=''};
$('site').onchange=()=>{pickSite(false);refresh()};
$('object').onchange=e=>choose(+e.target.value);
$('name').onchange=e=>update(()=>d.name=e.target.value.trim()||'My club');
$('guests').onchange=e=>update(()=>d.guests=Math.max(0,Math.min(5000,Math.round(+e.target.value))));
document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{d.scene=b.dataset.scene;selected=d.items.findIndex(t=>d.scene==='Cinema'?t.kind==='seats'&&active(t):Sports.is(t)&&active(t));group=d.scene;displayParts();changed()});
document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{group=b.dataset.group;displayParts();refresh()});
bind('custom',()=>add('Site',groups.Site.length-1));bind('undo',()=>{stopTool();undo(history,future)});bind('redo',()=>{stopTool();undo(future,history)});
function adjust(f){if(!three)return zoom(f);engine.zoom(f);followZoom(f);pieceTools();draw()}
bind('plus',()=>adjust(1.45));bind('minus',()=>adjust(1/1.45));bind('fit',()=>{wide=false;stopTool();if(three){engine.focus(null,true);pieceTools();draw()}else fit()});
bind('grid',()=>{$('grid').setAttribute('aria-pressed',grid=!grid);dirty=true;draw()});
bind('photo',()=>{$('photo').setAttribute('aria-pressed',aerial=!aerial);dirty=true;if(!aerial)$('load').textContent='QLD terrain · Scale plan';camera()});
bind('ruler',()=>{beginPlan();stopTool();op='measure';promptTool()});
bind('finish',finish);bind('back',()=>{points.pop();promptTool()});bind('cancel',()=>{stopTool();fit()});
bind('sources',()=>show('<h2>Map &amp; scale</h2><p>Top down is north up. In 3D you can orbit freely. <a href="https://www.data.qld.gov.au/dataset/queensland-elevation-dem-public-time-series-service">Queensland elevation time series</a>, © State of Queensland, Commonwealth of Australia and deepreef.org, <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>. Sampled on 12 and 14 December 2026 at 1 m around Dunwich and the two northern starter pins, 10 m around the northern towns and 25 m for island context. Heights blend at grid edges. Sample spacing is not survey accuracy. Capture dates and accuracy vary. Elsewhere, set a model slope. Grade estimates use a two-metre edge blend, later pads take precedence. Outside the regional grid the model uses a flat fallback. Volumes are illustrative, not engineering quantities.</p><p>Free build hides all guides. Dashed mint shows a guide and yellow enables optional crossing checks. Blue shows separate parcel context. Ballow Road starts with a parcel. All other starter outlines are guesses. Blank sea replaces terrain with a flat imaginary surface, without water physics. Layers can differ in date and alignment.</p><p>Local metre grid at '+d.lat.toFixed(6)+', '+d.lon.toFixed(6)+'. Dimensions are horizontal. Site levels, setbacks and services need ground verification.</p><p><a href="https://spatial-gis.information.qld.gov.au/arcgis/rest/services/PlanningCadastre/LandParcelPropertyFramework/MapServer/4">Queensland parcel data</a> © State of Queensland (Department of Resources), <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Selected parcel rings rounded and reprojected for this plan, December 2026.</p><p><a href="https://spatial-img.information.qld.gov.au/arcgis/rest/services/Basemaps/LatestStateProgram_AllUsers/ImageServer">Public aerial basemap</a> includes material © State of Queensland (Department of Natural Resources and Mines, Manufacturing and Regional and Rural Development) and © Planet Labs Netherlands B.V. under licence from Planet and Geoplex. <a href="https://www.data.qld.gov.au/dataset/queensland-imagery-latest-state-program-public-basemap-service">Service terms and attribution</a>. Imagery can predate 2026. The map service receives the viewed extent. Exported plans contain no imagery.</p>'));
bind('help',()=>show('<h2>Make a club with Mozzie</h2><p>Island and Dunwich show the shared map. Tap a venue to work on it. Use Sandworm to open a 3D station or bring in a Tunnel Studio route. Export island saves the working layouts and route together.</p><p>Drag empty ground to pan. Hold Space and drag anywhere, or choose Pan on a touchscreen. Choose Orbit to turn the view or drag with the right mouse button. Tap the mini map to travel. WASD moves the camera. Fit brings everything back into view. Drag the selected piece to move, use a corner to resize or the gold circle to turn it. Shift-drag to pan, scroll or pinch to zoom. Switch to Top down for a plan.</p><p>Choose Shape land and tap to place islands, dunes and hollows. Drag their corners and change the height or flat centre. Blank sea replaces the map with an imagined ocean. Restore map keeps your edits. Cinema kit drops a screen and seats anywhere. Move all shifts both sessions together.</p><p>Use Shared sand pad and change equipment below the view. Level ground creates a separate, permanent work area. Select it to raise or lower it. Pick seating in Cinema, try Follow slope or adjust each row, then use Seat view.</p><ol><li>Each site is a starting pin. In Free build, place things anywhere. Open Free build to show a guide, drag its corners or try optional checks. Map a site lets you drop a new pin without drawing an outline. Select a starting pin again to resume a saved design.</li><li>Choose Sport, Cinema or Site in the parts tray. Drag the numbered pieces. Select a piece to set exact sizes, angle and clearance. Arrow keys move 10 cm, Shift moves 1 m.</li><li>Use Measure for real distances. Dashed buffers and red alerts help spot clashes. You can still save an ambitious idea.</li><li>Switch sessions to see what stays put. Set guests and test the event. Use Save a copy to compare options in My designs.</li><li>Ask Mozzie about fit, shade, site, seating or access. Tips are calculated here from your design. No chat service or member login is needed.</li></ol><p>Indicative starting sizes are editable. Confirm court rules, access, landholder agreement and on-site measurements before relying on a plan. Drafts are stored only in this browser. Export JSON for a backup.</p><button id="more">Map sources and assumptions</button>'));
$('body').addEventListener('click',e=>{if(e.target.id==='more')$('sources').click()});
$('terrain').hidden=true;displayParts();refresh();resize();new ResizeObserver(resize).observe(canvas);persist();switchView(true,true);
})();
