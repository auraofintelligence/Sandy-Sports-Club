// Shared metre-based project, perspective scene and camera controls.
function clubScene(canvas,invalidate){
 const T=THREE, r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 r.setPixelRatio(Math.min(1.7,devicePixelRatio||1));
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const world=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.1,18000),sun=new T.DirectionalLight(0xffefce,2.12);
 const hemi=new T.HemisphereLight(0xeefaff,0xf8e1c4,1.96);world.add(hemi);
 sun.position.set(-44,68,-34);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-92,right:92,top:92,bottom:-92,near:1,far:235});
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00045;sun.shadow.normalBias=.04;world.add(sun);
 const V=T.Vector3,ray=new T.Raycaster(),tmp=new T.Object3D(),cube=new T.BoxGeometry(),round=new T.IcosahedronGeometry(.5,1);
 const mat=new T.MeshStandardMaterial({roughness:.87}),meshMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const plane=new T.PlaneGeometry(1,1,220,220);plane.rotateX(-Math.PI/2);
 const surface=new T.Mesh(plane,meshMat);surface.receiveShadow=true;world.add(surface);
 const colour=new T.Color(),colourArray=new T.Float32BufferAttribute(new Float32Array(221*221*3),3);
 plane.setAttribute('color',colourArray);
 let width,height,view={x:0,z:0,yaw:.5,pitch:.76,distance:88},terrainKey='',tileKey='',display=null,texture,baseSkin,seatView=null;
 let land,boxes=[],balls=[],batch=[],floors=[],frame,hw,showGrid=false;
 const film=document.createElement('canvas');film.width=640;film.height=360;
 const fc=film.getContext('2d'),grad=fc.createLinearGradient(0,0,0,360);
 grad.addColorStop(0,'#235776');grad.addColorStop(.55,'#f79b67');grad.addColorStop(1,'#f8cf77');
 fc.fillStyle=grad;fc.fillRect(0,0,640,360);fc.fillStyle='#ffecb1';fc.beginPath();fc.arc(405,165,79,0,7);fc.fill();
 for(let i=0;i<3;i++){fc.fillStyle=['#427d87','#205065','#0c2b40'][i];fc.beginPath();fc.moveTo(0,360);
 for(let x=0;x<=640;x+=4)fc.lineTo(x,211+i*41+38*Math.sin(x/131+i)+9*Math.cos(x/45+i));fc.lineTo(640,360);fc.fill()}
 fc.textAlign='center';fc.fillStyle='white';fc.font='bold 28px Segoe UI';fc.fillText('S A N D Y   /   C I N E M A',320,314);
 const ft=new T.CanvasTexture(film);ft.colorSpace=T.SRGBColorSpace;
 const screenMat=new T.MeshBasicMaterial({map:ft,side:T.DoubleSide});
 // Keep the terrain and aerial centred near the camera as the user explores.
 let tile=null,travelTimer;
 function cover(){
  if(!land||!frame)return;
  const target=220*2**Math.max(0,Math.ceil(Math.log2(view.distance*Math.max(1,cam.aspect*.64)/165)));
  if(tile&&tile.size===target&&Math.max(Math.abs(view.x-tile.x),Math.abs(view.z-tile.z))<target*.24)return;
  const step=target/4;
  tile={x:Math.round(view.x/step)*step,z:Math.round(view.z/step)*step,size:target};
  invalidate();
 }
 function getTexture(d,info){
  const id=[d.lon,d.lat,info.x,info.z,info.size,!!info.sea].join('/');
  if(id===tileKey)return;
  tileKey=id;texture?.dispose();texture=null;
  if(info.sea)return;
  const f=SandyModel.frame(d.lon,d.lat),project=([x,y])=>[x*111319.49079327357,6378137*Math.log(Math.tan(Math.PI/4+y*Math.PI/360))];
  const {x,z,size}=info,q=size/2;
  const box=[...project(f.ll([x-q,z+q])),...project(f.ll([x+q,z-q]))].map(n=>n.toFixed(3)).join(',');
  new T.TextureLoader().load('https://spatial-img.information.qld.gov.au/arcgis/rest/services/Basemaps/LatestStateProgram_AllUsers/ImageServer/exportImage?bbox='+box+'&bboxSR=3857&imageSR=3857&size=1536,1536&adjustAspectRatio=false&format=jpg&f=image',map=>{
   if(tileKey!==id){map.dispose();return}
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());texture=map;terrainKey='';invalidate();
  },undefined,()=>{terrainKey='';invalidate()});
 }
 function updateTerrain(d,aerial,grid){
  const tag=JSON.stringify([tileKey,d.slope,d.bearing,land.pads,land.forms,aerial&&!!texture,grid]);
  if(terrainKey===tag)return;
  terrainKey=tag;const attr=plane.attributes.position;
  meshMat.map=aerial?texture||null:null;meshMat.needsUpdate=true;
  for(let i=0;i<221*221;i++){
   const ix=i%221,iz=Math.floor(i/221);
   const x=tile.x+(ix/220-.5)*tile.size,z=tile.z+(iz/220-.5)*tile.size;
   const h=land.ground(x,z),delta=h-land.natural(x,z);
   attr.setXYZ(i,x,h,z);
   if(land.sea){
    if(h<=.005)colour.setHSL(.515+.01*Math.sin(z*.31),.67,.35+.018*Math.sin(z*2+x*.28+Math.sin(x*.5))+.02*Math.sin(x*.2+z*.16),T.SRGBColorSpace);
    else colour.set(h<.12?'#9df4e7':h<.45?'#fff7db':h<2.8?'#f0cc83':'#92c87f');
   }else if(Math.abs(delta)>.04)colour.set(delta<0?'#ff9677':'#7ff4f7').multiplyScalar(meshMat.map?2.1:1);
   else if(meshMat.map)colour.setScalar(.87);
   else colour.setHSL(.39,.27,.48+.04*Math.cos(h*3.14),T.SRGBColorSpace);
   if(grid&&(ix%10===0||iz%10===0))colour.multiplyScalar(1.34);
   colourArray.setXYZ(i,colour.r,colour.g,colour.b);
  }
  attr.needsUpdate=colourArray.needsUpdate=true;plane.computeVertexNormals();plane.computeBoundingSphere();
 }
 function point(t,u,v){const a=t.a*Math.PI/180;return [t.x+u*Math.cos(a)-v*Math.sin(a),t.y+v*Math.cos(a)+u*Math.sin(a)]}
 function block(t,u,v,y,w,h,l,color,sphere=false){
  if(w<=0||h<=0||l<=0||boxes.length>18000)return;
  const [x,z]=point(t,u,v);
  (sphere?balls:boxes).push([x,y,z,w,h,l,-t.a*Math.PI/180,color]);
 }
 function install(list,geo){
  if(!list.length)return;
  const inst=new T.InstancedMesh(geo,mat,list.length);
  list.forEach(([x,y,z,w,h,l,a,col],i)=>{
   tmp.position.set(x,y,z);tmp.rotation.set(0,a,0);tmp.scale.set(w,h,l);tmp.updateMatrix();
   inst.setMatrixAt(i,tmp.matrix);inst.setColorAt(i,colour.set(col));
  });
  inst.castShadow=inst.receiveShadow=true;batch.push(inst);world.add(inst);
 }
 function terrainPatch(t,w,h,col,dy=.075,u=0,v=0){
  const nx=Math.min(Math.ceil(w*2),100),ny=Math.min(Math.ceil(h*2),100);
  const g=new T.PlaneGeometry(w,h,nx,ny);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const [x,z]=point(t,u+p.getX(i),v+p.getZ(i));p.setXYZ(i,x,land.ground(x,z)+dy,z);
  }
  g.computeVertexNormals();
  const f=new T.Mesh(g,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));
  f.receiveShadow=true;world.add(f);floors.push(f);
 }
 function person(t,u,v,h,col){
  const b=(a,y,w,l,c,ball=false)=>block(t,u,v,h+a,w,y,l,c,ball);
  b(.4,.8,.34,.25,0x153849);b(1.07,.65,.53,.32,col);b(1.57,.35,.33,.34,0xba8154,true);
 }
 function facility(t,config,pal,session){
  const k=t.kind,w=t.w,h=t.h,ht=land.ground(t.x,t.y),dark=0x183444,white=0xfff6dc,wood=0xb27347,teal=0x128d89;
  const b=(...args)=>block(t,...args),ground=(u,v)=>land.local(t,u,v);
  if(SandyModel.terrain(t))return;
  if(config){
   terrainPatch(t,w,h,0xf3cd83);
   if(session==='Cinema')return;
   for(const game of config.courts){
    const g={...t,a:t.a+game.a};[g.x,g.y]=point(t,game.x,game.y);
    const W=game.w,H=game.h, edge=config.fits?white:0xde442c;
    const mark=(u,v,x,z)=>terrainPatch(g,x,z,edge,.135,u,v);
    for(const s of [-1,1]){mark(0,s*H/2,W,.14);mark(s*W/2,0,.14,H)}
    if(config.type==='net'){
     const high=Math.max(land.local(g,0,-H/2),land.local(g,0,H/2))+(config.height||2.35);
     for(const s of [-1,1]){
      const z=s*(H/2+.32),y=land.local(g,0,z);
      block(g,0,z,(high+y)/2,.18,high-y+.38,.18,0xfa6338);
     }
     for(let j=0;j<8;j++)block(g,0,0,high-j*.115,.042,j===0?.11:.028,H+.5,j===0?white:dark);
     for(let j=0;j<=Math.min(150,H*6);j++)block(g,0,j/6-H/2,high-.4,.025,.85,.025,dark);
    }else if(config.type==='goals'){
     mark(0,0,.13,H);
     for(const s of [-1,1]){
      const y=land.local(g,s*W/2,0);
      for(const j of [-2,2])block(g,s*W/2,j,y+1,.16,2,.16,white);
      block(g,s*W/2,0,y+2,.16,.16,4.2,white);
     }
    }else if(config.type==='cricket'){
     mark(0,0,Math.min(18,W),.8);
     for(const s of [-1,1])for(const off of [-.14,0,.14])block(g,s*W*.28,off,land.local(g,s*W*.28,off)+.4,.07,.8,.07,white);
    }
    if(W>=5&&H>=3&&config.type!=='none')for(const s of [-1,1])for(const j of [-1,1]){
     const x=W*.23*s,z=H*.23*j;person(g,x,z,land.local(g,x,z)+.08,s===1?teal:0xe65028);
    }
   }
  }else if(k==='seats'){
   const {n,pitch,base,rise}=land.rows(t),cols=Math.min(90,Math.floor(w/.65));
   for(let i=0;i<n;i++){
    const v=(i+.5)*pitch-h/2,y=base+rise*i;
    const bottom=Math.min(...[-.5,0,.5].map(s=>ground(s*w,v)))-.18;
    b(0,v,(bottom+y)/2,w,y-bottom,pitch,wood);
    b(0,v,y+.025,w,.06,pitch-.03,0xe8bc7c);
    for(let j=0;j<cols;j++){
     const u=(j+.5-cols/2)*.65,c=(i+j)%5===0?0xffb447:teal;
     b(u,v,y+.3,.48,.39,.44,dark);b(u,v,y+.51,.56,.1,.51,c);b(u,v+.23,y+.73,.56,.48,.08,c);
    }
   }
  }else if(k==='screen'){
   const high=Math.max(ground(-w/2,0),ground(w/2,0),ht)+1.25;
   const height=w*9/16;
   b(0,0,high+height/2,w+.32,height+.32,.33,dark);
   for(const s of [-1,1]){const y=ground(w*.38*s,0);b(w*.38*s,0,(high+y)/2,.28,high-y,.28,dark)}
   const panel=new T.Mesh(new T.PlaneGeometry(w,height),screenMat);
   const [x,z]=point(t,0,.18);panel.position.set(x,high+height/2,z);panel.rotation.y=-t.a*Math.PI/180;
   world.add(panel);floors.push(panel);
  }else if(k==='shade'||k==='house'||k==='shed'||k==='wc'||k==='food'||k==='booth'){
   const y=ht+(k==='house'?3.5:2.8);
   if(k!=='shade'){
    b(0,0,(y+ht)/2-.32,w,y-ht+.64,h,k==='house'?0xf6e7cb:pal[k]);
    for(let i=-1;i<=1;i++)b(w*.26*i,h*.501,ht+1.6,w*.21,1.57,.09,dark);
   }
   for(let s of [-1,1])for(let j of [-1,1]){
    const u=w*s*.46,v=h*j*.46,l=ground(u,v);b(u,v,(l+y)/2,.17,Math.abs(y-l),.17,wood);
   }
   b(0,0,y,w+.55,.23,h+.55,k==='house'?0x147774:0xffb346);
   for(let j=0;j<Math.min(36,w/.55);j++)b(j*.55-w/2,0,y+.13,.07,.045,h+.45,white);
  }else if(k==='tree'){
   b(0,0,ht+1.85,.4,3.7,.4,wood);b(0,0,ht+4,w,4,h,0x226b4c,true);
   b(w*.14,h*.12,ht+5,w*.69,3,h*.66,0x6b9c52,true);
  }else if(['path','lawn','exclude','parking'].includes(k))terrainPatch(t,w,h,pal[k]);
  else b(0,0,ht+.55,w,1.1,h,pal[k]);
 }
 function sync(d,info,shown,config,pal,aerial,grid,original){
  if(!frame||frame.lon!==d.lon||frame.lat!==d.lat)tile=null;
  tile??={x:info.x,z:info.z,size:info.size};
  land=info;frame=d;getTexture(d,{...tile,sea:info.sea});updateTerrain(d,aerial,grid);
  for(const f of floors){world.remove(f);f.geometry.dispose();if(f.material!==screenMat)f.material.dispose()}
  for(const m of batch){world.remove(m);m.dispose()}
  floors=[];batch=[];boxes=[];balls=[];
  if(!original)shown.forEach(t=>facility(t,config(t),pal,d.scene));
  install(boxes,cube);install(balls,round);
  const night=d.scene==='Cinema';sun.intensity=night?1.32:2.07;hemi.intensity=night?1.68:1.89;
  r.setClearColor(night?0x345369:0xafdadc);
 }
 function resize(w,h){
  if(w!==width||h!==height){width=w;height=h;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 }
 function focus(t,wide=false){
  seatView=null;
  if(t){
   view.x=t.x;view.z=t.y;view.pitch=.79;view.distance=Land.clamp(Math.max(t.h,t.w/Math.min(1.5,cam.aspect))*2.25+7,14,1400);
   if(t.kind==='seats'){
    const s=nearestScreen(t);
    view.yaw=-t.a*Math.PI/180+.62;view.pitch=.49;
    if(s){
     view.x=(s.x+t.x)/2;view.z=(s.y+t.y)/2;
     view.distance=(Math.hypot(s.x-t.x,s.y-t.y)+Math.max(t.w,s.w)) * 1.19/Math.min(1,cam.aspect+.12);
    }
   }
  }else{
   const extent=SandyModel.extent(frame),xs=extent.map(p=>p[0]),zs=extent.map(p=>p[1]);
   const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...zs)-Math.min(...zs);
   if(!wide&&frame.scene==='Cinema'&&frame.items.some(t=>t.kind==='seats'))return focus(frame.items.find(t=>t.kind==='seats'));
   view={x:(Math.max(...xs)+Math.min(...xs))/2,z:(Math.max(...zs)+Math.min(...zs))/2,
    yaw:frame.scene==='Cinema'?2.94:.55,pitch:wide?1.04:.66,distance:wide?Math.max(16,Math.hypot(w,h)/Math.min(1,cam.aspect))*1.65:Math.min(108,Math.max(55,Math.max(w,h)*1.32))/Math.min(1,cam.aspect+.2)};
  }
 }
 function nearestScreen(t){
  const dist=s=>Math.hypot(t.x-s.x,t.y-s.y);
  return frame.items.filter(m=>m.kind==='screen'&&m.use!=='Sport').sort((a,b)=>dist(a)-dist(b))[0];
 }
 function aim(t){
  const screen=nearestScreen(t);
  if(!screen)return;
  const {n,pitch,base,rise}=land.rows(t),[x,z]=point(t,0,(n-1)*pitch/2);
  seatView={eye:[x,base+rise*(n-1)+1.24,z],look:[screen.x,land.ground(screen.x,screen.y)+1.25+screen.w*9/32,screen.y]};
 }
 function render(){
  if(seatView){cam.position.set(...seatView.eye);cam.lookAt(...seatView.look)}
  else{
   const {x,z,pitch,yaw,distance}=view,radius=distance*Math.cos(pitch),y=land.ground(x,z);
   cam.position.set(x+Math.sin(yaw)*radius,y+distance*Math.sin(pitch),z+Math.cos(yaw)*radius);
   cam.lookAt(x,y+.65,z);
  }
  cam.updateMatrixWorld();r.render(world,cam);
  clearTimeout(travelTimer);if(!seatView)travelTimer=setTimeout(cover,230);
 }
 function project([x,z],y=land.ground(x,z)+.18){
  const v=new V(x,y,z).project(cam);
  return [(1+v.x)*width/2,(1-v.y)*height/2,v.z];
 }
 function worldAt([x,y],level){
  ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},cam);
  const o=ray.ray.origin,v=ray.ray.direction;
  let h=level??land.ground(view.x,view.z),p;
  for(let i=0;i<(level==null?7:1);i++){
   const t=Land.clamp((h-o.y)/Math.min(-.015,v.y),0,Math.max(tile.size*4,view.distance*4));
   p=[o.x+v.x*t,o.z+v.z*t];h=land.ground(...p);
  }
  return p;
 }
 function orbit(dx,dy){seatView=null;view.yaw-=dx*.009;view.pitch=Land.clamp(view.pitch+dy*.007,.13,1.54)}
 function relocate([x,z],scale){
  seatView=null;
  view.x=Land.clamp(x,-3000,3000);view.z=Land.clamp(z,-3000,3000);
  if(scale)view.distance=Land.clamp(height/(.808*scale),5,10000);
 }
 function pan(dx,dy){
  const dist=view.distance/height*.808,co=Math.cos(view.yaw),si=Math.sin(view.yaw);
  dy/=Math.max(.36,Math.sin(view.pitch));
  relocate([view.x-dist*(co*dx+si*dy),view.z-dist*(-si*dx+co*dy)]);
 }
 function zoom(f,p){
  seatView=null;
  const next=Land.clamp(view.distance/f,5,10000);
  if(p){
   const [x,z]=worldAt(p),step=1-next/view.distance;
   if(Math.hypot(x-view.x,z-view.z)<view.distance*2)
    relocate([view.x+(x-view.x)*step,view.z+(z-view.z)*step]);
  }
  view.distance=next;
 }
 function hit(p){
  if(seatView)return -1;
  ray.setFromCamera({x:p[0]/width*2-1,y:1-p[1]/height*2},cam);
  let nearest=Infinity,index=-1;
  frame.items.forEach((t,i)=>{
   if(t.use!=='Both'&&t.use!==frame.scene&&!(frame.scene==='Cinema'&&t.shared))return;
   const size=({house:3.7,shade:3,food:3,wc:3,screen:t.w*9/16+1.5,tree:6,booth:3,shed:3})[t.kind]||0;
   if(size===0&&t.kind!=='seats')return;
   const {origin:o,direction:v}=ray.ray,a=SandyModel.turn([o.x-t.x,o.z-t.y],-t.a),b=SandyModel.turn([v.x,v.z],-t.a);
   const bottom=land.ground(t.x,t.y);
   const seats=t.kind==='seats'?land.rows(t):null;
   const top=seats?seats.base+(seats.n-1)*seats.rise+1:bottom+size;
   const rr=new T.Ray(new V(a[0],o.y,a[1]),new V(b[0],v.y,b[1]));
   const collision=rr.intersectBox(new T.Box3(new V(-t.w/2,bottom-.2,-t.h/2),new V(t.w/2,top,t.h/2)),new V());
   if(collision&&collision.distanceTo(rr.origin)<nearest){nearest=collision.distanceTo(rr.origin);index=i}
  });
  return index;
 }
 return {relocate,pose:()=>({...view,scale:height/(.808*view.distance)}),centre:()=>[view.x,view.z],sync,resize,render,focus,project,worldAt,orbit,pan,zoom,aim,hit,exit:()=>seatView=null,eye:()=>!!seatView,photo:()=>!!texture};
}
