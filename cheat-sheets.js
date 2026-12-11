// Role cheat sheets: the Print button on a sheet, and the sheet links in the Clubhouse menu.
// The Worker decides who may open a sheet; this only shows the links it is told about.
(()=>{
 const print=document.querySelector('[data-print]');
 if(print)print.addEventListener('click',()=>window.print());
 const menu=document.querySelector('nav.club-tabs');
 if(!menu)return;
 fetch('/api/cheat-sheets',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
  for(const sheet of data?.sheets||[]){
   if(menu.querySelector('a[data-cheat-sheet="'+sheet.key+'"]'))continue;
   const link=document.createElement('a');
   link.className='club-tab-link';link.href=sheet.href;link.dataset.cheatSheet=sheet.key;link.textContent=sheet.title;
   menu.append(link);
  }
 }).catch(()=>{});
})();
