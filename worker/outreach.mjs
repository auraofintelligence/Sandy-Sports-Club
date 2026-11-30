// Outreach contacts for the Session builder's Outreach builder: who's been asked, their email,
// and when they were last contacted, so nobody gets the same ask twice. Webmaster / member-records group only.
import {fail,json,now,id,dbFor,payload,field,requireRole,audit,MEMBER_ADMIN} from './shared.mjs';

export const OUTREACH_KINDS=['reps','ferry','bus','shop','prize','volunteer'];
const DDL=[`CREATE TABLE IF NOT EXISTS club_outreach_contacts(id TEXT PRIMARY KEY,kind TEXT NOT NULL,name TEXT NOT NULL DEFAULT '',org TEXT NOT NULL DEFAULT '',
 email TEXT NOT NULL DEFAULT '',note TEXT NOT NULL DEFAULT '',last_sent_utc TEXT NOT NULL DEFAULT '',sent_count INTEGER NOT NULL DEFAULT 0,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL)`];
const ready=new WeakSet();
async function ensure(env,db){if(ready.has(env))return;for(const sql of DDL)await db.prepare(sql).run();ready.add(env)}
const kindOf=v=>OUTREACH_KINDS.includes(v)?v:fail(400,'Choose who it’s for.','invalid_kind');
const emailOf=v=>{const e=field(v,160).toLowerCase();if(e&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))fail(400,'That email doesn’t look right.','invalid_email');return e};
const shape=r=>({id:r.id,kind:r.kind,name:r.name,org:r.org,email:r.email,note:r.note,lastSent:r.last_sent_utc||null,sentCount:r.sent_count});

export async function outreachEndpoint(req,env,identity){
 requireRole(identity,MEMBER_ADMIN);const db=dbFor(env);await ensure(env,db);
 if(req.method==='GET')return json({contacts:((await db.prepare('SELECT * FROM club_outreach_contacts ORDER BY kind,org,name').all()).results||[]).map(shape)});
 if(req.method!=='POST')fail(405,'Use the Outreach builder.','method_not_allowed');
 const b=await payload(req,3000),at=now(),cid=field(b.id,40);
 if(b.action==='save'){
  const row=[kindOf(b.kind),field(b.name,80),field(b.org,100),emailOf(b.email),field(b.note,300)];
  if(!row[1]&&!row[2])fail(400,'Add a name or an organisation.','invalid_contact');
  if(cid){const r=await db.prepare('UPDATE club_outreach_contacts SET kind=?,name=?,org=?,email=?,note=?,updated_utc=? WHERE id=?').bind(...row,at,cid).run();if(!r.meta.changes)fail(404,'That contact isn’t there any more.','not_found');return json({ok:true,id:cid})}
  const n=await db.prepare('SELECT COUNT(*) n FROM club_outreach_contacts').first();if((n?.n||0)>=500)fail(409,'That’s a lot of contacts. Remove some first.','too_many');
  const nid=id();await db.prepare('INSERT INTO club_outreach_contacts(id,kind,name,org,email,note,created_utc,updated_utc) VALUES(?,?,?,?,?,?,?,?)').bind(nid,...row,at,at).run();
  return json({ok:true,id:nid},201);
 }
 if(b.action==='sent'){
  const r=await db.prepare('UPDATE club_outreach_contacts SET last_sent_utc=?,sent_count=sent_count+1,updated_utc=? WHERE id=?').bind(at,at,cid).run();
  if(!r.meta.changes)fail(404,'That contact isn’t there any more.','not_found');
  await audit(db,identity,'outreach_sent','outreach_contact',cid,at).run();return json({ok:true,lastSent:at});
 }
 if(b.action==='remove'){await db.prepare('DELETE FROM club_outreach_contacts WHERE id=?').bind(cid).run();return json({ok:true})}
 fail(400,'Choose save, sent or remove.','invalid_action');
}
