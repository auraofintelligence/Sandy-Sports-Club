// Role cheat sheets: the Print button on a sheet, and the sheet links in the Clubhouse menu.
// The Worker decides who may open a sheet; this only shows the links it is told about.
(()=>{
 const print=document.querySelector('[data-print]');
 if(print)print.addEventListener('click',()=>window.print());
 document.querySelector('[data-print-guide]')?.addEventListener('click',()=>{
  document.body.classList.add('print-walkthrough');
  try{window.print()}finally{document.body.classList.remove('print-walkthrough')}
 });
 const menu=document.querySelector('nav.club-tabs');
 if(!menu)return;
 fetch('/api/cheat-sheets',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
  for(const sheet of data?.sheets||[]){
   if(menu.querySelector('a[data-cheat-sheet="'+sheet.key+'"]'))continue;
   const link=document.createElement('a');
   link.className='club-tab-link';link.href=sheet.href;link.dataset.cheatSheet=sheet.key;link.textContent=sheet.title;
   menu.append(link);
   if(sheet.key==='webmaster'){
    const guide=link.cloneNode(false);
    guide.dataset.cheatSheet='walkthrough';guide.href=sheet.href+'#walkthrough';
    guide.textContent='Database & walkthrough guide';menu.append(guide);
   }
  }
 }).catch(()=>{});
})();
