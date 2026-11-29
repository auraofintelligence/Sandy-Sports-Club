// Every public script must parse. A stray apostrophe inside a quoted string once broke the
// interest form, the Join page and Mozzie's tour, so each file is checked as a script or module.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {PUBLIC_FILES} from '../worker/public-assets.mjs';
const root=new URL('..',import.meta.url).pathname;
test('every public script parses',()=>{
 const files=PUBLIC_FILES.filter(f=>f.endsWith('.js'));
 assert.ok(files.length>40);
 const bad=[];
 for(const f of files){
  const src=readFileSync(join(root,f),'utf8');
  const asScript=spawnSync(process.execPath,['--check',join(root,f)],{encoding:'utf8'});
  if(asScript.status===0)continue;
  const asModule=spawnSync(process.execPath,['--input-type=module','--check'],{input:src,encoding:'utf8'});
  if(asModule.status!==0)bad.push(f+': '+(asModule.stderr.split('\n').find(l=>/Error/.test(l))||'syntax error'));
 }
 assert.deepEqual(bad,[]);
});
