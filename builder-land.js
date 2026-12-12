// Metres east and south. Heights stay separate from the editable plans.
const Land = (()=>{
 const cache=[],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function source(d){
  const f=SandyModel.frame(d.lon,d.lat);
  for(let i=0;i<sandySites.length;i++){
   const [,,lon,lat]=sandySites[i], [x,z]=f.xy([lon,lat]);
   if(!d.poly.every(p=>Math.abs(p[0]-x)<=110&&Math.abs(p[1]-z)<=110))continue;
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
  return {x:0,z:0,size:Math.max(220,...d.poly.flat().map(n=>Math.abs(n)*2.5)),measured:false,height:(x,z)=>s*(z*Math.cos(a)-x*Math.sin(a))};
 }
 function model(d,original=false){
  const src=source(d),natural=src.height;
  const pads=(original?[]:d.items.filter(t=>t.kind==='grade')).map(t=>{
   const a=t.a*Math.PI/180;
   return {t,target:natural(t.x,t.y)+(t.lift||0),c:Math.cos(a),s:Math.sin(a)};
  });
  function ground(x,z){
   let h=natural(x,z);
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
   if(!pads.length)return {cut,fill};
   const all=pads.flatMap(p=>SandyModel.rect(p.t,2)),xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
   const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
   const step=Math.max(.5,(r-l)/220,(b-t)/220);
   for(let x=l+step/2;x<r;x+=step)for(let z=t+step/2;z<b;z+=step){
    const delta=(ground(x,z)-natural(x,z))*step**2;
    if(delta>0)fill+=delta;else cut-=delta;
   }
   return {cut,fill};
  }
  return {...src,natural,ground,pads,local,range,rows,volumes};
 }
 return {model,clamp};
})();
