// Shared frame used in Sandworm tunnel-plan.js. Latitude/longitude remain
// authoritative. Station drawing coordinates are never interpreted as GPS.
const SandyWorld=(()=>{
 const M=SandyModel,metres=6371008.8*Math.PI/180,east=metres*Math.cos(27.5*Math.PI/180);
 const local=([lon,lat])=>[(lon-153.404)*east,(-27.498-lat)*metres];
 const ll=([x,z])=>[153.404+x/east,-27.498-z/metres];
 const id=d=>[d.lon.toFixed(7),d.lat.toFixed(7),d.place].join('/');
 const host='https://sandworm-subterranean-systems.auraofintelligence.workers.dev/';
 const stations=[
  {key:'one',name:'One Mile',lon:153.403497,lat:-27.492814,design:'shelter'},
  {key:'junner',name:'Junner Street',lon:153.402633,lat:-27.502182,design:'government'}
 ];
 const stationUrl=s=>host+'gumpi-stations?site='+s.key+'&design='+s.design;
 function tiles(d,v,aspect){
  const f=M.frame(d.lon,d.lat),p=local(f.ll([v.x,v.z]));
  const level=Math.max(0,Math.ceil(Math.log2(v.distance*Math.max(1,aspect*.62)/144)));
  const step=160*2**level,ix=Math.round(p[0]/step),iz=Math.round(p[1]/step);
  const list=[];
  for(const [u,w] of [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){
   const i=ix+u,j=iz+w;
   const [x,z]=f.xy(ll([i*step,j*step]));
   const [endX,endZ]=f.xy(ll([(i+1)*step,(j+1)*step]));
   list.push({key:[level,i,j].join('/'),level,i,j,x,z,size:step,width:endX-x,height:endZ-z});
  }
  return list;
 }
 function geoItem(t,from,to){
  const [x,y]=to.xy(from.ll([t.x,t.y]));return {...t,x,y};
 }
 function project(from,target){
  const a=M.frame(from.lon,from.lat),b=M.frame(target.lon,target.lat);
  return from.items.map(t=>geoItem(t,a,b));
 }
 const integer=(n,l,h)=>Number.isInteger(n)&&n>=l&&n<=h;
 const label=(v,n)=>typeof v==='string'&&v.length<=n&&!/[\x00-\x1f]/.test(v);
 function check(ok){if(!ok)throw Error('Invalid Tunnel Studio v2 file')}
 function concept(data){
  check(data?.version===2&&label(data.title,64)&&data.view&&data.dig);
  const {turn,pitch,exag,sat,speed}=data.view,{diameter,all}=data.dig;
  check(integer(turn,-180,180)&&integer(pitch,0,70)&&[1,3,6].includes(exag)&&typeof sat==='boolean'&&[1,3,10].includes(speed));
  check(typeof all==='boolean'&&integer(data.dig.yield,0,100)&&data.dig.yield%5===0&&(diameter===null||typeof diameter==='number'&&integer(diameter*10,10,60)));
  check(Array.isArray(data.lines)&&integer(data.lines.length,1,12)&&integer(data.active,0,data.lines.length-1));
  let total=0;
  const lines=data.lines.map(l=>{
   check(label(l?.name,32)&&typeof l.colour==='string'&&/^#[a-f0-9]{6}$/i.test(l.colour)&&typeof l.loop==='boolean');
   check(Array.isArray(l.points)&&integer(l.points.length,l.loop?3:0,250)&&(total+=l.points.length)<=600);
   const points=l.points.map(({lon,lat,depth,name})=>{
    check(Number.isFinite(lon)&&lon>=153.364&&lon<=153.583&&Number.isFinite(lat)&&lat>=-27.761&&lat<=-27.363&&integer(depth,1,100)&&label(name,32));
    return {lon,lat,depth,name};
   });
   return {name:l.name,colour:l.colour,loop:l.loop,points};
  });
  return {version:2,title:data.title,active:data.active,dig:{diameter,yield:data.dig.yield,all},view:{turn,pitch,exag,sat,speed},lines};
 }
 function studio(data){
  const {version,title,active,view,dig,lines}=concept(data);
  const rows=lines.map(l=>[l.name,l.colour,l.loop,l.points.map(p=>[p.lon,p.lat,p.depth,p.name])]);
  const bytes=new TextEncoder().encode(JSON.stringify([version,title,active,view,dig,rows]));
  let raw='';for(const b of bytes)raw+=String.fromCharCode(b);
  const url=host+'tunnel-studio#route='+btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  return url.length<=8000?url:null;
 }
 function collection(sites,route){
  const features=[];
  for(const s of sites){
   const f=M.frame(s.lon,s.lat),site=id(s);
   features.push({type:'Feature',properties:{site,name:s.name,kind:'club',place:s.place},geometry:{type:'Point',coordinates:[s.lon,s.lat]}});
   for(const t of s.items){
    const r=M.rect(t).reverse().map(f.ll);r.push(r[0]);
    features.push({type:'Feature',properties:{site,...t,footprint:t.kind==='landform'?'bounding rectangle':'rectangle'},geometry:{type:'Polygon',coordinates:[r]}});
   }
  }
  for(const l of route?.lines||[])if(l.points.length>=2){
   const points=l.loop?[...l.points,l.points[0]]:l.points;
   features.push({type:'Feature',properties:{kind:'tunnel',name:l.name,depthMetres:points.map(p=>p.depth)},geometry:{type:'LineString',coordinates:points.map(p=>[p.lon,p.lat])}});
  }
  return {type:'FeatureCollection',features,format:'minjerribah-world-1',sites,route,units:'WGS84 longitude/latitude. Local metres east and south. Clockwise degrees. Depth is separate from elevation.'};
 }
 return {local,ll,id,stations,stationUrl,tiles,project,concept,studio,collection};
})();
