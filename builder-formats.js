const Sports=(()=>{
 // Editable concept formats. The permanent sand rectangle never changes on a switch.
 const rigs={
  volley:['Volleyball',16,8,'net',4,2.35,'Nets and posts'],
  tennis:['Beach tennis',16,8,'net',4,1.7,'Lower nets and reset lines'],
  air:['AirBadminton',16,6,'net',4,1.5,'Low nets and boundary tapes'],
  football:['Beach football',36,27,'goals',10,0,'Goals and boundary ropes'],
  hand:['Beach handball',27,12,'goals',8,0,'Move goals and remark ends'],
  cricket:['Beach cricket',30,22,'cricket',12,0,'Stumps and pitch mat'],
  flag:['Flag football',64,23,'lines',10,0,'End lines and corner flags'],
  bocce:['Bocce',12,3,'lines',4,0,'Lane dividers'],
  clear:['Pack away',0,0,'none',0,0,'Clear sand for another use']
 };
 const defaults=['volley','tennis','air','football','hand','flag','cricket','bocce','clear'];
 const is=t=>t&&['sand','field','court'].includes(t.kind);
 function layout(t){
  if(!is(t))return null;
  if(!t.shared){
   const field=t.kind==='field',key=t.kind==='sand'?'clear':field?'football':'volley';
   return {fits:true,courts:t.kind==='sand'?[]:[{x:0,y:0,w:t.w,h:t.h,a:0}],type:rigs[key][3],height:rigs[key][5],count:1,cap:t.cap};
  }
  const [name,w,h,type,players,height,gear]=rigs[t.rig]||rigs.clear;
  if(!w)return {name,gear,courts:[],type,count:0,cap:0,fits:true};
  // Fit a uniform array including a clearance on each side of every court.
  const pad=t.space??1.5,du=w+pad*2,dv=h+pad*2;
  const variants=[0,90].map(a=>{
   const nx=Math.floor((a?t.h:t.w)/du),ny=Math.floor((a?t.w:t.h)/dv);
   return {nx,ny,a,n:nx*ny,short:Math.max(0,du-(a?t.h:t.w))+Math.max(0,dv-(a?t.w:t.h))};
  }).sort((a,b)=>b.n-a.n||a.short-b.short);
  const {nx,ny,a,n}=variants[0],count=Math.min(n,t.one?1:16),courts=[];
  const cols=Math.max(1,Math.min(nx,count)),rows=Math.max(1,Math.ceil(count/cols));
  for(let i=0;i<Math.max(count,1);i++){
   const [x,y]=SandyModel.turn([((i%cols)-(cols-1)/2)*du,(Math.floor(i/cols)-(rows-1)/2)*dv],a);
   courts.push({x,y,w,h,a});
  }
  return {name,w,h,type,height,gear,count,cap:players*count,courts,fits:n>0,need:[du,dv]};
 }
 function swap(t,key){
  t.shared=true;t.use='Sport';t.rig=key;t.cap=layout(t).cap;
 }
 return {is,rigs,defaults,layout,swap};
})();
