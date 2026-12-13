import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const js=['sites','model','heights','region','land','world'].map(n=>readFileSync(new URL('../builder-'+n+'.js',import.meta.url),'utf8')).join('\n');
const {M,W,L}=runInNewContext(js+';({W:SandyWorld,M:SandyModel,L:Land})',{atob,btoa,TextEncoder});
const west={place:'Cunningham',lon:153.39987,lat:-27.50046,base:1,items:[]},east={...west,place:'Ballow',lon:153.4045,lat:-27.50235,base:0};
test('a camera crossing retains six tiles and both local frames sample the same shoreline',()=>{
 const a=L.model(west),b=L.model(east),f=M.frame(west.lon,west.lat),g=M.frame(east.lon,east.lat);
 for(const point of [[153.4004,-27.4978],[153.401,-27.4994],[153.403497,-27.492814],[153.402633,-27.502182]]){
  const p=f.xy(point),q=g.xy(point);
  assert.equal(a.spacing(...p),1);assert.equal(b.spacing(...q),1);
  assert(Math.abs(a.ground(...p)-b.ground(...q))<1e-5);
 }
 assert(Math.abs(a.ground(0,0)-3.067)<.08);
 assert(Math.abs(b.ground(0,0)-9.187)<.08);
 assert(Math.abs(a.ground(0,-160)-a.ground(0,-230))>.05);
 const tiles=W.tiles(west,{x:0,z:0,distance:85},1.3),[c,,right]=tiles;
 assert.equal(tiles.length,9);assert(Math.abs((c.x+c.width/2)-(right.x-right.width/2))<1e-6);
 assert.equal(W.tiles(west,{x:right.x,z:right.z,distance:85},1.3).filter(t=>tiles.some(s=>s.key===t.key)).length,6);
 assert.equal(a.spacing(...f.xy([153.47,-27.59])),25);
 assert.equal(a.spacing(...f.xy([153.445,-27.403])),10);
});
test('projected pieces and island exports preserve the original metre-based draft',()=>{
 const t={kind:'court',x:22,y:-10,w:32,h:19,a:44,pad:0};
 const d={...west,items:[t]},items=W.project(d,east);
 const [r]=W.project({...east,items},d);assert(Math.abs(r.x-t.x)<1e-6&&Math.abs(r.y-t.y)<1e-6);
 const exported=W.collection([d,east],null);
 assert.equal(exported.features.length,3);const ring=exported.features[1].geometry.coordinates[0];
 assert.equal(ring.length,5);assert.deepEqual(ring[0],ring[4]);assert.equal(exported.sites[0].items[0].a,44);
});
test('Sandworm route depth stays separate from absolute height and unsafe inputs fail validation',()=>{
 const p={version:2,title:'Gumpi',active:0,view:{turn:1,pitch:30,exag:3,sat:true,speed:1},dig:{yield:50,diameter:null,all:true},lines:[{name:'A',colour:'#37e5c0',loop:false,points:W.stations.map(({lon,lat,name})=>({lon,lat,name,depth:12}))}]};
 const route=W.concept(p),line=W.collection([west],route).features.at(-1);
 assert.equal(line.geometry.coordinates[0].length,2);assert.equal(line.properties.depthMetres[0],12);
 const payload=JSON.parse(Buffer.from(W.studio(route).split('#route=')[1],'base64url'));
 assert.equal(payload[5][0][3][0][3],'One Mile');
 p.lines[0].points[0].depth=-1;assert.throws(()=>W.concept(p));
});
