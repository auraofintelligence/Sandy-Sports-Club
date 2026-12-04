export function sessionLine(s){
 if(!s||!/^\d{4}-\d{2}-\d{2}$/.test(s.date||''))return '';
 const day=new Date(s.date+'T12:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==s.date)return '';
 return 'Next pop-up: '+[day.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}),s.time,s.location].filter(Boolean).join(' · ');
}
export function nextPublicSession(data){
 const text=data?.public===true?sessionLine(data.sessions?.[0]):'';
 return text?{text,href:'/sessions.html'}:null;
}
if(typeof document!=='undefined'){
 const link=document.querySelector('[data-home-next]');
 if(link)fetch('/api/sessions',{credentials:'omit',cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
  const session=nextPublicSession(data);
  if(session){link.textContent=session.text;link.title=session.text;link.href=session.href}
  else if(data?.public===true)link.textContent='Pop-up sessions: dates will appear here when posted';
 }).catch(()=>{});
}
