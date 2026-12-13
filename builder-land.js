// Fixed map grids shared by every pin. Heights use geographic coordinates,
// independent of the current camera, tile index and site-specific metre frame.
const SandyTerrain=(()=>{
 const decoded=new WeakMap(),R=6378137,rad=Math.PI/180;
 function prepare(grid){
  if(decoded.has(grid))return decoded.get(grid);
  const {lon,lat,w,h,step,unit,data}=grid,bytes=atob(data),samples=new Int16Array(w*h);
  let i=0,value=0;
  for(let j=0;j<samples.length;j++){
   if(j%w===0)value=0;
   let n=bytes.charCodeAt(i++);
   if(n===255)n=bytes.charCodeAt(i++)+256*bytes.charCodeAt(i++);
   value+=(n&1)?-(n+1)/2:n/2;samples[j]=value;
  }
  if(i!==bytes.length)throw Error('Elevation grid size mismatch');
  const q=1-.00669437999014*Math.sin(lat*rad)**2;
  const dx=step*Math.sqrt(q)/Math.cos(lat*rad),dy=dx*q/(1-.00669437999014);
  const layer={lon,lat,step,unit,samples,w,h,dx,dy,y:R*Math.asinh(Math.tan(lat*rad))};
  decoded.set(grid,layer);return layer;
 }
 function sample(m,u,v){
  const i=Math.min(m.w-2,Math.floor(u)),j=Math.min(m.h-2,Math.floor(v));
  const k=j*m.w+i,tx=u-i,ty=v-j,a=m.samples;
  return ((1-ty)*(a[k]*(1-tx)+a[k+1]*tx)+ty*(a[k+m.w]*(1-tx)+a[k+m.w+1]*tx))/m.unit;
 }
 function region(d){
  if(typeof SandyRegion==='undefined')return null;
  const f=SandyModel.frame(d.lon,d.lat),dx=f.xy([d.lon+1,d.lat])[0],dz=f.xy([d.lon,d.lat-1])[1];
  const layers=SandyRegion.map(prepare).slice().reverse();
  // Retain the fine grids at Amity and Point Lookout inside the northern tile.
  for(const i of [2,3]){
   const [,,lon,lat]=sandySites[i];
   if(!decoded.has(sandySites[i])){
    const bytes=atob(SandyHeights[i]),b=new DataView(Uint8Array.from(bytes,c=>c.charCodeAt(0)).buffer);
    const q=1-.00669437999014*Math.sin(lat*rad)**2,x=Math.sqrt(q)/Math.cos(lat*rad);
    decoded.set(sandySites[i],{lon,lat,step:1,w:221,h:221,unit:100,dx:x,dy:x*q/(1-.00669437999014),y:R*Math.asinh(Math.tan(lat*rad)),samples:Int16Array.from({length:221*221},(_,j)=>b.getInt16(j*2,true))});
   }
   layers.unshift(decoded.get(sandySites[i]));
  }
  function read(x,z,resolution=false){
   const lon=d.lon+x/dx,lat=d.lat-z/dz,y=R*Math.asinh(Math.tan(lat*rad));
   let weight=1,height=0;
   for(const m of layers){
    const u=(lon-m.lon)*R*rad/m.dx+(m.w-1)/2,v=(m.y-y)/m.dy+(m.h-1)/2;
    const edge=Math.min(u,v,m.w-1-u,m.h-1-v);
    if(edge<0)continue;
    if(resolution)return m.step;
    const a=Math.min(1,edge/12);
    height+=sample(m,u,v)*weight*a;
    if(a===1)break;
    weight*=1-a;
   }
   return resolution?0:height;
  }
  const spacing=(x,z)=>read(x,z,true);
  if(!spacing(0,0))return null;
  if(d.base<0&&d.slope)return null;
  return {x:0,z:0,size:220,measured:true,height:read,spacing};
 }
 return {region};
})();
// Metres east and south. Heights stay separate from the editable plans.
const Land = (()=>{
 const cache=[],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function source(d){
  const region=SandyTerrain.region(d);if(region)return region;
  const f=SandyModel.frame(d.lon,d.lat);
  for(let i=0;i<sandySites.length;i++){
   const [,,lon,lat]=sandySites[i], [x,z]=f.xy([lon,lat]);
   if(Math.abs(x)>110||Math.abs(z)>110)continue;
   if(!cache[i]){
    const data=new DataView(Uint8Array.from(atob(SandyHeights[i]),c=>c.charCodeAt(0)).buffer);
    cache[i]=Float32Array.from({length:221**2},(_,j)=>data.getInt16(j*2,true)/100);
   }
   const a=cache[i];
   function height(u,v){
    const X=clamp(u-x+110,0,220),Z=clamp(v-z+110,0,220),l=Math.min(Math.floor(X),219),t=Math.min(Math.floor(Z),219);
    const k=l+221*t,dx=X-l,dz=Z-t;
    return (1-dz)*(a[k]*(1-dx)+a[k+1]*dx)+dz*(a[k+221]*(1-dx)+a[k+222]*dx);
   }
   return {x,z,size:220,measured:true,height};
  }
  const a=(d.bearing||0)*Math.PI/180,s=(d.slope||0)/100;
  return {x:0,z:0,size:220,measured:false,height:(x,z)=>s*(z*Math.cos(a)-x*Math.sin(a))};
 }
 function model(d,original=false){
  const sea=d.sea&&!original;
  const src=sea?{x:0,z:0,size:220,measured:false,height:()=>0}:source(d),natural=src.height;
  const radius=Math.max(...SandyModel.extent(d).map(([x,y])=>Math.max(Math.abs(x-src.x),Math.abs(y-src.z))));
  const extended=radius>110;
  if(extended)src.size=220*Math.ceil(radius/110);
  const forms=(original?[]:d.items.filter(t=>t.kind==='landform')).map(t=>{
   const a=t.a*Math.PI/180;
   return {t,c:Math.cos(a),s:Math.sin(a),reach:Math.max(t.w,t.h)/2};
  });
  // Elliptical stamps add together. A flat crown blends into a cosine shoulder.
  function sculpt(x,z){
   let h=natural(x,z);
   for(const {t,c,s,reach} of forms){
    const u=x-t.x,v=z-t.y;
    if(Math.abs(u)>reach||Math.abs(v)>reach)continue;
    const r=Math.hypot((u*c+v*s)*2/t.w,(v*c-u*s)*2/t.h);
    if(r<1)h+=t.lift*(.5+.5*Math.cos(Math.PI*Math.max(0,r-t.crown)/(1-t.crown)));
   }
   return h;
  }
  const pads=(original?[]:d.items.filter(t=>t.kind==='grade')).map(t=>{
   const a=t.a*Math.PI/180;
   return {t,target:sculpt(t.x,t.y)+(t.lift||0),c:Math.cos(a),s:Math.sin(a)};
  });
  function ground(x,z){
   let h=sculpt(x,z);
   for(const {t,target,c,s} of pads){
    const a=x-t.x,b=z-t.y;
    const edge=Math.max(Math.abs(a*c+b*s)-t.w/2,Math.abs(b*c-a*s)-t.h/2);
    if(edge<2)h+=(target-h)*clamp(1-edge/2,0,1);
   }
   return h;
  }
  function local(t,u,v){const [x,z]=SandyModel.turn([u,v],t.a);return ground(t.x+x,t.y+z)}
  function range(t){
   const hs=SandyModel.rect(t).map(p=>ground(...p));hs.push(ground(t.x,t.y));
   return Math.max(...hs)-Math.min(...hs);
  }
  function rows(t){
   const n=clamp(Math.floor(t.h/1.1),1,120),pitch=t.h/n;
   const back=local(t,0,(t.h-pitch)/2),front=local(t,0,(pitch-t.h)/2);
   const rise=t.rise??clamp((back-front)/Math.max(n-1,1),0,1);
   let base=-Infinity;
   for(let j=0;j<n;j++)for(let k=-2;k<=2;k++)base=Math.max(base,local(t,k*t.w/4,-t.h/2+(j+.5)*pitch)-j*rise);
   return {n,pitch,base:base+.14,rise,back,front};
  }
  function volumes(){
   let cut=0,fill=0;
   if(!pads.length&&!forms.length)return {cut,fill};
   const all=pads.concat(forms).flatMap(p=>SandyModel.rect(p.t,2)),xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
   const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
   const step=Math.max(.5,(r-l)/220,(b-t)/220);
   for(let x=l+step/2;x<r;x+=step)for(let z=t+step/2;z<b;z+=step){
    const delta=(ground(x,z)-natural(x,z))*step**2;
    if(delta>0)fill+=delta;else cut-=delta;
   }
   return {cut,fill};
  }
  return {...src,forms,sea,extended,natural,ground,pads,local,range,rows,volumes};
 }
 return {model,clamp};
})();
