import {viewFetch,installExitControl} from './club-view-client.js';
import {cardArtwork} from './card-art.js';
import {ACCESS_GROUPS} from './studio/sandy-access.js';
const $=id=>document.getElementById(id),safe=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let people=[],selected=null,session=null,access=null,lookupMember=null,ownHours=[],helperHours=[],correction=null,report=null,lookupSequence=0;
const clock=new Intl.DateTimeFormat('en-AU',{timeZone:'Australia/Brisbane',dateStyle:'medium',timeStyle:'short'});
const stamp=s=>s?clock.format(new Date(s)):'',hours=n=>(Number(n||0)/60).toLocaleString('en-AU',{maximumFractionDigits:2});
const message=(text,bad=false)=>{$('cards-status').textContent=text;$('cards-status').className='club-status'+(bad?' bad':'')};
async function api(path,method='GET',data){
 const r=await viewFetch(path,{method,credentials:'same-origin',cache:'no-store',...(data===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})});
 const b=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(b.error||'Could not reach the Sandy card service.'),{status:r.status,code:b.code});return b;
}
async function busy(button,work){if(button.disabled)return;button.disabled=true;try{await work()}catch(e){message(e.message,true)}finally{button.disabled=false}}
const idFor=form=>form.dataset.requestId||(form.dataset.requestId=crypto.randomUUID());
const resetId=form=>delete form.dataset.requestId;
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
const downloadJson=(value,name)=>download(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),name);
function setTimes(){
 const end=Math.floor(Date.now()/60000)*60000,toInput=t=>new Date(t+10*3600000).toISOString().slice(0,16),f=$('c-hour-form');
 f.elements.startedAt.value=toInput(end-3600000);f.elements.endedAt.value=toInput(end);f.elements.startedAt.max=toInput(end);f.elements.endedAt.max=toInput(end);
}
function cancelCorrection(){correction=null;const f=$('c-hour-form');f.reset();resetId(f);setTimes();$('c-hour-form-title').textContent='Propose a contribution';$('c-hour-cancel').hidden=true}
function renderCard(){
 const p=selected;if(!p)return;
 const active=p.card?.state==='active'&&p.usable;
 $('card-preview').innerHTML=active?cardArtwork(p):'<div class="card-empty"><p class="eyebrow">YOUR PLACE IN SANDY</p><h2>'+safe(p.name)+'</h2><p>'+(p.usable?'Create a card when you are ready. No points or hours are added by creating one.':'This record is inactive or guardian participation permission is off.')+'</p></div>';
 $('card-live-state').textContent=active?'Card active. Lookup checks its current status every time.':p.card?.state==='revoked'?'This card has been revoked. Create a fresh card when you need one.':'';
 $('card-number').hidden=!active;$('card-number').textContent=active?p.card.code:'';
 $('card-save-tools').hidden=!active;$('card-lost-tools').hidden=p.card?.state!=='active';$('card-issue-form').hidden=active||!p.usable;
 $('card-permission-text').textContent=p.isChild?'I authorise a card for '+p.name+' to use at Sandy events.':'I want a card for use at Sandy events.';
 $('card-issue-form').querySelector('button').textContent=p.isChild?'Create their card':'Create my card';
 $('card-guardian-note').textContent=p.isChild?'You choose for '+p.name+' as their linked guardian. These choices apply to this child only. They do not publish photos, videos or activity reflections.':'You choose whether to keep points, try C-hours or appear publicly. Your QR never contains contact details or a date of birth.';
 const f=$('card-preferences-form'),v=p.preferences;
 for(const key of ['recognitionEnabled','hoursEnabled','leaderboardVisible'])f.elements[key].checked=v[key];f.elements.displayName.value=v.displayName;
 $('c-hour-details').hidden=!v.hoursEnabled||!p.usable;
 $('card-totals').innerHTML=[['Recognition points',p.totals.recognitionPoints],['Of those, fundraising',p.totals.fundraisingPoints],['Confirmed C-hours',hours(p.totals.confirmedMinutes)]].map(([label,count])=>'<div class="club-summary-card"><strong>'+safe(count)+'</strong><span>'+safe(label)+'</span></div>').join('');
}
function hourList(rows,operator){
 if(!rows.length)return '<p>No contributions recorded yet.</p>';
 return rows.map(r=>'<article class="card-history-item" data-hour-id="'+safe(r.id)+'"><h4>'+safe(r.activity)+'</h4><p class="card-history-state">'+safe(r.state)+' · '+safe(r.minutes)+' minutes · '+safe(hours(r.minutes))+' C-hours'+(r.state==='confirmed'?'':' proposed')+'</p><p>'+safe(stamp(r.startedAt))+' to '+safe(stamp(r.endedAt))+'</p><p><strong>Helped:</strong> '+safe(r.beneficiary)+'</p><p>'+safe(r.reflection)+'</p>'+(r.reviewNote?'<p><strong>Review note:</strong> '+safe(r.reviewNote)+'</p>':'')+
  (operator?(r.state==='proposed'&&lookupMember?.canConfirm?'<form class="card-form" data-confirm-hour="'+safe(r.id)+'"><label>How can you confirm this contribution?<input name="reviewNote" maxlength="300" minlength="3" required placeholder="I hosted the stall and helped pack up"></label><label class="club-consent"><input type="checkbox" name="confirmedInContext" required> I can vouch for this voluntary human contribution.</label><button type="submit">Confirm '+safe(r.minutes)+' minutes</button></form>':''):
   '<details><summary>Correct, query or withdraw</summary><div>'+(selected.preferences.hoursEnabled?'<button type="button" data-hour-action="edit">Correct this contribution</button>':'')+'<label>Reason for a query or withdrawal<textarea name="reviewNote" rows="2" maxlength="300"></textarea></label><div class="club-toolbar"><button type="button" data-hour-action="dispute">Query this entry</button><button type="button" data-hour-action="withdraw">Withdraw this entry</button></div></div></details>')+'</article>').join('');
}
function awardList(rows,operator){
 return rows.length?rows.map(r=>'<article class="card-history-item" data-award-id="'+safe(r.id)+'"><h4>'+safe(r.points)+' points · '+safe(r.category)+'</h4><p>'+safe(r.reason)+'</p><p class="card-history-state">'+safe(r.state)+' · '+safe(stamp(r.awardedAt))+'</p>'+(r.reversalReason?'<p>Reversal: '+safe(r.reversalReason)+'</p>':'')+(operator&&r.canReverse&&r.state==='active'?'<details><summary>Reverse an incorrect award</summary><form class="card-form" data-reverse-award="'+safe(r.id)+'"><label>Reason<input name="reason" minlength="3" maxlength="300" required></label><button type="submit">Reverse these points</button></form></details>':'')+'</article>').join(''):'<p>No recognition recorded yet.</p>';
}
async function loadOwnHistory(){
 const p=selected;if(!p)return;
 const [h,r]=await Promise.all([api('/api/member/c-hours?personId='+encodeURIComponent(p.id)),api('/api/member/recognition?personId='+encodeURIComponent(p.id))]);
 if(selected?.id!==p.id)return;
 ownHours=h.entries;$('my-c-hours').innerHTML=hourList(h.entries,false);$('my-recognition').innerHTML=awardList(r.awards,false);
}
async function loadMine(){
 const old=selected?.id,data=await api('/api/member/cards');people=data.people;
 if(!people.length){$('card-member-area').hidden=true;message(data.notice||'No active membership record is linked to this account.',true);return}
 selected=people.find(p=>p.id===old)||people[0];$('card-person').innerHTML=people.map(p=>'<option value="'+safe(p.id)+'">'+safe(p.name)+(p.isChild?' (your child)':' (you)')+'</option>').join('');$('card-person').value=selected.id;$('card-member-area').hidden=false;
 renderCard();await loadOwnHistory();
}
async function loadBoard(){
 try{
  const b=await api('/api/cards/leaderboard');
  $('recognition-board').innerHTML=b.recognition.length?'<table><thead><tr><th scope="col">Place</th><th scope="col">Name</th><th scope="col">Points</th><th scope="col">Fundraising points</th></tr></thead><tbody>'+b.recognition.map(r=>'<tr><td>'+safe(r.rank)+'</td><td>'+safe(r.name)+'</td><td>'+safe(r.points)+'</td><td>'+safe(r.fundraisingPoints)+'</td></tr>').join('')+'</tbody></table>':'<p>No shared recognition yet. The first helpers can lead the way.</p>';
  $('c-hour-board').innerHTML=b.cHours.length?'<table><thead><tr><th scope="col">Place</th><th scope="col">Name</th><th scope="col">C-hours</th></tr></thead><tbody>'+b.cHours.map(r=>'<tr><td>'+safe(r.rank)+'</td><td>'+safe(r.name)+'</td><td>'+safe(hours(r.minutes))+'</td></tr>').join('')+'</tbody></table>':'<p>No confirmed contributions shared yet.</p>';
 }catch{$('recognition-board').textContent='The recognition board could not be loaded.';$('c-hour-board').textContent='Please try again later.'}
}
async function loadHelperHistory(){
 const p=lookupMember;if(!p)return;
 $('helper-recognition').hidden=!p.recognitionEnabled;$('helper-hours').hidden=!p.hoursEnabled;
 $('recognition-form').hidden=!p.canConfirm;
 if(p.recognitionEnabled){const r=await api('/api/cards/recognition?personId='+encodeURIComponent(p.personId));if(lookupMember?.personId===p.personId)$('helper-awards').innerHTML=awardList(r.awards,true)}
 if(p.hoursEnabled){const r=await api('/api/cards/c-hours?personId='+encodeURIComponent(p.personId));if(lookupMember?.personId===p.personId){helperHours=r.entries;$('helper-c-hours').innerHTML=hourList(r.entries,true)}}
}
async function lookup(){
 const sequence=++lookupSequence;
 // Clear the previous person's controls before the request, including on an expired helper grant.
 lookupMember=null;helperHours=[];$('lookup-result').replaceChildren();$('helper-recognition').hidden=true;$('helper-hours').hidden=true;
 const r=await api('/api/cards/lookup','POST',{code:$('card-lookup-form').elements.code.value});
 if(sequence!==lookupSequence)return;
 if(r.status!=='active'){$('lookup-status').textContent='Card '+r.status+'. Ask the member or guardian to open their current card.';return}
 lookupMember=r.member;$('lookup-status').textContent='Active card found.';
 $('lookup-result').innerHTML='<article class="card-history-item"><h3>'+safe(r.member.name)+'</h3><p>'+safe(r.member.isChild?'Guardian-authorised family card':'Member card')+'</p>'+('recognitionPoints' in r.member?'<p>'+safe(r.member.recognitionPoints)+' recognition points</p>':'')+('confirmedMinutes' in r.member?'<p>'+safe(hours(r.member.confirmedMinutes))+' confirmed C-hours</p>':'')+'<p class="club-note">'+safe(r.notice)+'</p>'+(!r.member.canConfirm?'<p>Another helper must confirm contributions or award points for you or your child.</p>':'')+'</article>';
 await loadHelperHistory();
}
async function loadAccess(){
 access=await api('/api/cards/access');$('event-helper').hidden=!access.canOperate;$('helper-link').hidden=!access.canOperate;$('card-helper-admin').hidden=!access.canManage;
 if(access.canManage)$('helper-access-list').innerHTML=access.operators.length?access.operators.map(o=>'<article class="card-history-item"><strong>'+safe(o.username)+'</strong><p>'+(o.revokedAt?'Revoked':new Date(o.expiresAt)<=new Date()?'Expired':'Access until '+safe(stamp(o.expiresAt)))+'</p>'+(!o.revokedAt?'<button type="button" data-revoke-helper="'+safe(o.accountId)+'" data-version="'+o.version+'">Revoke helper access</button>':'')+'</article>').join(''):'<p>No extra helpers have been appointed.</p>';
}
async function loadReport(){
 if(!ACCESS_GROUPS.memberRecords.includes(session?.identity?.role))return;
 report=await api('/api/cards/report');$('card-reports').hidden=false;
 $('card-report-summary').innerHTML='<p><strong>'+safe(report.cards.active)+' active cards</strong> · '+safe(report.cards.revoked)+' revoked cards</p><p>'+safe(hours(report.contributions.confirmedMinutes))+' recorded confirmed C-hours · '+safe(report.contributions.proposed)+' contributions awaiting confirmation</p><p>'+safe(report.recognition.activePoints)+' recorded recognition points, including '+safe(report.recognition.fundraisingPoints)+' fundraising points.</p>';
}
$('card-person').addEventListener('change',()=>{selected=people.find(p=>p.id===$('card-person').value);cancelCorrection();resetId($('card-issue-form'));renderCard();void loadOwnHistory().catch(e=>message(e.message,true))});
$('card-issue-form').addEventListener('submit',e=>{e.preventDefault();void busy(e.submitter,async()=>{
 await api('/api/member/cards','POST',{action:'issue',personId:selected.id,requestId:idFor(e.target),cardPermission:e.target.elements.cardPermission.checked});e.target.reset();resetId(e.target);await loadMine();message('Your card is ready. Save the image or print a copy.');
})});
for(const action of ['replace','revoke'])$('card-'+action).addEventListener('click',e=>{void busy(e.target,async()=>{
 if(!selected?.card)return;
 if(!confirm(action==='replace'?'Replace this card? The old QR will stop working.':'Revoke this card? Saved images and printed copies will stop working.'))return;
 await api('/api/member/cards','POST',{action,personId:selected.id,cardId:selected.card.id,requestId:crypto.randomUUID(),cardPermission:true});await loadMine();message(action==='replace'?'New card issued. Save it again and discard the old card.':'Card revoked. Your member record and contribution history are kept.');
})});
$('card-preferences-form').addEventListener('submit',e=>{e.preventDefault();void busy(e.submitter,async()=>{
 const f=e.target;await api('/api/member/cards','POST',{action:'preferences',personId:selected.id,version:selected.preferences.version,recognitionEnabled:f.elements.recognitionEnabled.checked,hoursEnabled:f.elements.hoursEnabled.checked,leaderboardVisible:f.elements.leaderboardVisible.checked,displayName:f.elements.displayName.value});await loadMine();await loadBoard();message(selected.isChild?'Your choices for this child were saved.':'Your card and recognition choices were saved.');
})});
$('c-hour-form').addEventListener('submit',e=>{e.preventDefault();void busy(e.submitter,async()=>{
 const f=e.target,toUtc=value=>new Date(value+':00+10:00').toISOString();
 await api('/api/member/c-hours','POST',{action:correction?'correct':'propose',personId:selected.id,...(correction?{id:correction.id,version:correction.version}:{requestId:idFor(f)}),activity:f.elements.activity.value,beneficiary:f.elements.beneficiary.value,reflection:f.elements.reflection.value,startedAt:toUtc(f.elements.startedAt.value),endedAt:toUtc(f.elements.endedAt.value),voluntaryHumanTime:f.elements.voluntaryHumanTime.checked});cancelCorrection();await loadMine();await loadBoard();message('Contribution saved for a host or helper to confirm. It has not added confirmed C-hours yet.');
})});
$('c-hour-cancel').addEventListener('click',cancelCorrection);
$('my-c-hours').addEventListener('click',e=>{
 const b=e.target.closest('[data-hour-action]');if(!b)return;
 const article=b.closest('[data-hour-id]'),r=ownHours.find(x=>x.id===article.dataset.hourId);if(!r)return;
 if(b.dataset.hourAction==='edit'){
  correction=r;const f=$('c-hour-form');for(const k of ['activity','beneficiary','reflection'])f.elements[k].value=r[k];for(const k of ['startedAt','endedAt'])f.elements[k].value=new Date(Date.parse(r[k])+10*3600000).toISOString().slice(0,16);
  f.elements.voluntaryHumanTime.checked=false;$('c-hour-details').open=true;$('c-hour-form-title').textContent='Correct this contribution';$('c-hour-cancel').hidden=false;f.scrollIntoView({behavior:'smooth',block:'center'});return;
 }
 void busy(b,async()=>{await api('/api/member/c-hours','POST',{action:b.dataset.hourAction,personId:selected.id,id:r.id,version:r.version,reviewNote:article.querySelector('[name=reviewNote]').value});await loadMine();await loadBoard();message('Contribution updated. Only confirmed entries count towards C-hours.');});
});
$('card-lookup-form').addEventListener('submit',e=>{e.preventDefault();void busy(e.submitter,lookup)});
$('recognition-form').addEventListener('submit',e=>{e.preventDefault();void busy(e.submitter,async()=>{
 const f=e.target;await api('/api/cards/recognition','POST',{action:'award',personId:lookupMember.personId,requestId:idFor(f),points:Number(f.elements.points.value),category:f.elements.category.value,reason:f.elements.reason.value});f.reset();resetId(f);await lookup();await loadBoard();await loadReport();message('Recognition recorded against the event rules.');
})});
$('helper-c-hours').addEventListener('submit',e=>{const f=e.target.closest('[data-confirm-hour]');if(!f)return;e.preventDefault();void busy(e.submitter,async()=>{
 const r=helperHours.find(x=>x.id===f.dataset.confirmHour);await api('/api/cards/c-hours','POST',{action:'confirm',id:r.id,version:r.version,reviewNote:f.elements.reviewNote.value,confirmedInContext:f.elements.confirmedInContext.checked});await lookup();await loadBoard();await loadReport();message('Voluntary contribution confirmed. The C-hour total is updated.');
})});
$('helper-awards').addEventListener('submit',e=>{const f=e.target.closest('[data-reverse-award]');if(!f)return;e.preventDefault();void busy(e.submitter,async()=>{
 await api('/api/cards/recognition','POST',{action:'reverse',id:f.dataset.reverseAward,reason:f.elements.reason.value});await lookup();await loadBoard();await loadReport();message('Points reversed. The original award stays in the history.');
})});
$('helper-access-form').addEventListener('submit',e=>{e.preventDefault();void busy(e.submitter,async()=>{
 const f=e.target,current=access.operators.find(o=>o.username.toLowerCase()===f.elements.username.value.trim().toLowerCase());await api('/api/cards/access','POST',{action:'grant',username:f.elements.username.value,days:Number(f.elements.days.value),version:current?.version||0});f.reset();await loadAccess();message('Temporary card-helper access saved.');
})});
$('helper-access-list').addEventListener('click',e=>{const b=e.target.closest('[data-revoke-helper]');if(b)void busy(b,async()=>{await api('/api/cards/access','POST',{action:'revoke',accountId:b.dataset.revokeHelper,version:Number(b.dataset.version)});await loadAccess();message('Card-helper access revoked.');})});
$('card-own-export').addEventListener('click',e=>void busy(e.target,async()=>downloadJson(await api('/api/member/cards/export'),'sandy-our-cards-and-contributions.json')));
$('card-report-download').addEventListener('click',e=>void busy(e.target,async()=>{await loadReport();downloadJson(report,'sandy-card-contribution-report.json')}));
$('card-download').addEventListener('click',e=>void busy(e.target,async()=>{
 const svg=cardArtwork(selected),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
 try{
  const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Could not create the card image. Try printing the card.'));img.src=url});
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1200;canvas.getContext('2d').drawImage(img,0,0,1920,1200);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Could not create the card image. Try printing the card.');download(blob,'sandy-card-'+selected.card.code+'.png');message('Card image created. Keep it on your phone for events.');
 }finally{URL.revokeObjectURL(url)}
}));
$('card-print').addEventListener('click',()=>{
 document.querySelector('.card-print-only')?.remove();const area=document.createElement('div');area.className='card-print-only';area.innerHTML='<div class="print-cut">'+cardArtwork(selected)+'</div><p>Print at actual size. Card width: 85.6 mm. Keep this card for Sandy events. A Sandy helper checks its live status online. It is not proof of age, identity or event-specific permission. Replacement or revocation stops this QR.</p>';document.body.append(area);window.print();
});
for(const f of [$('card-issue-form'),$('recognition-form'),$('c-hour-form')])f.addEventListener('input',()=>resetId(f));
installExitControl('card-exit-view');
function scannedCode(){const h=location.hash.slice(1);return /^SSC-[0-9A-F-]+$/i.test(h)?h:null}
async function openScanned(){const code=scannedCode();if(code&&access?.canOperate){$('card-lookup-form').elements.code.value=code;await lookup();$('event-helper').scrollIntoView({block:'start'})}}
addEventListener('hashchange',()=>void openScanned().catch(e=>message(e.message,true)));
(async()=>{
 setTimes();
 try{
  session=await api('/api/session');
  await loadBoard();
  if(!session.authenticated){
   $('cards-sign-in').hidden=false;$('card-login').href='/club-login.html?next='+encodeURIComponent('/member-card.html'+(scannedCode()?'#'+scannedCode():''));message('Sign in to open your own card. The recognition board is open to everyone.');return;
  }
  if(session.readOnly){message('View-only example. No real card, points or C-hours can be created here.');$('card-exit-view').hidden=false;return}
  $('admin-link').hidden=session.identity.role==='member';
  if(session.identity.role==='member')await loadMine();
  await loadAccess();await loadReport();
  if(session.identity.role!=='member'&&!access.canOperate){message('Your account does not have card-helper access. Ask the Webmaster if you are helping at an event.',true);return}
  message(session.identity.role==='member'?'Your Sandy card and choices are private until you choose to share.':'Card helper desk ready. Scan a QR with your phone camera or enter its number.');
  await openScanned();
 }catch(e){message(e.message,true)}
})();
