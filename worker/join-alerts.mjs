// Owner alerts for instant joins. Each new founding member (POST /api/join) sends the owner
// one short email, and the daily 10:00 AM Brisbane digest lists the joins of the last day.
// Alerts go only to the owner. They carry no name, email, phone or other contact details:
// a place label from a fixed list, the optional pathway, and a link to the admin area.
// A failed or unconfigured alert never blocks or changes a join.
import {dbFor} from './shared.mjs';
import {sendAlert,mailConfigured} from './mailer.mjs';
import {siteOrigin} from './nominations.mjs';

const PLACES=[[/\bdunwich\b|\bgoompi\b/i,'Dunwich (Goompi)'],[/\bamity\b|\bpulan\b/i,'Amity Point (Pulan)'],[/\bpoint lookout\b|\bmulumba\b|the point\b/i,'Point Lookout (Mulumba)']];
const CONNECTIONS={local:'Island local',regional:'Regional visitor',tourist:'Holiday visitor',other:'Other'};
// Free-text town is matched against known island places only, so nothing typed can leak out.
export function placeLabel(town,region){
 for(const [re,label] of PLACES)if(re.test(String(town||'')))return label;
 if(String(town||'').trim())return region==='local'?'Elsewhere on the island':'Elsewhere';
 return CONNECTIONS[region]||'Place not given';
}
export const membersAdminLink=env=>siteOrigin(env)+'/club-admin.html#people';
export function joinAlertText({place,pathway}){
 return 'New founding member joined: '+place+(pathway?'\nAlso put their hand up for: '+pathway:'');
}
async function ensureJoinAlerts(db){
 await db.prepare(`CREATE TABLE IF NOT EXISTS club_join_alerts(person_id TEXT PRIMARY KEY,created_utc TEXT NOT NULL,place TEXT NOT NULL DEFAULT '',pathway TEXT NOT NULL DEFAULT '',state TEXT NOT NULL DEFAULT 'pending')`).run();
}
export async function alertNewJoin(env,{personId,town,region,pathway=''}){
 const place=placeLabel(town,region),at=new Date().toISOString();
 let db=null,state='not_configured';
 try{db=dbFor(env);await ensureJoinAlerts(db);
  await db.prepare("INSERT INTO club_join_alerts(person_id,created_utc,place,pathway,state) VALUES(?,?,?,?,'pending') ON CONFLICT(person_id) DO NOTHING").bind(personId,at,place,pathway).run();
 }catch{db=null}
 try{
  const line=joinAlertText({place,pathway});
  const sent=await sendAlert(env,{subject:line.split('\n')[0],text:[line,'','See the members list in the admin area (sign in required):',membersAdminLink(env),'','Names and contact details are kept in the admin area only. No email was sent to the member.'].join('\n')});
  state=sent.state;
 }catch{state='failed'}
 if(db)try{await db.prepare('UPDATE club_join_alerts SET state=? WHERE person_id=?').bind(state,personId).run()}catch{}
 return {state,place};
}
const brisbane=ms=>new Date(ms+36e6).toISOString();
const when=ms=>brisbane(ms).slice(0,16).replace('T',' ')+' AEST';
// Online founding members who joined since a time, with the place label and pathway saved at join time.
export async function joinsInWindow(db,since){
 try{await ensureJoinAlerts(db);
  return (await db.prepare(`SELECT p.id,p.created_utc,COALESCE(j.place,'') AS place,COALESCE(j.pathway,'') AS pathway
    FROM club_people p LEFT JOIN club_join_alerts j ON j.person_id=p.id
    WHERE p.source='online-join' AND p.created_utc>=? ORDER BY p.created_utc`).bind(since).all()).results||[];
 }catch{return []}
}
// One clearly labelled test alert to the owner only. Sent at most once ever (keyed by label).
export async function sendOwnerTestAlert(env,label='owner-alert-test-1'){
 if(!mailConfigured(env))return {skipped:'mail_not_configured'};
 const db=dbFor(env),key='test-'+label;
 if(await db.prepare('SELECT 1 FROM club_alert_digests WHERE digest_date=?').bind(key).first())return {skipped:'already_sent'};
 const example=joinAlertText({place:'Dunwich (Goompi)',pathway:'Committee nomination'});
 const sent=await sendAlert(env,{subject:'TEST: Sandy Sports owner alerts are connected',text:['TEST ONLY. This is a test of the owner alerts for Sandy Sports Club.',
  'No one has joined. Nothing was created in the club records.','',
  'When someone joins with the Join now form, you will get an email like this:','',example,'',
  'See the members list in the admin area (sign in required):',membersAdminLink(env),'',
  'You will also get a daily summary at 10:00 AM Brisbane time on days when someone joined.','Members do not receive any email from this.'].join('\n')});
 if(sent.state==='sent')await db.prepare('INSERT INTO club_alert_digests(digest_date,sent_utc,genuine,quarantined,overflow,state) VALUES(?,?,0,0,0,?) ON CONFLICT(digest_date) DO NOTHING')
  .bind(key,new Date().toISOString(),'sent').run();
 return {state:sent.state};
}
