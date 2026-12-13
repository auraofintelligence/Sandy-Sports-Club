// Local east / south coordinates. WGS84 radii give metres at the site's origin.
const SandyModel = (() => {
 const rad=Math.PI/180, dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function frame(lon,lat){
  const e2=.00669437999014, q=1-e2*Math.sin(lat*rad)**2;
  const x=6378137*rad*Math.cos(lat*rad)/Math.sqrt(q),y=6378137*rad*(1-e2)/q**1.5;
  return {xy:([a,b])=>[(a-lon)*x,(lat-b)*y],ll:([a,b])=>[lon+a/x,lat-b/y]};
 }
 function turn([x,y],deg){
  const c=Math.cos(deg*rad),s=Math.sin(deg*rad);return [x*c-y*s,x*s+y*c];
 }
 function rect(t,pad=0){
  const w=t.w/2+pad,h=t.h/2+pad;
  return [[-w,-h],[w,-h],[w,h],[-w,h]].map(p=>{const [x,y]=turn(p,t.a);return [x+t.x,y+t.y]});
 }
 const eachEdge=(p,fn)=>p.some((a,i)=>fn(a,p[(i+1)%p.length]));
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function intersect(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<-1e-8 && cross(c,d,a)*cross(c,d,b)<-1e-8}
 function validPoly(p){
  if(p.length<3||area(p)<1)return false;
  return !eachEdge(p,(a,b)=>dist(a,b)<.01||eachEdge(p,(c,d)=>{
   if(a===c||b===c||a===d||b===d)return false;
   return intersect(a,b,c,d)||Math.abs(cross(a,b,c))<1e-7&&dist(a,c)+dist(b,c)<=dist(a,b)+1e-6;
  }));
 }
 function inside(p,[x,y]){
  let yes=false;
  if(eachEdge(p,(a,b)=>{
   if(Math.abs(cross(a,b,[x,y]))<1e-6 && dist(a,[x,y])+dist(b,[x,y])<=dist(a,b)+1e-6)return true;
   if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;
  }))return true;
  return yes;
 }
 const within=(p,r)=>r.every(v=>inside(p,v))&&!eachEdge(p,(a,b)=>eachEdge(r,(c,d)=>intersect(a,b,c,d)));
 function overlaps(a,b){
  return ![a,b].some(r=>eachEdge(r,(p,q)=>{
   const project=s=>s.map(v=>cross(p,q,v)),x=project(a),y=project(b);
   return Math.max(...x)<=Math.min(...y)+1e-6||Math.max(...y)<=Math.min(...x)+1e-6;
  }));
 }
 function area(p){return Math.abs(p.reduce((sum,v,i)=>sum+cross([0,0],v,p[(i+1)%p.length]),0)/2)}
 // A pin anchors the map. Only an explicit outline test constrains a design.
 const mode=d=>d.mode??(d.drawn?'guide':'free');
 const terrain=t=>t.kind==='grade'||t.kind==='landform';
 function extent(d){
  const pts=d.items.flatMap(t=>rect(t,t.pad));
  if(mode(d)!=='free')pts.push(...d.poly);
  if(!pts.length)return [[-58,-48],[58,48]];
  return pts;
 }
 function stats(d,scene){
  const list=d.items.filter(t=>!terrain(t)&&(t.use==='Both'||t.use===scene)&&!(t.shared&&scene==='Cinema')),issues=[],shapes=list.map(t=>rect(t,t.pad));
  let seats=0,capacity=0,foot=0;
  list.forEach((t,i)=>{
   if(mode(d)==='test'&&!within(d.poly,shapes[i]))issues.push([t,'edge',t.name+' crosses the test outline. Adjust the guide or switch back to Free build.']);
   for(let j=0;j<i;j++)if(overlaps(shapes[i],shapes[j]))issues.push([t,'clash',t.name+' overlaps '+list[j].name+'. Check their clearance zones or use them at different times.']);
   if(t.kind==='seats')seats+=Math.floor(t.w/.65)*Math.floor(t.h/1.1);
   if(t.shared){
    const setup=Sports.layout(t);
    capacity+=setup.cap;
    if(!setup.fits)issues.push([t,'size',setup.name+' needs '+setup.need.join(' × ')+' m including run-off. Try a smaller game or stretch the pad.']);
   }else if(['court','field','sand'].includes(t.kind))capacity+=t.cap;
   foot+=t.w*t.h;
  });
  return {list,issues,seats,capacity,foot,land:mode(d)==='free'?null:area(d.poly)};
 }
 return {mode,terrain,extent,dist,frame,turn,rect,area,inside,overlaps,within,stats,validPoly};
})();
if(typeof module!=='undefined')module.exports=SandyModel;
