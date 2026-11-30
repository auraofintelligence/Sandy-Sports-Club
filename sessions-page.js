// Sandy Sports Sessions page (for visitors): upcoming pop-up sessions by day and shift,
// or a short note when none are posted. Sessions are posted from the Session builder.
(()=>{
const live=document.getElementById('session-live'),none=document.getElementById('session-none');if(!live)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
fetch('/api/sessions',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{
 const list=d.sessions||[];if(!list.length){none.hidden=false;return}
 live.innerHTML=list.map(s=>{const t=new Date(s.date+'T00:00:00');
  return '<article class="cal-event"><div class="cal-date" aria-hidden="true"><span>'+t.toLocaleDateString('en-AU',{weekday:'short'}).toUpperCase()+'</span><strong>'+t.getDate()+'</strong><span>'+t.toLocaleDateString('en-AU',{month:'short'}).toUpperCase()+'</span></div><div class="cal-body"><h4>'+esc(s.shiftLabel+' session'+(s.name?': '+s.name:''))+'</h4>'+
   '<p class="cal-when">'+esc([t.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'}),s.time,s.location].filter(Boolean).join(' · '))+'</p>'+(s.summary?'<p class="cal-sum">'+esc(s.summary)+'</p>':'')+
   '<p class="cal-tags"><span class="cal-tag cal-public">Free · everyone welcome to play</span></p></div></article>'}).join('');
 live.hidden=false;
}).catch(()=>{none.hidden=false});
})();
