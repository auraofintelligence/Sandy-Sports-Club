// Private Treasurer / Webmaster handovers. Never use typed names or client-supplied hours.
import {audit,fail,field,id,json,now,payload} from './shared.mjs';
import {ensureStaff} from './staff.mjs';

const minimum=8*60;
const register=`CREATE TABLE IF NOT EXISTS store_wristband_issues(
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL UNIQUE REFERENCES club_accounts(id),
 person_id TEXT NOT NULL UNIQUE REFERENCES club_people(id), staff_id TEXT NOT NULL,
 product_id TEXT NOT NULL REFERENCES store_products(id), issued_by TEXT NOT NULL REFERENCES club_accounts(id),
 issued_utc TEXT NOT NULL, minutes INTEGER NOT NULL CHECK(minutes>=480),
 stock_before INTEGER NOT NULL CHECK(stock_before BETWEEN 1 AND 40),
 evidence_json TEXT NOT NULL CHECK(json_valid(evidence_json)))`;

// The same query drives the private list and rechecks eligibility inside the stock transaction.
// Use Brisbane shift dates, remove breaks and avoid counting overlapping hours twice.
const eligibility=`WITH registered AS (
 SELECT p.id person_id,a.id account_id,s.id staff_id,a.username,p.full_name,s.started_on
 FROM club_accounts a JOIN club_people p ON p.account_id=a.id
 JOIN club_staff s ON s.account_id=a.id
 WHERE a.state='active' AND a.role='member' AND p.status='active'
 AND s.state='active' AND s.kind='volunteer'
), shifts AS (
 SELECT t.id,t.staff_id,t.shift_id,t.started,t.finished,t.break_mins,t.approved_by,t.approved_utc,
 t.updated_utc,sh.day,
 unixepoch(sh.day||'T'||t.started||':00+10:00')/60 start_min,
 unixepoch(sh.day||'T'||t.finished||':00+10:00')/60 + CASE WHEN t.finished<t.started THEN 1440 ELSE 0 END end_min
 FROM club_timesheets t JOIN club_shifts sh ON sh.id=t.shift_id AND sh.staff_id=t.staff_id
 JOIN registered r ON r.staff_id=t.staff_id
 WHERE t.service_kind='volunteer' AND t.state='approved' AND sh.state='published'
 AND t.approved_by<>r.account_id AND t.approved_utc IS NOT NULL AND sh.day>=r.started_on
 AND t.break_mins>=0 AND t.started<>t.finished
), completed AS (
 SELECT *,MAX(end_min) OVER (PARTITION BY staff_id ORDER BY start_min,id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) prior_end
 FROM shifts WHERE end_min<=unixepoch('now')/60 AND end_min>start_min+break_mins
), totals AS (
 SELECT staff_id,SUM(MAX(0,end_min-MAX(start_min,COALESCE(prior_end,start_min))-break_mins)) minutes,
 json_group_array(json_object('sheet',id,'shift',shift_id,'day',day,'start',started,'finish',finished,
 'breaks',break_mins,'approvedBy',approved_by,'approvedAt',approved_utc,'updatedAt',updated_utc)) evidence
 FROM completed GROUP BY staff_id
), candidates AS (
 SELECT r.*,COALESCE(t.minutes,0) minutes,t.evidence FROM registered r LEFT JOIN totals t ON t.staff_id=r.staff_id
 WHERE NOT EXISTS(SELECT 1 FROM store_wristband_issues i WHERE i.account_id=r.account_id OR i.person_id=r.person_id)
)`;
const product="sku='GIFT-CLUB-BAND' AND demo=1 AND status='active'";
const balance="json_extract(variants_json,'$[0].stock')";

export async function wristbands(req,env,db,identity){
 await ensureStaff(env,db);
 await db.prepare(register).run();
 if(req.method==='GET'){
  const stock=await db.prepare(`SELECT ${balance} remaining FROM store_products WHERE ${product}`).first();
  const {results:members}=await db.prepare(eligibility+` SELECT person_id personId,full_name name,username,minutes,
    minutes>=? eligible FROM candidates ORDER BY eligible DESC,name`).bind(minimum).all();
  const {results:issues}=await db.prepare(`SELECT i.id,i.person_id personId,i.staff_id staffId,i.account_id accountId,
    p.full_name name,a.username,i.issued_utc issuedAt,o.username officer,i.issued_by officerId,i.minutes,
    i.stock_before stockBefore,i.evidence_json evidence
    FROM store_wristband_issues i JOIN club_people p ON p.id=i.person_id
    JOIN club_accounts a ON a.id=i.account_id JOIN club_accounts o ON o.id=i.issued_by ORDER BY i.issued_utc DESC`).all();
  return json({remaining:stock?.remaining??0,members,issues:issues.map(i=>({...i,evidence:JSON.parse(i.evidence)}))});
 }
 if(req.method!=='POST')fail(405,'Use the wristband register.','method_not_allowed');
 const b=await payload(req,1000),personId=field(b.personId,40),issueId=id(),at=now();
 if(!personId||b.handedOver!==true)fail(400,'Confirm the member and the handover.','handover_required');
 // A duplicate or competing request inserts no row and cannot reduce stock or write an audit entry.
 const [saved]=await db.batch([
  db.prepare(eligibility+` INSERT INTO store_wristband_issues
    (id,account_id,person_id,staff_id,product_id,issued_by,issued_utc,minutes,stock_before,evidence_json)
    SELECT ?,c.account_id,c.person_id,c.staff_id,p.id,?,?,c.minutes,${balance},c.evidence
    FROM candidates c CROSS JOIN store_products p WHERE c.person_id=? AND c.minutes>=?
    AND ${product} AND ${balance} BETWEEN 1 AND 40 AND (SELECT COUNT(*) FROM store_wristband_issues)<40`)
    .bind(issueId,identity.id,at,personId,minimum),
  db.prepare(`UPDATE store_products SET variants_json=json_set(variants_json,'$[0].stock',${balance}-1),
   updated_utc=?,version=version+1 WHERE id=(SELECT product_id FROM store_wristband_issues WHERE id=?)`).bind(at,issueId),
  audit(db,identity,'volunteer_wristband_issued','wristband_issue',issueId,at,true)
 ]);
 if(!saved.meta.changes)fail(409,'No wristband recorded. Check eligibility, previous handovers and remaining stock.','band_unavailable');
 return json({id:issueId,issuedAt:at},201);
}
