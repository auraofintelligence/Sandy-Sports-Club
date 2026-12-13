import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {publicPath} from '../worker/public-assets.mjs';
const load=(f,key)=>runInNewContext(readFileSync(new URL('../'+f,import.meta.url),'utf8')+'\n'+key);
const m=load('builder-model.js','SandyModel'),sites=load('builder-sites.js','sandySites');
test('club builder routes are public and mapped lots have usable work areas',()=>{
 for(const name of ['club-builder.html','club-builder.js','club-builder.css','builder-sites.js','builder-model.js'])assert.equal(publicPath('/'+name),'/'+name);
 for(const [,,lon,lat,,sketch,rings] of sites){
  const f=m.frame(lon,lat),outline=sketch||rings[0].map(f.xy);
  assert.ok(m.validPoly(outline));
  assert.ok(m.dist(f.xy(f.ll([77,23])),[77,23])<1e-6);
  if(!sketch)assert.ok(Math.abs(m.area(outline)-7727)<2);
 }
});
test('a concave site catches crossing edges, and crossed sketches are invalid',()=>{
 const polygon=[[0,0],[20,0],[20,20],[12,20],[12,9],[8,9],[8,20],[0,20]];
 assert.ok(!m.within(polygon,m.rect({x:10,y:14,w:14,h:3,a:0})));
 assert.ok(!m.validPoly([[0,0],[9,10],[9,0],[0,8]]));
});
test('the same court can change to cinema, but a shared structure blocks both sessions',()=>{
 const court={name:'Court',x:0,y:0,w:16,h:8,a:43,use:'Sport',cap:4,pad:3,kind:'court'};
 const seats={...court,w:6.5,h:5.5,pad:0,use:'Cinema',kind:'seats'};
 const d={poly:[[-16,-16],[16,-16],[16,16],[-16,16]],items:[court,seats]};
 assert.equal(m.stats(d,'Sport').capacity,4);
 assert.equal(m.stats(d,'Cinema').seats,50);
 assert.equal(m.stats(d,'Sport').issues.length,0);
 seats.use='Both';assert.equal(m.stats(d,'Sport').issues[0][1],'clash');
 court.x=8;assert.equal(m.stats(d,'Sport').issues.filter(row=>row[1]==='edge').length,0);
 d.mode='test';assert.ok(m.stats(d,'Sport').issues.some(row=>row[1]==='edge'));
});
test('clearance padding and rotation control overlap, including exact edge contact',()=>{
 const a={x:0,y:0,w:10,h:4,a:0},b={...a,x:10};
 assert.ok(!m.overlaps(m.rect(a),m.rect(b)));
 assert.ok(m.overlaps(m.rect(a,1),m.rect(b)));
 assert.ok(!m.overlaps(m.rect({...a,a:90},1),m.rect(b)));
});
