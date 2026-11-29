// Hire the club: the spaces (from the events manager's Spaces list) and the enquiry form,
// which only sends once the clubhouse is ready (SANDY_VENUE_ENQUIRIES=enabled).
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wk=n=>'<svg class="wk-icon wk-icon-lg" aria-hidden="true" focusable="false"><use href="/assets/work-icons.svg#wk-'+n+'"></use></svg>';
const form=document.getElementById('vh-form'),fields=document.getElementById('vh-fields'),status=document.getElementById('vh-status'),state=document.getElementById('vh-state');
const fill=(name,list)=>{const s=form?.elements[name];if(s)s.innerHTML=Object.entries(list).map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('')};
fetch('/api/venue',{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():null).then(d=>{
 if(!d)return;
 const kinds={...d.options.bookingKinds};delete kinds.club;
 fill('kind',kinds);fill('catering',d.options.catering);fill('bar',d.options.bar);fill('entertainment',d.options.entertainment);
 if(d.spaces.length){
  document.getElementById('vh-spaces').innerHTML='<div class="wk-tiles">'+d.spaces.map(s=>'<div class="wk-tile">'+wk(s.kind==='room'?'room':s.kind==='function'?'events':s.kind==='kitchen'?'kitchen':'grounds')+'<strong>'+esc(s.name)+'</strong><span>'+esc([s.kindLabel,s.seated?s.seated+' seated':'',s.standing?s.standing+' standing':''].filter(Boolean).join(' · '))+'</span>'+(s.features?'<span>'+esc(s.features)+'</span>':'')+(Number(s.hourly)||Number(s.day)?'<span><strong>'+esc([Number(s.hourly)?'From $'+s.hourly.replace(/\.00$/,'')+' an hour':'',Number(s.day)?'$'+s.day.replace(/\.00$/,'')+' a day':''].filter(Boolean).join(', '))+'</strong></span>':'')+'</div>').join('')+'</div>';
  const pick=document.getElementById('vh-space-pick');pick.hidden=false;
  pick.insertAdjacentHTML('beforeend',d.spaces.map(s=>'<label class="ops-check"><input type="checkbox" name="spaceIds" value="'+esc(s.id)+'"> '+esc(s.name)+'</label>').join(''));
 }
 const t=new Date(Date.now()+36e6+864e5).toISOString().slice(0,10);form.elements.day.min=t;
 if(d.open){fields.disabled=false;state.hidden=true}
}).catch(()=>{});
form?.addEventListener('submit',async e=>{
 e.preventDefault();if(fields.disabled)return;
 const f=form.elements,btn=document.getElementById('vh-submit');btn.disabled=true;status.textContent='Sending…';
 const body={kind:f.kind.value,title:f.title.value,day:f.day.value,starts:f.starts.value,ends:f.ends.value,guests:f.guests.value,catering:f.catering.value,bar:f.bar.value,entertainment:f.entertainment.value,notes:f.notes.value,kids:f.kids.checked,
  contactName:f.contactName.value,contactEmail:f.contactEmail.value,contactPhone:f.contactPhone.value,organisation:f.organisation.value,website:f.website.value,privacy:f.privacy.checked,spaceIds:[...form.querySelectorAll('[name=spaceIds]:checked')].map(i=>i.value)};
 try{
  const r=await fetch('/api/venue',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(r.ok){form.outerHTML='<div class="nomination-done" role="status" tabindex="-1" id="vh-done"><h3>Thanks, we’ve got it.</h3><p>'+esc(d.notice||'Our events manager will be in touch.')+'</p></div>';document.getElementById('vh-done')?.focus();return}
  status.textContent=d.error||'That didn’t send. Please try again.';
 }catch{status.textContent='That didn’t send. Check your connection and try again.'}
 btn.disabled=false;
});
