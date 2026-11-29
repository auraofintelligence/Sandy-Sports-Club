// Shows the founder fundraising link at the top of the Clubhouse, for the real Webmaster only
// (not while viewing as another role).
fetch('/api/session',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(s=>{
 const el=document.getElementById('founder-link');
 if(el&&s?.identity?.role==='webmaster'&&s.viewContext==='live')el.hidden=false;
}).catch(()=>{});
