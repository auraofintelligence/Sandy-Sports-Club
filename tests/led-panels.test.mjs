import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {publicPath} from '../worker/public-assets.mjs';
const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const html = read('led-panels.html');
test('the coastal guide and its teaching aids are accessible from all three pages',()=>{
 const ignored = read('.assetsignore');
 for(const ext of ['html','js','css']){
  const url='/led-panels.'+ext;
  assert.equal(publicPath(url),url);
  assert.ok(ignored.split(/\r?\n/).includes('!'+url));
 }
 for(const file of ['store.js','donate.html','film-club.html'])assert.ok(read(file).includes('/led-panels.html'),file);
 for(const [,page,id] of html.matchAll(/href="(?:\/([\w-]+\.html))?#([\w-]+)"/g)){
  assert.ok((page?read(page):html).includes('id="'+id+'"'),id);
 }
 assert.match(html,/IEC 60068-2-52/);
 assert.match(html,/IP65 for the front/);
 for(const code of [8211,8212])assert.ok(!html.includes(String.fromCharCode(code)));
 assert.doesNotMatch(html,/\bUSD\b/);
});
test('both pitches and five layouts give consistent picture, mass and power figures',()=>{
 const ids=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,{}]));
 const grid={style:{}},controls=ids['led-controls'];
 const radio={value:'192'};
 controls.querySelector=()=>radio;
 controls.addEventListener=(event,fn)=>{controls[event]=fn};
 const layouts=[...html.matchAll(/<option value="([\d,]+)">([^<]+)</g)];
 assert.equal(layouts.length,5);
 ids.layout.value=layouts[0][1];
 new Script(read('led-panels.js')).runInNewContext({document:{getElementById:id=>ids[id],querySelector:()=>grid}});
 assert.equal(controls.hidden,false);
 for(const id of ['led-count','led-grid-label','led-resolution','led-total','led-load','panel-maths']){
  assert.ok(html.includes('id="'+id+'">'+ids[id].textContent+'<'),id);
 }
 const fmt=n=>n.toLocaleString('en-AU');
 for(const [,layout,label] of layouts){
  const [width,height]=label.split(' × ').map(parseFloat);
  ids.layout.value=layout;
  const area=width*height;
  for(const [edge,pitch] of [[192,'P2.604'],[128,'P3.91']]){
   radio.value=String(edge);
   controls.change();
   const density=edge*2;
   assert.equal(ids['led-count'].textContent,label+' · '+fmt(area*4)+' panels');
   assert.equal(ids['led-resolution'].textContent,fmt(width*density)+' × '+fmt(height*density)+' pixels');
   assert.equal(ids['led-total'].textContent,fmt(area*density*density)+' pixels at '+pitch);
   assert.equal(ids['led-load'].textContent,fmt(Math.round(area*30.4))+' kg of panels · '+fmt(area*800/1000)+' kW maximum');
   assert.equal(grid.style.aspectRatio,width*2+' / '+height*2);
  }
 }
});
