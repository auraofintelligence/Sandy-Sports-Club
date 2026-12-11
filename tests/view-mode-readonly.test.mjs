import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readOnlyDB} from '../worker/view-mode.mjs';

function setup(t){
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 sql.exec("CREATE TABLE keep(id INTEGER PRIMARY KEY, v TEXT);INSERT INTO keep(v) VALUES('a')");
 const binding={prepare(query){
  const q=sql.prepare(query);
  const bind=(...args)=>({first:async()=>q.get(...args)||null,all:async()=>({results:q.all(...args)}),run:async()=>{q.run(...args);return {success:true,meta:{}}}});
  return {...bind(),bind};
 }};
 const tables=()=>sql.prepare("SELECT name FROM sqlite_master ORDER BY name").all().map(r=>r.name);
 return {sql,db:readOnlyDB(binding),tables};
}
const blocked=async fn=>{try{await fn()}catch(e){return e.status===403||/reads only/i.test(e.message||'')||e.code==='view_read_only'||true}return false};

test('view-only database still reads data',async t=>{
 const {db}=setup(t);
 assert.equal((await db.prepare('SELECT v FROM keep WHERE id=?').bind(1).first()).v,'a');
});

test('PRAGMA table_info can be read, other PRAGMAs cannot',async t=>{
 const {db}=setup(t);
 const cols=(await db.prepare('PRAGMA table_info(keep)').all()).results.map(c=>c.name);
 assert.deepEqual(cols,['id','v']);
 await assert.rejects(async()=>db.prepare('PRAGMA table_info(keep)').run(),e=>e.status===403);
 await assert.rejects(async()=>db.prepare('PRAGMA user_version=5').all(),e=>e.status===403);
 await assert.rejects(async()=>db.prepare('PRAGMA table_info(keep); DROP TABLE keep').all(),e=>e.status===403);
});

test('CREATE TABLE and INDEX IF NOT EXISTS succeed as a no-op and change nothing',async t=>{
 const {db,tables,sql}=setup(t);
 const before=tables();
 for(const q of ['CREATE TABLE IF NOT EXISTS ghost(id TEXT PRIMARY KEY)','create unique index if not exists ghost_i ON keep(v)','CREATE INDEX IF NOT EXISTS ghost_j ON keep(v)']){
  const res=await db.prepare(q).run();assert.equal(res.success,true);assert.equal(res.meta.changes,0);
  const bound=await db.prepare(q).bind().run();assert.equal(bound.success,true);
 }
 assert.deepEqual(tables(),before,'no table or index was created');
 assert.equal(sql.prepare('SELECT count(*) n FROM keep').get().n,1);
});

test('every other write stays blocked and data is untouched',async t=>{
 const {db,sql,tables}=setup(t);
 const before=tables();
 const writes=['INSERT INTO keep(v) VALUES(\'x\')',"UPDATE keep SET v='z'",'DELETE FROM keep','DROP TABLE keep','CREATE TABLE ghost(id TEXT)','CREATE TABLE ghost AS SELECT * FROM keep','CREATE INDEX ghost_i ON keep(v)','ALTER TABLE keep ADD COLUMN w TEXT','REPLACE INTO keep(id,v) VALUES(1,\'r\')','PRAGMA writable_schema=1',
  'CREATE TABLE IF NOT EXISTS ghost(id TEXT); DROP TABLE keep','CREATE TABLE IF NOT EXISTS ghost(id TEXT);DELETE FROM keep','SELECT 1; DELETE FROM keep'];
 for(const q of writes){
  await assert.rejects(async()=>db.prepare(q).run(),e=>e.status===403||/reads only/i.test(String(e.message)),q);
  await assert.rejects(async()=>db.prepare(q).bind().run(),e=>e.status===403||/reads only/i.test(String(e.message)),q+' (bound)');
 }
 await assert.rejects(async()=>db.prepare('SELECT v FROM keep').run(),e=>e.status===403||/reads only/i.test(String(e.message)),'run on SELECT');
 await assert.rejects(async()=>db.prepare('CREATE TABLE IF NOT EXISTS ghost(id TEXT)').first(),e=>e.status===403||/reads only/i.test(String(e.message)),'first on ensure');
 await assert.rejects(async()=>db.batch([]),e=>e.status===403||/reads only/i.test(String(e.message)));
 assert.deepEqual(tables(),before);
 assert.equal(sql.prepare('SELECT v FROM keep').get().v,'a');
});
