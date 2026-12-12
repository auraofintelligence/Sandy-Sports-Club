import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=['builder-sites','builder-model','builder-heights','builder-land','builder-formats'].map(f=>readFileSync(new URL('../'+f+'.js',import.meta.url),'utf8')).join('\n');
const {M,S,L,sites}=runInNewContext(source+';({M:SandyModel,S:Sports,L:Land,sites:sandySites})',{atob});
function base(i=0){
 const [,,lon,lat,,work,rings]=sites[i];
 return {lon,lat,poly:work||rings[0].map(M.frame(lon,lat).xy),items:[]};
}
const pad={x:15.2,y:-3.6,w:39,h:30,pad:0,a:37,space:1.5,shared:true,use:'Sport',kind:'sand',rig:'volley'};
test('shared sand changes equipment, counts one area and clears for cinema',()=>{
 const d=base(),t={...pad};d.items.push(t);
 assert.equal(S.layout(t).count,4);
 assert.equal(M.stats(d,'Sport').capacity,16);
 S.swap(t,'football');assert.equal(S.layout(t).count,1);assert.equal(M.stats(d,'Sport').capacity,10);
 assert.equal(M.stats(d,'Sport').foot,1170);
 S.swap(t,'flag');assert.equal(M.stats(d,'Sport').capacity,0);
 assert.equal(M.stats(d,'Sport').issues[0][1],'size');
 const seats={...t,kind:'seats',shared:false,use:'Cinema',w:8,h:8};
 d.items.push(seats);assert.equal(M.stats(d,'Cinema').issues.length,0);
 assert.equal(d.items[0].w,39);
});
test('four elevation grids cover the starter outlines and sample distinct relief',()=>{
 for(let i=0;i<4;i++){
  const d=base(i),m=L.model(d);
  assert(m.measured);
  const h=d.poly.map(p=>m.ground(...p));
  assert(h.every(Number.isFinite));assert(Math.max(...h)>Math.min(...h));
 }
 const demo=base();assert(L.model(demo).range(pad)>1);
});
test('level pads affect only the intended ground and preserve the source in both modes',()=>{
 const d=base();d.items=[{...pad,shared:false,kind:'grade',lift:.2}];
 const m=L.model(d),original=L.model(d,true);
 assert(m.range(pad)<1e-6);
 assert.equal(m.ground(-62,40),original.ground(-62,40));
 const {cut,fill}=m.volumes();assert(cut>0&&fill>0);
 d.scene='Cinema';assert.equal(L.model(d).ground(15,0),m.ground(15,0));
 assert(original.range(pad)>1);
});
test('row decks follow the grade and can be adjusted without changing the terrain',()=>{
 const d=base();d.lon=153.46;d.slope=10;
 const m=L.model(d),t={...pad,h:11,a:0};
 assert(!m.measured);assert.equal(m.rows(t).n,10);
 assert(Math.abs(m.rows(t).rise-.11)<.001);assert.equal(m.rows({...t,rise:.23}).rise,.23);
 assert.equal(m.rows({...t,a:180}).rise,0);
});
