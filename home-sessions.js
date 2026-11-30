// Home page insert: the next Sandy Sports Sessions (morning, midday or afternoon pop-ups),
// or "Pop-up sessions will be shown here" when none are posted.
(()=>{
const box=document.getElementById('home-sessions');if(!box)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
fetch('/api/sessions',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{
 if(d?.public){const a=document.getElementById('home-sessions-more');if(a)a.hidden=false}
 const list=(d?.sessions||[]).slice(0,4);if(!list.length)return;
 if(!document.querySelector('link[href="/calendar.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='/calendar.css';document.head.append(l)}
 box.innerHTML=list.map(s=>{const d=new Date(s.date+'T00:00:00');
  return '<article class="cal-event"><div class="cal-date" aria-hidden="true"><span>'+d.toLocaleDateString('en-AU',{weekday:'short'}).toUpperCase()+'</span><strong>'+d.getDate()+'</strong><span>'+d.toLocaleDateString('en-AU',{month:'short'}).toUpperCase()+'</span></div><div class="cal-body"><h4>'+esc(s.shiftLabel+' session'+(s.name?': '+s.name:''))+'</h4>'+
  '<p class="cal-when">'+esc([d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'}),s.time,s.location].filter(Boolean).join(' · '))+'</p>'+(s.summary?'<p class="cal-sum">'+esc(s.summary)+'</p>':'')+'</div></article>'}).join('');
}).catch(()=>{});
})();
