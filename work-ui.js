// Staff, rosters, duty and hours: one set of screens used in two places.
//  - My Membership > My work (club staff; the club manager and events manager also get the roster tools)
//  - Committee room > Staff and rosters (President, Vice President, Treasurer: hiring, pay set-up, the lot)
// Icon tiles across the top, one simple panel at a time.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const wk=(n,cls='wk-icon')=>'<svg class="'+cls+'" aria-hidden="true" focusable="false"><use href="/assets/work-icons.svg#wk-'+n+'"></use></svg>';
const AREA_ICON={manage:'manager',bar:'bar',kitchen:'kitchen',coaching:'coach',events:'events',front:'front',grounds:'grounds'};
const CRED_ICON={blue_card:'card',rsa:'bar',rmlv:'bar',approved_manager:'manager',fss:'kitchen',food_handler:'kitchen',first_aid:'firstaid',coach:'coach'};
const nice=d=>{const t=Date.parse(d+'T12:00:00+10:00');return isNaN(t)?d:new Date(t).toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'Australia/Brisbane'})};
const plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const SHEET={submitted:'Sent to the manager',approved:'Approved',queried:'Please check'};
const pname=d=>d?.provider?.name||'Ready SET Co-op';

export function workUI({root,endpoint,committee=false,onLoad}){
 if(!root)return {load(){}};
 let data=null,tab='',msg='',bad=false,from='',editShift=null,editStaff=null,fixSheet=null,editBooking=null,editSpace=null,show='live';
 async function call(body,query=''){
  const r=await fetch(endpoint+query,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'This isn’t available right now.');return d;
 }
 const q=()=>from?'?from='+from:'';
 async function load(m=''){try{data=await call(null,q());msg=m;bad=false;onLoad?.(data);render()}catch(e){root.innerHTML='<p class="club-status bad">'+esc(e.message)+'</p>'}}
 async function act(body,done){try{data=await call(body,q());msg=done;bad=false;editShift=null;editStaff=null;fixSheet=null;editBooking=null;editSpace=null;onLoad?.(data);render()}catch(e){msg=e.message;bad=true;render()}}

 const lead=()=>committee||data.lead;
 function tabs(){
  const t=[];
  if(!committee)t.push(['today','duty','Today',data.onDuty?'Duty manager: '+data.onDuty.who:'Who’s on'],['shifts','shift','My shifts',data.myShifts.filter(s=>s.day>=data.today).length+' coming up'],['open','hand','Open shifts',data.open.length?data.open.length+' up for grabs':'None right now']);
  if(lead())t.push(['bookings','booking','Bookings',data.bookings.filter(b=>b.state==='enquiry').length+' new enquir'+(data.bookings.filter(b=>b.state==='enquiry').length===1?'y':'ies')],['spaces','room','Spaces',data.spaces.filter(s=>s.active).length+' to hire']);
  if(lead())t.push(['roster','roster','Roster','Build it, check it, publish'],['hours','timesheet','Hours to approve',(committee?data.timesheets.filter(x=>x.state!=='approved'):data.approvals).length+' waiting'],['team','staff','Team and cards','Blue cards, RSA, first aid']);
  if(committee)t.push(['staff','manager','Staff and pay','Hire, set pay, end'],['setup','check','Employer set-up',data.setup.filter(s=>s.done).length+' of '+data.setup.length+' done']);
  if(committee||data.clubManager)t.push(['payroll','pay','Payroll export','Approved hours for the pay run']);
  if(lead())t.push(['logs','note','Duty logs','Handovers and incidents']);
  if(!tab||!t.some(x=>x[0]===tab))tab=t[0][0];
  return '<div class="wk-tiles" role="tablist">'+t.map(([k,i,l,s])=>'<button type="button" role="tab" class="wk-tile" data-wk-tab="'+k+'" aria-selected="'+(tab===k)+'">'+wk(i,'wk-icon wk-icon-lg')+'<strong>'+esc(l)+'</strong><span>'+esc(s)+'</span></button>').join('')+'</div>';
 }
 const credChips=p=>p.creds.length?'<span class="wk-chips">'+p.creds.map(c=>'<span class="wk-chip'+(c.current?(c.soon?' soon':''):' expired')+'" title="'+esc(c.label+(c.expiresOn?' until '+c.expiresOn:'')+' · '+c.vettedLabel)+'">'+wk(CRED_ICON[c.kind]||'card')+esc(c.label.split(' (')[0])+(c.vetted==='provider'?' · '+esc(pname(data)):'')+(c.current?'':' (expired)')+'</span>').join('')+'</span>':'<span class="wk-muted">No cards on file yet</span>';

 function today(){
  const d=data;
  let h='<div class="wk-panel"><h3>'+wk('duty')+' On today, '+esc(nice(d.today))+'</h3>'+(d.onDuty?'<p class="wk-duty">'+wk('manager','wk-icon wk-icon-lg')+'<span><strong>'+esc(d.onDuty.who)+'</strong> is duty manager, '+esc(d.onDuty.starts+' to '+d.onDuty.ends)+'. If something comes up, they’re your first call.</span></p>':'<p class="wk-muted">No duty manager on the roster today.</p>')+
   (d.team.length?'<ul class="wk-list">'+d.team.map(s=>'<li>'+wk(AREA_ICON[Object.keys(d.options.areas).find(k=>d.options.areas[k]===s.area)]||'staff')+'<span><strong>'+esc(s.who)+'</strong> '+esc(s.area)+', '+esc(s.starts+' to '+s.ends)+(s.duty?' · duty manager':'')+'</span></li>').join('')+'</ul>':'')+'</div>';
  if(d.bookingsToday?.length)h+='<div class="wk-panel"><h3>'+wk('booking')+' Functions on today</h3><ul class="wk-list">'+d.bookingsToday.map(b=>'<li class="wk-shift">'+wk('events','wk-icon wk-icon-lg')+'<div><strong>'+esc(b.starts+' to '+b.ends+' · '+b.title)+'</strong><span>'+esc([b.spaces.join(', '),b.guests?b.guests+' guests':'',b.bar!=='No bar'?b.bar:'',b.catering!=='No catering'?b.catering:'',b.entertainment!=='None'?b.entertainment:''].filter(Boolean).join(' · '))+'</span>'+(b.kids?'<small class="wk-check check">'+wk('card')+' Children attending</small>':'')+(b.runSheet?'<small>'+wk('note')+' '+esc(b.runSheet)+'</small>':'')+'</div></li>').join('')+'</ul></div>';
  if(d.duty){
   const du=d.duty,o=d.options,box=(k,l)=>'<label class="ops-check"><input type="checkbox" name="'+k+'"'+(du.checks[k]?' checked':'')+(du.closed?' disabled':'')+'> '+esc(l)+'</label>';
   h+='<form class="wk-panel" data-wk-duty><h3>'+wk('duty')+' Your duty log</h3>'+(du.lastHandover?.handover?'<p class="wk-handover">'+wk('note')+'<span><strong>Last handover ('+esc(nice(du.lastHandover.day))+'):</strong> '+esc(du.lastHandover.handover)+'</span></p>':'')+
    '<fieldset><legend>Opening up</legend>'+Object.entries(o.dutyOpen).map(([k,l])=>box(k,l)).join('')+'</fieldset>'+
    '<label>Notes from the day<textarea name="notes" rows="3" maxlength="1500"'+(du.closed?' disabled':'')+'>'+esc(du.notes)+'</textarea></label>'+
    '<label>Anything that went wrong? (refused service, injuries, complaints, damage)<textarea name="incidents" rows="3" maxlength="1500" placeholder="What happened, first names only, and what you did. Injuries also go to the committee."'+(du.closed?' disabled':'')+'>'+esc(du.incidents)+'</textarea></label>'+
    '<fieldset><legend>Closing up</legend>'+Object.entries(o.dutyClose).map(([k,l])=>box(k,l)).join('')+'</fieldset>'+
    '<label>Handover for the next duty manager<textarea name="handover" rows="2" maxlength="1500"'+(du.closed?' disabled':'')+'>'+esc(du.handover)+'</textarea></label>'+
    (du.closed?'<p class="wk-ok">'+wk('lock')+' Closed for the day. Thanks!</p>':'<div class="wk-actions"><button type="submit">Save</button><button type="submit" class="outline" data-close>Close the day</button></div>')+'</form>';
  }
  return h;
 }
 function sheetForm(s){
  const t=s.timesheet;
  if(t?.state==='approved')return '<em class="wk-ok">'+wk('check')+' Approved: '+esc(t.started+' to '+t.finished)+' ('+t.hours+' hours)</em>';
  if(s.day>data.today)return '';
  return (t?.state==='queried'?'<p class="wk-flag">'+wk('alert')+' '+esc(t.queryNote)+'</p>':'')+'<form class="wk-hours" data-wk-hours="'+esc(s.id)+'"><label>Started<input type="time" name="started" required value="'+esc(t?.started||s.starts)+'"></label><label>Finished<input type="time" name="finished" required value="'+esc(t?.finished||s.ends)+'"></label><label>Unpaid break (mins)<input type="number" name="breakMins" min="0" max="600" step="5" value="'+esc(t?.breakMins??0)+'"></label><label class="wk-wide">Note (optional)<input name="note" maxlength="300" value="'+esc(t?.note||'')+'"></label><button type="submit">'+(t?'Update my hours':'Send my hours')+'</button>'+(t?'<span class="wk-muted">'+esc(SHEET[t.state]||t.state)+'</span>':'')+'</form>';
 }
 function shifts(){
  const d=data,up=d.myShifts.filter(s=>s.day>=d.today),past=d.myShifts.filter(s=>s.day<=d.today).reverse();
  const row=s=>'<li class="wk-shift">'+wk(AREA_ICON[s.area]||'shift','wk-icon wk-icon-lg')+'<div><strong>'+esc(nice(s.day))+', '+esc(s.starts+' to '+s.ends)+'</strong><span>'+esc(s.areaLabel+(s.title?' · '+s.title:'')+(s.duty?' · duty manager':''))+'</span>'+(s.note?'<small>'+esc(s.note)+'</small>':'')+sheetForm(s)+'</div></li>';
  return '<div class="wk-panel"><h3>'+wk('shift')+' Coming up</h3>'+(up.length?'<ul class="wk-list">'+up.map(row).join('')+'</ul>':'<p class="wk-muted">Nothing on the roster for you yet.</p>')+
   '<h3>'+wk('timesheet')+' Enter your hours</h3><p class="wk-muted">After each shift, put in when you actually started and finished. The manager checks them before they go to payroll.</p>'+(past.length?'<ul class="wk-list">'+past.map(row).join('')+'</ul>':'<p class="wk-muted">No past shifts in the last two weeks.</p>')+
   '<form class="wk-panel-inner" data-wk-avail><h3>'+wk('roster')+' When you can work</h3><label>Tell the manager your usual availability<textarea name="availability" rows="2" maxlength="400" placeholder="e.g. Weeknights after 4, not Sunday mornings">'+esc(d.staff.availability)+'</textarea></label><button type="submit">Save</button></form></div>';
 }
 function open(){
  const d=data;
  return '<div class="wk-panel"><h3>'+wk('hand')+' Open shifts in your areas</h3>'+(d.open.length?'<ul class="wk-list">'+d.open.map(s=>'<li class="wk-shift">'+wk(AREA_ICON[s.area]||'open','wk-icon wk-icon-lg')+'<div><strong>'+esc(nice(s.day))+', '+esc(s.starts+' to '+s.ends)+'</strong><span>'+esc(s.areaLabel+(s.title?' · '+s.title:''))+'</span></div><div class="wk-actions">'+
   (s.handUp?'<em class="wk-ok">'+wk('hand')+' Hand up</em><button type="button" class="outline" data-wk-hand="down" data-id="'+esc(s.id)+'">Take it down</button>':'<button type="button" data-wk-hand="up" data-id="'+esc(s.id)+'">Put my hand up</button>')+'</div></li>').join('')+'</ul><p class="wk-muted">Putting your hand up tells the manager you can do it. It’s yours once they give it to you.</p>':'<p class="wk-muted">No open shifts right now. You’ll get a message when there are.</p>')+'</div>';
 }
 function shiftForm(s={}){
  const o=data.options,people=committee?data.staff.filter(p=>p.state==='active'):data.people;
  return '<form class="wk-form" data-wk-shift'+(s.id?' data-id="'+esc(s.id)+'"':'')+'>'+
   '<label>Day<input type="date" name="day" required value="'+esc(s.day||data.range.from)+'"></label><label>Start<input type="time" name="starts" required value="'+esc(s.starts||'16:00')+'"></label><label>Finish<input type="time" name="ends" required value="'+esc(s.ends||'22:00')+'"></label>'+
   '<label>Area<select name="area">'+Object.entries(o.areas).map(([k,l])=>'<option value="'+k+'"'+(s.area===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'+
   '<label>Who<select name="staffId"><option value="">Open shift</option>'+people.map(p=>'<option value="'+esc(p.id)+'"'+(s.staffId===p.id?' selected':'')+'>'+esc(p.name+(p.position?' ('+p.position+')':''))+'</option>').join('')+'</select></label>'+
   '<label>What for (optional)<input name="title" maxlength="80" value="'+esc(s.title||'')+'" placeholder="e.g. Friday social, wedding function"></label>'+
   '<label class="ops-check"><input type="checkbox" name="duty"'+(s.duty?' checked':'')+'> Duty manager for the day</label><label class="ops-check"><input type="checkbox" name="publicHoliday"'+(s.publicHoliday?' checked':'')+'> Public holiday</label>'+
   '<label class="wk-wide">Note (optional)<input name="note" maxlength="300" value="'+esc(s.note||'')+'"></label>'+
   '<div class="wk-actions"><button type="submit">'+(s.id?'Save shift':'Add shift')+'</button>'+(s.id?'<button type="button" class="outline" data-wk-cancel-edit>Cancel</button><button type="button" class="outline danger" data-wk-cancel-shift="'+esc(s.id)+'">Remove shift</button>':'')+'</div></form>';
 }
 function roster(){
  const d=data,days=[...Array(14)].map((_,i)=>plus(d.range.from,i)),people=committee?d.staff:d.people;
  const drafts=d.roster.filter(s=>s.state==='draft').length;
  let h='<div class="wk-panel"><div class="wk-weeknav"><button type="button" class="outline" data-wk-from="'+plus(d.range.from,-14)+'">← Earlier</button><strong>'+esc(nice(d.range.from)+' to '+nice(d.range.to))+'</strong><button type="button" class="outline" data-wk-from="'+plus(d.range.from,14)+'">Later →</button></div>'+
   (drafts?'<p class="wk-flag">'+wk('alert')+' '+drafts+' draft shift'+(drafts>1?'s':'')+'. Staff can’t see them until you publish. <button type="button" data-wk-publish>Publish these two weeks</button></p>':'')+
   '<details class="wk-add"'+(editShift==='new'?' open':'')+'><summary>'+wk('open')+' Add a shift</summary>'+shiftForm()+'</details>';
  for(const day of days){
   const list=d.roster.filter(s=>s.day===day),checks=d.checks.filter(c=>c.day===day&&!c.shiftId);
   if(!list.length)continue;
   h+='<section class="wk-day"><h4>'+esc(nice(day))+'</h4>'+checks.map(c=>'<p class="wk-check '+c.level+'">'+wk(c.level==='stop'?'alert':'note')+esc(c.text)+'</p>').join('')+'<ul class="wk-list">'+list.map(s=>{
    if(editShift===s.id)return '<li>'+shiftForm(s)+'</li>';
    const mine=d.checks.filter(c=>c.shiftId===s.id&&!/^Open shift:/.test(c.text)),hands=(s.hands||[]).map(id=>people.find(p=>p.id===id)).filter(Boolean);
    return '<li class="wk-shift'+(s.staffId?'':' open')+'">'+wk(AREA_ICON[s.area]||'shift','wk-icon wk-icon-lg')+'<div><strong>'+esc(s.starts+' to '+s.ends)+' · '+esc(s.areaLabel)+'</strong><span>'+(s.staffId?esc(s.who):'Open shift')+(s.duty?' · duty manager':'')+(s.title?' · '+esc(s.title):'')+(s.state==='draft'?' · draft':'')+(s.publicHoliday?' · public holiday':'')+'</span>'+
     mine.map(c=>'<small class="wk-check '+c.level+'">'+wk(c.level==='stop'?'alert':'note')+esc(c.text)+'</small>').join('')+
     (hands.length?'<small>'+wk('hand')+' Hands up: '+hands.map(p=>'<button type="button" class="linkish" data-wk-assign="'+esc(s.id)+'" data-staff="'+esc(p.id)+'">'+esc(p.firstName)+'</button>').join(', ')+'</small>':'')+
     '</div><div class="wk-actions"><button type="button" class="outline" data-wk-edit-shift="'+esc(s.id)+'">Edit</button></div></li>'}).join('')+'</ul></section>';
  }
  if(!d.roster.length)h+='<p class="wk-muted">No shifts in these two weeks yet. Add the first one above.</p>';
  return h+'</div>';
 }
 function hours(){
  const list=committee?data.timesheets:data.approvals.concat([]);
  const rows=list.filter(t=>committee||t.state!=='approved');
  return '<div class="wk-panel"><h3>'+wk('timesheet')+' Hours'+(committee?' (last four weeks, and anything waiting)':' waiting for you')+'</h3>'+(rows.length?'<ul class="wk-list">'+rows.map(t=>'<li class="wk-shift">'+wk(t.state==='approved'?'check':t.state==='queried'?'alert':'timesheet','wk-icon wk-icon-lg')+'<div><strong>'+esc(t.who+', '+nice(t.day))+'</strong><span>'+esc(t.area+' · rostered '+t.rostered+' · worked '+t.started+' to '+t.finished+(t.breakMins?' less '+t.breakMins+' min break':'')+' = '+t.hours+' hours')+'</span>'+
   (t.note?'<small>'+esc(t.note)+'</small>':'')+(t.queryNote&&t.state==='queried'?'<small class="wk-check check">'+esc('You asked: '+t.queryNote)+'</small>':'')+(t.corrections?'<small>'+wk('note')+' Corrected '+t.corrections+' time'+(t.corrections>1?'s':'')+', earlier values kept</small>':'')+(t.exportedAt?'<small>'+wk('export')+' Sent to payroll</small>':'')+
   (fixSheet===t.id?'<form class="wk-hours" data-wk-correct="'+esc(t.id)+'"><label>Started<input type="time" name="started" required value="'+esc(t.started)+'"></label><label>Finished<input type="time" name="finished" required value="'+esc(t.finished)+'"></label><label>Break (mins)<input type="number" name="breakMins" min="0" value="'+esc(t.breakMins)+'"></label><label class="wk-wide">Why it’s being corrected<input name="reason" required maxlength="300"></label><button type="submit">Save correction</button></form>':'')+
   '</div><div class="wk-actions">'+(t.state!=='approved'?'<button type="button" data-wk-approve="'+esc(t.id)+'">Approve</button><button type="button" class="outline" data-wk-query="'+esc(t.id)+'">Ask them to check</button>':(!t.exportedAt&&fixSheet!==t.id?'<button type="button" class="outline" data-wk-fix="'+esc(t.id)+'">Correct</button>':''))+'</div></li>').join('')+'</ul>':'<p class="wk-muted">Nothing waiting. Nice.</p>')+'</div>';
 }
 function team(){
  const d=data,people=(committee?d.staff:d.people).filter(p=>p.state==='active'),o=d.options;
  return '<div class="wk-panel"><h3>'+wk('card')+' Team and their cards</h3><p class="wk-muted">Record a card when you’ve seen it with your own eyes: what it is and when it runs out. We’d leave out the card number and skip the copy.</p><ul class="wk-list">'+people.map(p=>'<li class="wk-shift">'+wk(p.manager?'manager':AREA_ICON[p.areas[0]]||'staff','wk-icon wk-icon-lg')+'<div><strong>'+esc(p.name)+'</strong><span>'+esc((p.position||'Role not set')+' · '+p.kindLabel+(p.employer==='provider'?' · placed by '+pname(data):'')+(p.areas.length?' · '+p.areas.map(a=>o.areas[a]).join(', '):''))+(p.manager?' · club manager':'')+(p.events?' · events and entertainment manager':'')+(p.canDuty&&!p.manager&&!p.events?' · can be duty manager':'')+'</span>'+credChips(p)+
   (p.availability?'<small>'+wk('roster')+' '+esc(p.availability)+'</small>':'')+
   '<details class="wk-add"><summary>'+wk('card')+' Record a card or certificate</summary><form class="wk-form" data-wk-cred="'+esc(p.id)+'"><label>What<select name="kind">'+Object.entries(o.creds).map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('')+'</select></label><label>Runs out (leave blank if it doesn’t)<input type="date" name="expiresOn"></label><label>Who checked it<select name="vetted">'+Object.entries(o.vetted).map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('')+'</select></label><label class="wk-wide">Note (optional, no numbers)<input name="note" maxlength="200" placeholder="e.g. Sighted the original"></label><button type="submit">Save</button></form></details>'+
   (p.creds.length?'<small>'+p.creds.map(c=>'<button type="button" class="linkish" data-wk-cred-remove="'+esc(c.id)+'">Remove '+esc(c.label.split(' (')[0])+'</button>').join(' · ')+'</small>':'')+'</div></li>').join('')+'</ul></div>';
 }
 function staffForm(p){
  const o=data.options;
  return '<form class="wk-form" data-wk-staff="'+esc(p.id)+'"><label>Job title<input name="position" maxlength="60" value="'+esc(p.position)+'" placeholder="e.g. Bar attendant, Head coach, Chef"></label>'+
   '<label>Who employs them<select name="employer"><option value="club">The club employs them</option><option value="provider"'+(p.employer==='provider'?' selected':'')+(data.provider?.decided||p.employer==='provider'?'':' disabled')+'>Placed by '+esc(pname(data))+(data.provider?.decided?'':' (once the committee decides)')+'</option></select></label>'+
   '<label>How they’re engaged<select name="kind">'+Object.entries(o.kinds).map(([k,l])=>'<option value="'+k+'"'+(p.kind===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'+
   '<label>Award<select name="award">'+Object.entries(o.awards).map(([k,l])=>'<option value="'+k+'"'+(p.award===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>'+
   '<label>Level or classification<input name="level" maxlength="40" value="'+esc(p.level)+'" placeholder="From the award, e.g. Level 2"></label>'+
   '<label>Base hourly rate ($)<input name="rate" inputmode="decimal" value="'+esc(p.rate==='0.00'?'':p.rate)+'" placeholder="From the Fair Work pay guide"></label>'+
   '<label>Employee ID in the payroll software (ours, or '+esc(pname(data))+'’s)<input name="payrollId" maxlength="40" value="'+esc(p.payrollId)+'" placeholder="Not their tax file number"></label>'+
   '<label>Started<input type="date" name="startedOn" value="'+esc(p.startedOn)+'"></label>'+
   '<fieldset class="wk-wide"><legend>Areas they work in</legend>'+Object.entries(o.areas).map(([k,l])=>'<label class="ops-check"><input type="checkbox" name="areas" value="'+k+'"'+(p.areas.includes(k)?' checked':'')+'> '+esc(l)+'</label>').join('')+'</fieldset>'+
   '<fieldset class="wk-wide"><legend>Responsibilities</legend><label class="ops-check"><input type="checkbox" name="manager"'+(p.manager?' checked':'')+'> Club manager (runs rosters, approves hours, exports payroll)</label><label class="ops-check"><input type="checkbox" name="events"'+(p.events?' checked':'')+'> Events and entertainment manager (rosters and functions)</label><label class="ops-check"><input type="checkbox" name="canDuty"'+(p.canDuty?' checked':'')+'> Can be duty manager</label></fieldset>'+
   '<div class="wk-actions"><button type="submit">Save</button><button type="button" class="outline" data-wk-cancel-edit>Cancel</button><button type="button" class="outline danger" data-wk-end="'+esc(p.id)+'">They’ve finished up</button></div></form>';
 }
 function staff(){
  const d=data,active=d.staff.filter(p=>p.state==='active'),past=d.staff.filter(p=>p.state!=='active');
  return '<div class="wk-panel"><h3>'+wk('manager')+' Staff and pay</h3><p class="wk-muted">Pay rates come from the Fair Work pay guide for the award and level. Tax file numbers, bank and super details live only in the payroll software. If and when the club gets going, it could employ its own people, or hand that over to Ready SET Co-op, the proposed island co-op that aims to make employment, training and compliance simple and stress-free for island clubs, not-for-profits, community groups and businesses. Ready SET Co-op could pre-vet, train, employ and pay some or all of the team. Either way, the roster and the hours would stay with the club.</p>'+
   '<form class="wk-form" data-wk-add><label class="wk-wide">Add someone who’s already a member: their username or email<input name="member" required maxlength="120"></label><label>Starting<input type="date" name="startedOn"></label><button type="submit">Add to staff</button></form>'+
   '<ul class="wk-list">'+active.map(p=>editStaff===p.id?'<li>'+staffForm(p)+'</li>':'<li class="wk-shift">'+wk(p.manager?'manager':p.events?'events':AREA_ICON[p.areas[0]]||'staff','wk-icon wk-icon-lg')+'<div><strong>'+esc(p.name)+(p.manager?' · club manager':'')+(p.events?' · events and entertainment manager':'')+'</strong><span>'+esc((p.position||'Job title not set')+' · '+(p.employer==='provider'?pname(data)+' · ':'')+p.kindLabel+(p.awardLabel&&p.kind!=='volunteer'&&p.kind!=='contractor'?' · '+p.awardLabel+(p.level?', '+p.level:''):'')+(Number(p.rate)?' · $'+p.rate+'/hr':''))+'</span>'+
    (p.kind!=='volunteer'&&p.kind!=='contractor'&&!p.payrollId?'<small class="wk-check check">'+wk('note')+(p.employer==='provider'?' Add '+esc(pname(data))+'’s employee ID for them, so the hours match up.':' Add their payroll software ID before the first pay run.')+'</small>':'')+'</div><div class="wk-actions"><button type="button" class="outline" data-wk-edit-staff="'+esc(p.id)+'">Edit</button></div></li>').join('')+'</ul>'+
   (past.length?'<details><summary>Past staff ('+past.length+')</summary><ul class="wk-list">'+past.map(p=>'<li>'+esc(p.name+' · finished '+p.endedOn)+'</li>').join('')+'</ul><p class="wk-muted">Their records stay for 7 years, as Fair Work requires.</p></details>':'')+'</div>';
 }
 function setup(){
  const pv=data.provider||{};
  return '<form class="wk-panel" data-wk-provider><h3>'+wk('staff')+' Who might employ our staff</h3><p>'+(pv.decided?'The committee has decided Ready SET Co-op can place people here. They’d pre-vet, train, employ and pay the people they place, and anyone not marked as placed stays with the club. It’s not set in stone: we can change our minds as the seasons go.':'If and when the club gets off the ground, it could employ its own people, or it could hand that over to Ready SET Co-op. Ready SET Co-op, the Ready Sustainable Employment and Training Cooperative, is a newly proposed co-op that aims to make employment, volunteering, training and compliance simple and stress-free for island clubs, not-for-profits, unincorporated community groups, companies, businesses and sole traders looking to grow. It could start with training and an extra pair of hands when things get busy, and take on more as the seasons go. A future committee would make the call. <a href="https://readysetco-op.com/" target="_blank" rel="noopener">Have a look at Ready SET Co-op</a>.')+'</p>'+
   '<input type="hidden" name="name" value="Ready SET Co-op"><div class="wk-form"><label class="ops-check wk-wide"><input type="checkbox" name="decided"'+(pv.decided?' checked':'')+'> The committee has decided to bring Ready SET Co-op in for some or all of our staff</label></div><div class="wk-actions"><button type="submit">Save</button></div></form>'+
  '<div class="wk-panel"><h3>'+wk('check')+' Before the first pay, and keeping it right</h3><p class="wk-muted">Tick each one off as the committee sorts it. Each link goes to the official page.</p><ul class="wk-list">'+data.setup.map(s=>'<li class="wk-setup">'+wk(s.done?'check':'open','wk-icon wk-icon-lg')+'<div><strong>'+esc(s.label)+'</strong><span>'+(s.provider?'The club, or '+esc(pname(data))+' if it’s brought in · ':'')+'<a href="'+esc(s.link)+'" target="_blank" rel="noopener">How to</a>'+(s.done?' · done '+esc(new Date(s.at).toLocaleDateString('en-AU',{timeZone:'Australia/Brisbane'})):'')+(s.note?' · '+esc(s.note):'')+'</span></div><div class="wk-actions"><button type="button" class="'+(s.done?'outline':'')+'" data-wk-setup="'+esc(s.key)+'" data-done="'+(s.done?'0':'1')+'">'+(s.done?'Untick':'Done')+'</button></div></li>').join('')+'</ul></div>';
 }
 function payroll(){
  const end=data.today||data.range.to,start=plus(end,-13);
  return '<form class="wk-panel" data-wk-payroll><h3>'+wk('pay')+' Send approved hours to payroll</h3><p>Pick the pay period, download the hours, and import them into the payroll software. It works out penalty rates, tax and super, reports to the ATO through Single Touch Payroll, and sends pay slips (due within one working day of payday). Super has to land in each fund within 7 business days of payday.</p>'+
   '<div class="wk-form"><label>From<input type="date" name="from" required value="'+start+'"></label><label>To<input type="date" name="to" required value="'+end+'"></label><label>Whose staff<select name="employer"><option value="club">Club employees (our payroll)</option>'+(data.provider?.decided?'<option value="provider">Placed by '+esc(pname(data))+' (send to them)</option>':'')+'<option value="">Everyone</option></select></label></div>'+
   '<div class="wk-actions"><button type="submit">'+wk('export')+' Download the hours (CSV)</button><button type="button" class="outline" data-wk-mark>Mark these as sent to payroll</button></div>'+
   '<p class="wk-muted">Only approved hours for employees are included. Volunteers aren’t paid, and contractors send the club an invoice. If '+esc(pname(data))+' has been brought in, send them the file for the people they place: they’d pay them, look after tax, super and STP, and invoice the club.</p></form>';
 }
 function logs(){
  const list=committee?data.duty:data.dutyLogs;
  return '<div class="wk-panel"><h3>'+wk('note')+' Duty logs</h3>'+(list.length?'<ul class="wk-list">'+list.map(l=>'<li class="wk-shift">'+wk(l.incidents?'alert':l.closed?'lock':'duty','wk-icon wk-icon-lg')+'<div><strong>'+esc(nice(l.day)+' · '+l.who)+(l.closed?'':' · still open')+'</strong>'+(l.incidents?'<small class="wk-check stop">'+esc(l.incidents)+'</small>':'')+(l.notes?'<small>'+esc(l.notes)+'</small>':'')+(l.handover?'<small>'+wk('swap')+' '+esc(l.handover)+'</small>':'')+'</div></li>').join('')+'</ul>':'<p class="wk-muted">No duty logs yet.</p>')+'</div>';
 }
 const BSTATE_ICON={enquiry:'note',held:'lock',confirmed:'check',completed:'check',declined:'alert',cancelled:'alert'};
 const NEXT={enquiry:[['held','Hold the date'],['confirmed','Confirm'],['declined','Decline']],held:[['confirmed','Confirm'],['enquiry','Back to enquiry'],['declined','Decline'],['cancelled','Cancel']],confirmed:[['completed','Mark as done'],['held','Back on hold'],['cancelled','Cancel']],declined:[['enquiry','Reopen']],cancelled:[['enquiry','Reopen']],completed:[]};
 const opts=(list,v)=>Object.entries(list).map(([k,l])=>'<option value="'+k+'"'+(v===k?' selected':'')+'>'+esc(l)+'</option>').join('');
 function bookingForm(b={}){
  const o=data.venueOptions,sp=data.spaces.filter(s=>s.active||b.spaceIds?.includes(s.id));
  return '<form class="wk-form" data-wk-booking'+(b.id?' data-id="'+esc(b.id)+'"':'')+'>'+
   '<label class="wk-wide">Name for it<input name="title" required maxlength="90" value="'+esc(b.title||'')+'" placeholder="e.g. Sam’s 40th, Rotary breakfast, beach volleyball clinic"></label>'+
   '<label>What kind<select name="kind">'+opts(o.bookingKinds,b.kind)+'</select></label><label>Day<input type="date" name="day" required value="'+esc(b.day||data.today)+'"></label><label>Start<input type="time" name="starts" required value="'+esc(b.starts||'18:00')+'"></label><label>Finish<input type="time" name="ends" required value="'+esc(b.ends||'22:00')+'"></label>'+
   '<label>Setup (mins before)<input type="number" name="setupMins" min="0" max="480" step="15" value="'+esc(b.setupMins??30)+'"></label><label>Pack-down (mins after)<input type="number" name="packdownMins" min="0" max="480" step="15" value="'+esc(b.packdownMins??30)+'"></label><label>Guests<input type="number" name="guests" min="0" value="'+esc(b.guests||'')+'"></label>'+
   '<fieldset class="wk-wide"><legend>Spaces</legend>'+(sp.length?sp.map(s=>'<label class="ops-check"><input type="checkbox" name="spaceIds" value="'+esc(s.id)+'"'+(b.spaceIds?.includes(s.id)?' checked':'')+'> '+esc(s.name)+' (up to '+Math.max(s.seated,s.standing)+')</label>').join(''):'<span class="wk-muted">Add your spaces on the Spaces tile first.</span>')+'</fieldset>'+
   '<label>Catering<select name="catering">'+opts(o.catering,b.catering)+'</select></label><label>Bar<select name="bar">'+opts(o.bar,b.bar)+'</select></label><label>Entertainment<select name="entertainment">'+opts(o.entertainment,b.entertainment)+'</select></label>'+
   '<label class="ops-check"><input type="checkbox" name="kids"'+(b.kids?' checked':'')+'> Children attending</label>'+
   '<label class="wk-wide">Entertainment details<input name="entertainmentNotes" maxlength="400" value="'+esc(b.entertainmentNotes||'')+'" placeholder="Who, set times, power and sound needs"></label>'+
   '<label class="wk-wide">Screens, mics and room setup<input name="av" maxlength="300" value="'+esc(b.av||'')+'" placeholder="e.g. Projector, two mics, theatre seating for 40"></label>'+
   '<label>Contact name<input name="contactName" required maxlength="80" value="'+esc(b.contactName||'')+'"></label><label>Email<input type="email" name="contactEmail" maxlength="120" value="'+esc(b.contactEmail||'')+'"></label><label>Phone<input name="contactPhone" maxlength="30" value="'+esc(b.contactPhone||'')+'"></label><label>Organisation<input name="organisation" maxlength="80" value="'+esc(b.organisation||'')+'"></label>'+
   '<label>Quote ($)<input name="quote" inputmode="decimal" value="'+esc(b.quote&&b.quote!=='0.00'?b.quote:'')+'" placeholder="'+esc(b.suggestedQuote?'Suggested '+b.suggestedQuote:'')+'"></label><label>Deposit ($)<input name="deposit" inputmode="decimal" value="'+esc(b.deposit&&b.deposit!=='0.00'?b.deposit:'')+'"></label><label class="ops-check"><input type="checkbox" name="depositPaid"'+(b.depositPaid?' checked':'')+'> Deposit received</label>'+
   '<label class="wk-wide">Notes<textarea name="notes" rows="2" maxlength="1000">'+esc(b.notes||'')+'</textarea></label>'+
   '<label class="wk-wide">Run sheet for the night (staff see this on the day)<textarea name="runSheet" rows="3" maxlength="3000" placeholder="17:30 setup · 18:00 doors · 19:00 speeches · 19:30 buffet · 22:30 last drinks">'+esc(b.runSheet||'')+'</textarea></label>'+
   '<div class="wk-actions"><button type="submit">'+(b.id?'Save booking':'Add booking')+'</button>'+(b.id?'<button type="button" class="outline" data-wk-cancel-edit>Cancel</button>':'')+'</div></form>';
 }
 function bookings(){
  const d=data,live=['enquiry','held','confirmed'],list=d.bookings.filter(b=>show==='live'?live.includes(b.state):!live.includes(b.state));
  return '<div class="wk-panel"><h3>'+wk('booking')+' Bookings</h3><p class="wk-muted">New enquiries from the Hire the club page land here. Hold the date while you sort a quote, then confirm. Payments aren’t taken on the site: the Treasurer sends the invoice.</p>'+
   '<div class="fc-filter" role="group" aria-label="Show bookings"><button type="button" data-wk-show="live" aria-pressed="'+(show==='live')+'">Coming up</button><button type="button" data-wk-show="past" aria-pressed="'+(show!=='live')+'">Done, declined and cancelled</button></div>'+
   '<details class="wk-add"'+(editBooking==='new'?' open':'')+'><summary>'+wk('open')+' Add a booking</summary>'+bookingForm()+'</details>'+
   (list.length?'<ul class="wk-list">'+list.map(b=>editBooking===b.id?'<li>'+bookingForm(b)+'</li>':'<li class="wk-shift">'+wk(BSTATE_ICON[b.state]||'booking','wk-icon wk-icon-lg')+'<div><strong>'+esc(nice(b.day)+', '+b.starts+' to '+b.ends+' · '+b.title)+'</strong><span>'+esc(b.stateLabel+' · '+b.ref+' · '+b.kindLabel+(b.guests?' · '+b.guests+' guests':'')+(b.spaces.length?' · '+b.spaces.join(', '):''))+'</span>'+
    '<span>'+esc([b.cateringLabel,b.barLabel,b.entertainment!=='none'?b.entertainmentLabel:''].filter(x=>x&&!/^No /.test(x)).join(' · '))+'</span>'+
    '<small>'+wk('staff')+' '+esc(b.contactName+(b.organisation?', '+b.organisation:''))+(b.contactEmail?' · <a href="mailto:'+esc(b.contactEmail)+'?subject='+encodeURIComponent('Your booking '+b.ref)+'">'+esc(b.contactEmail)+'</a>':'')+(b.contactPhone?' · <a href="tel:'+esc(b.contactPhone.replace(/[^\d+]/g,''))+'">'+esc(b.contactPhone)+'</a>':'')+'</small>'+
    (Number(b.quote)?'<small>'+wk('pay')+' Quote $'+esc(b.quote)+(Number(b.deposit)?' · deposit $'+esc(b.deposit)+(b.depositPaid?' received':' not yet received'):'')+'</small>':b.suggestedQuote&&Number(b.suggestedQuote)?'<small>'+wk('pay')+' Suggested quote from the space prices: $'+esc(b.suggestedQuote)+'</small>':'')+
    (b.shifts?'<small>'+wk('roster')+' '+b.shifts+' shift'+(b.shifts>1?'s':'')+' on the roster</small>':'')+(b.stateNote?'<small>'+wk('note')+' '+esc(b.stateNote)+'</small>':'')+
    b.checks.map(c=>'<small class="wk-check '+c.level+'">'+wk(c.level==='stop'?'alert':'note')+esc(c.text)+'</small>').join('')+
    '</div><div class="wk-actions"><button type="button" class="outline" data-wk-edit-booking="'+esc(b.id)+'">Edit</button>'+(NEXT[b.state]||[]).map(([s,l])=>'<button type="button" class="'+(s==='confirmed'||s==='held'?'':'outline')+'" data-wk-bstate="'+s+'" data-id="'+esc(b.id)+'">'+esc(l)+'</button>').join('')+(['held','confirmed'].includes(b.state)?'<button type="button" class="outline" data-wk-bstaff="'+esc(b.id)+'">'+wk('roster')+' Put the shifts on the roster</button>':'')+'</div></li>').join('')+'</ul>':'<p class="wk-muted">Nothing here yet.</p>')+'</div>';
 }
 function spaceForm(s={}){
  const o=data.venueOptions;
  return '<form class="wk-form" data-wk-space'+(s.id?' data-id="'+esc(s.id)+'"':'')+'><label>Name<input name="name" required maxlength="60" value="'+esc(s.name||'')+'" placeholder="e.g. Conference room"></label><label>Type<select name="kind">'+opts(o.spaceKinds,s.kind)+'</select></label><label>Seated<input type="number" name="seated" min="0" value="'+esc(s.seated||'')+'"></label><label>Standing<input type="number" name="standing" min="0" value="'+esc(s.standing||'')+'"></label><label>Per hour ($)<input name="hourly" inputmode="decimal" value="'+esc(s.hourly&&s.hourly!=='0.00'?s.hourly:'')+'"></label><label>Full day ($)<input name="day" inputmode="decimal" value="'+esc(s.day&&s.day!=='0.00'?s.day:'')+'"></label><label>Order on the page<input type="number" name="sort" value="'+esc(s.sort||0)+'"></label>'+
   '<label class="wk-wide">What’s included<input name="features" maxlength="400" value="'+esc(s.features||'')+'" placeholder="e.g. Big screen, video calls, air con, tea and coffee, accessible toilet"></label>'+
   '<label class="ops-check"><input type="checkbox" name="public"'+(s.public===false?'':' checked')+'> Show on the Hire the club page</label><label class="ops-check"><input type="checkbox" name="active"'+(s.active===false?'':' checked')+'> Available to book</label>'+
   '<div class="wk-actions"><button type="submit">'+(s.id?'Save space':'Add space')+'</button>'+(s.id?'<button type="button" class="outline" data-wk-cancel-edit>Cancel</button>':'')+'</div></form>';
 }
 function spaces(){
  const d=data;
  return '<div class="wk-panel"><h3>'+wk('room')+' Spaces to hire</h3><p class="wk-muted">The conference room, function areas, courts and lawn. What you set here shows on the public Hire the club page.</p><details class="wk-add"><summary>'+wk('open')+' Add a space</summary>'+spaceForm()+'</details><ul class="wk-list">'+
   d.spaces.map(s=>editSpace===s.id?'<li>'+spaceForm(s)+'</li>':'<li class="wk-shift">'+wk(s.kind==='room'?'room':s.kind==='kitchen'?'kitchen':s.kind==='function'?'events':'grounds','wk-icon wk-icon-lg')+'<div><strong>'+esc(s.name)+(s.active?'':' · not available')+(s.public?'':' · hidden from the public page')+'</strong><span>'+esc(s.kindLabel+' · '+(s.seated?s.seated+' seated':'')+(s.seated&&s.standing?', ':'')+(s.standing?s.standing+' standing':'')+(Number(s.hourly)?' · $'+s.hourly+'/hr':'')+(Number(s.day)?' · $'+s.day+' a day':''))+'</span>'+(s.features?'<small>'+esc(s.features)+'</small>':'')+'</div><div class="wk-actions"><button type="button" class="outline" data-wk-edit-space="'+esc(s.id)+'">Edit</button></div></li>').join('')+'</ul></div>';
 }
 function render(){
  if(!data)return;
  if(!committee&&!data.staff){root.innerHTML='';return}
  const panel={today,shifts,open,roster,hours,team,staff,setup,payroll,logs,bookings,spaces}[tab];
  const body=tabs();
  root.innerHTML='<p role="status" class="wk-msg'+(bad?' bad':'')+'">'+esc(msg)+'</p>'+body+(panel?panel():'');
 }
 const val=(f,n)=>f.elements[n]?.value??'';
 root.addEventListener('submit',e=>{
  e.preventDefault();const f=e.target;
  if(f.matches('[data-wk-hours]'))return act({action:'hours',shiftId:f.dataset.wkHours,started:val(f,'started'),finished:val(f,'finished'),breakMins:val(f,'breakMins'),note:val(f,'note')},'Hours sent. The manager will check them.');
  if(f.matches('[data-wk-avail]'))return act({action:'availability',availability:val(f,'availability')},'Saved.');
  if(f.matches('[data-wk-duty]')){const checks=Object.fromEntries([...f.querySelectorAll('input[type=checkbox]')].map(i=>[i.name,i.checked]));const close=e.submitter?.hasAttribute('data-close');return act({action:'duty',checks,notes:val(f,'notes'),incidents:val(f,'incidents'),handover:val(f,'handover'),close},close?'Day closed. Thanks for looking after the place.':'Duty log saved.')}
  if(f.matches('[data-wk-shift]'))return act({action:'shift-save',id:f.dataset.id||'',day:val(f,'day'),starts:val(f,'starts'),ends:val(f,'ends'),area:val(f,'area'),staffId:val(f,'staffId'),title:val(f,'title'),duty:f.elements.duty.checked,publicHoliday:f.elements.publicHoliday.checked,note:val(f,'note')},f.dataset.id?'Shift saved.':'Shift added as a draft.');
  if(f.matches('[data-wk-correct]'))return act({action:'correct',id:f.dataset.wkCorrect,started:val(f,'started'),finished:val(f,'finished'),breakMins:val(f,'breakMins'),reason:val(f,'reason')},'Corrected. The earlier values are kept on file.');
  if(f.matches('[data-wk-cred]'))return act({action:'cred-save',staffId:f.dataset.wkCred,kind:val(f,'kind'),expiresOn:val(f,'expiresOn'),vetted:val(f,'vetted'),note:val(f,'note')},'Saved.');
  if(f.matches('[data-wk-add]'))return act({action:'staff-add',member:val(f,'member'),startedOn:val(f,'startedOn')},'Added. Now set their job, pay and areas.');
  if(f.matches('[data-wk-staff]'))return act({action:'staff-save',id:f.dataset.wkStaff,employer:val(f,'employer'),position:val(f,'position'),kind:val(f,'kind'),award:val(f,'award'),level:val(f,'level'),rate:val(f,'rate'),payrollId:val(f,'payrollId'),startedOn:val(f,'startedOn'),areas:[...f.querySelectorAll('[name=areas]:checked')].map(i=>i.value),manager:f.elements.manager.checked,events:f.elements.events.checked,canDuty:f.elements.canDuty.checked},'Saved.');
  if(f.matches('[data-wk-booking]')){const n=x=>f.elements[x];return act({action:'booking-save',id:f.dataset.id||'',title:val(f,'title'),kind:val(f,'kind'),day:val(f,'day'),starts:val(f,'starts'),ends:val(f,'ends'),setupMins:val(f,'setupMins'),packdownMins:val(f,'packdownMins'),guests:val(f,'guests'),spaceIds:[...f.querySelectorAll('[name=spaceIds]:checked')].map(i=>i.value),catering:val(f,'catering'),bar:val(f,'bar'),entertainment:val(f,'entertainment'),kids:n('kids').checked,entertainmentNotes:val(f,'entertainmentNotes'),av:val(f,'av'),contactName:val(f,'contactName'),contactEmail:val(f,'contactEmail'),contactPhone:val(f,'contactPhone'),organisation:val(f,'organisation'),quote:val(f,'quote'),deposit:val(f,'deposit'),depositPaid:n('depositPaid').checked,notes:val(f,'notes'),runSheet:val(f,'runSheet')},f.dataset.id?'Booking saved.':'Booking added as an enquiry.')}
  if(f.matches('[data-wk-provider]'))return act({action:'provider',name:val(f,'name'),decided:f.elements.decided.checked},'Saved.');
  if(f.matches('[data-wk-space]'))return act({action:'space-save',id:f.dataset.id||'',name:val(f,'name'),kind:val(f,'kind'),seated:val(f,'seated'),standing:val(f,'standing'),hourly:val(f,'hourly'),day:val(f,'day'),sort:val(f,'sort'),features:val(f,'features'),public:f.elements.public.checked,active:f.elements.active.checked},'Space saved.');
  if(f.matches('[data-wk-payroll]')){location.href=endpoint+'/payroll.csv?from='+encodeURIComponent(val(f,'from'))+'&to='+encodeURIComponent(val(f,'to'))+'&employer='+encodeURIComponent(val(f,'employer'));msg='Downloading. Once it’s in the payroll software, mark these as sent.';bad=false;return}
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.type==='submit')return;
  const d=b.dataset;
  if(d.wkTab){tab=d.wkTab;msg='';render();root.querySelector('[data-wk-tab="'+tab+'"]')?.focus();return}
  if(d.wkFrom){from=d.wkFrom;load();return}
  if(d.wkShow){show=d.wkShow;render();return}
  if(d.wkEditBooking){editBooking=d.wkEditBooking;render();return}
  if(d.wkEditSpace){editSpace=d.wkEditSpace;render();return}
  if(d.wkBstate){const note=['declined','cancelled'].includes(d.wkBstate)?prompt('A short note for the record (optional)')??'':'';act({action:'booking-state',id:d.id,state:d.wkBstate,note},{held:'Date held.',confirmed:'Confirmed. Now put the shifts on the roster.',completed:'Marked as done.',declined:'Declined.',cancelled:'Cancelled. Its unworked shifts came off the roster.',enquiry:'Back to enquiry.'}[d.wkBstate]);return}
  if(d.wkBstaff)return act({action:'booking-staff',id:d.wkBstaff},'Draft shifts added to the roster. Give them to people, then publish.');
  if(b.hasAttribute('data-wk-publish'))return act({action:'publish',from:data.range.from,to:data.range.to},'Published. Staff have been told.');
  if(d.wkEditShift){editShift=d.wkEditShift;render();return}
  if(d.wkEditStaff){editStaff=d.wkEditStaff;render();return}
  if(b.hasAttribute('data-wk-cancel-edit')){editShift=null;editStaff=null;editBooking=null;editSpace=null;render();return}
  if(d.wkCancelShift){if(confirm('Remove this shift? Anyone rostered on it will be told.'))act({action:'shift-cancel',id:d.wkCancelShift},'Shift removed.');return}
  if(d.wkAssign)return act({action:'assign',shiftId:d.wkAssign,staffId:d.staff},'Shift given. They’ve been told.');
  if(d.wkApprove)return act({action:'approve',id:d.wkApprove},'Approved.');
  if(d.wkQuery){const note=prompt('What should they check?');if(note)act({action:'query',id:d.wkQuery,note},'Asked them to check.');return}
  if(d.wkFix){fixSheet=d.wkFix;render();return}
  if(d.wkHand)return act({action:d.wkHand==='up'?'hand-up':'hand-down',shiftId:d.id},d.wkHand==='up'?'Hand up. The manager will let you know.':'Taken down.');
  if(d.wkCredRemove){if(confirm('Remove this card from their record?'))act({action:'cred-remove',id:d.wkCredRemove},'Removed.');return}
  if(d.wkEnd){const when=prompt('Last day of work (YYYY-MM-DD)?',data.today||'');if(when)act({action:'staff-end',id:d.wkEnd,endedOn:when},'Done. Their future shifts are open again and their records are kept.');return}
  if(d.wkSetup)return act({action:'setup',key:d.wkSetup,done:d.done==='1'},'Saved.');
  if(b.hasAttribute('data-wk-mark')){const f=b.closest('form');if(confirm('Mark approved hours from '+val(f,'from')+' to '+val(f,'to')+' as sent to payroll? After this they can only be fixed in the payroll software.'))act({action:'mark-exported',from:val(f,'from'),to:val(f,'to')},'Marked as sent to payroll.');return}
 });
 return {load,reset(){tab='';from=''}};
}
