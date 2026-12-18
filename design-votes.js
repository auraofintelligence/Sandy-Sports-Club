import {DESIGN_SETS,GEAR_IDEAS,BULK_BUDGETS} from './design-vote-sets.js';
async function saveSurvey(body){
 const res=await fetch('/api/design-votes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await res.json();
 if(!res.ok)throw Error(data.error||'Could not save. Please try again.');
 return data;
}
const host=document.querySelector('#design-votes');
if(host){
 host.innerHTML=`<summary>Logo survey · Which designs would you wear?</summary><div class="dv-body"><p>Explore 42 logo ideas across seven sets. Pick your favourites to help us group print runs and lower costs. To include these picks with your gear, tick the optional logo box in the <a class="dv-return" href="#gear-survey">gear survey</a>. You can send either survey on its own.</p><form><label class="dv-set">Design set <select name="set"></select></label><button class="dv-preview" type="button" aria-label="Enlarge this design sheet"><img width="1536" height="1024" alt="" loading="lazy"><span>Tap to enlarge</span></button><fieldset><legend>Tick as many as you like.</legend><div class="dv-choices"></div><label class="dv-none"><input type="checkbox" name="none"> None of these</label></fieldset><label class="dv-trap" aria-hidden="true">Leave blank<input name="website" tabindex="-1" autocomplete="off"></label><div class="dv-actions"><button type="submit" class="button coral">Send votes</button><button type="button" class="dv-next">See another set</button></div><p class="dv-status" role="status" aria-live="polite"></p><p class="dv-privacy">No login needed. If you’re signed in, your votes are linked to your account. Organisers can see them.</p></form></div>`;
 const form=host.querySelector('form'),select=form.elements.set,preview=form.querySelector('img'),checks=form.querySelector('.dv-choices'),status=form.querySelector('.dv-status'),submit=form.querySelector('[type=submit]');
 const offline=host.hasAttribute('data-offline');
 const drafts=new Map();let visitorId,linked=false,readOnly=false;
 if(offline){
  submit.textContent='Save preview choices';
  form.querySelector('.dv-privacy').textContent='Offline preview. Your choices stay in this tab and won’t be sent to the club.';
  try{
   for(const set of DESIGN_SETS){
    const saved=sessionStorage.getItem('logo-preview-'+set.id);
    if(saved)drafts.set(set.id,JSON.parse(saved));
   }
  }catch{}
 }
 if(!offline)try{visitorId=localStorage.getItem('sandy-design-voter');if(!/^[0-9a-f-]{36}$/i.test(visitorId||'')){visitorId=crypto.randomUUID();localStorage.setItem('sandy-design-voter',visitorId)}}catch{visitorId=crypto.randomUUID()}
 const byId=id=>document.getElementById(id);
 const gear=byId('gear-form'),bulk=byId('bulk-form'),attach=gear.elements.attach;
 const options=byId('gear-options');
 options.innerHTML=Object.entries(GEAR_IDEAS).map(([sku,name])=>
  `<div class="gear-option"><label><input type="checkbox" value="${sku}">${name}</label>
   <label hidden>Qty <input type="number" aria-label="Quantity for ${name}" value="1" min="1" max="10" step="1" disabled required></label></div>`).join('');
 for(const [key,name] of Object.entries(BULK_BUDGETS))bulk.elements.budget.add(new Option(name,key));
 const items=[...options.querySelectorAll('.gear-option')].map(row=>({
  check:row.querySelector('[type=checkbox]'),qty:row.querySelector('[type=number]')
 }));
 const picked=()=>items.filter(x=>x.check.checked).map(x=>({sku:x.check.value,qty:x.qty.valueAsNumber}));
 const logos=()=>[...drafts.values()].flatMap(d=>d.choices).sort((a,b)=>a-b);
 function refreshGear(){
  for(const {check,qty} of items){
   qty.disabled=!check.checked;
   qty.parentElement.hidden=!check.checked;
  }
  const selected=picked(),numbers=logos();
  byId('gear-count').textContent=selected.length?selected.length+' selected · '+selected.reduce((sum,x)=>sum+(x.qty||0),0)+' in total':'';
  byId('gear-picks').textContent=numbers.length
   ? (attach.checked?'Including designs ':'Available designs ')+numbers.join(', ')+'.'
   : 'You can send your gear choices without a logo.';
  byId('gear-status').textContent='';
 }
 function restore(key){
  try{return JSON.parse(sessionStorage.getItem(key)||'null')}catch{return null}
 }
 if(offline){
  const saved=restore('gear-preview');
  for(const {check,qty} of items){
   const previous=saved?.items?.find(x=>x.sku===check.value);
   if(previous){check.checked=true;qty.value=previous.qty}
  }
  attach.checked=Boolean(saved?.logos?.length);
  if(attach.checked)for(const set of DESIGN_SETS){
   const choices=saved.logos.filter(n=>n>=set.first&&n<set.first+6);
   if(choices.length&&!drafts.has(set.id))drafts.set(set.id,{choices,none:false});
  }
  bulk.elements.budget.value=restore('bulk-preview')?.budget||'';
 }
 gear.addEventListener('input',refreshGear);
 bulk.addEventListener('change',()=>byId('bulk-status').textContent='');
 byId('gear-grid').addEventListener('click',e=>{
  const link=e.target.closest('[data-survey-item]');
  if(!link)return;
  const item=items.find(x=>x.check.value===link.dataset.surveyItem);
  if(!item)return;
  e.preventDefault();
  item.check.checked=true;
  refreshGear();
  byId('gear-survey').open=true;
  item.qty.focus({preventScroll:true});
  item.check.closest('.gear-option').scrollIntoView({block:'center'});
 });
 function showSurvey(){
  if(['#design-votes','#gear-survey'].includes(location.hash))byId(location.hash.slice(1)).open=true;
 }
 window.addEventListener('hashchange',showSurvey);
 for(const link of document.querySelectorAll('.gear-logo-link a,.dv-return'))link.onclick=()=>byId(link.hash.slice(1)).open=true;
 for(const [kind,formNode] of [['gear',gear],['bulk',bulk]]){
  const privacy=byId(kind+'-privacy'),message=byId(kind+'-status'),button=formNode.querySelector('[type=submit]');
  if(offline){
   privacy.textContent=(kind==='bulk'?'Budget ranges help us decide which wholesale quotes to seek. ':'')+'Offline preview. Answers stay in this tab and won’t be sent to the club.';
   button.textContent='Save preview '+(kind==='gear'?'choices':'range');
  }else privacy.textContent+=' We use a code based on your account or guest browser to count each response once.';
  formNode.addEventListener('submit',async e=>{
   e.preventDefault();
   if(readOnly||button.disabled)return;
   const response=kind==='gear'?{items:picked(),logos:attach.checked?logos():[]}:{budget:bulk.elements.budget.value};
   if(kind==='gear'&&!response.items.length){message.textContent='Choose at least one item.';return}
   if(kind==='gear'&&attach.checked&&!response.logos.length){message.textContent='Select a design below or untick the logo option to send gear choices only.';return}
   if(offline){
    try{sessionStorage.setItem(kind+'-preview',JSON.stringify(response));message.textContent='Preview saved in this tab.'}
    catch{message.textContent='Storage unavailable. Your choices will last until you reload.'}
    return;
   }
   button.disabled=true;
   message.textContent='Saving…';
   try{
    const data=await saveSurvey({kind,visitorId,website:formNode.elements.website.value,...response});
    message.textContent=data.notice;
   }catch(error){message.textContent=error.message}
   finally{button.disabled=readOnly}
  });
 }
 refreshGear();
 showSurvey();
 for(const set of DESIGN_SETS){const o=new Option(set.label,set.id);select.add(o)}
 const initial=new URLSearchParams(location.search).get('designSet');if(DESIGN_SETS.some(s=>s.id===initial))select.value=initial;
 function remember(){drafts.set(select.value,{choices:[...checks.querySelectorAll(':checked')].map(x=>Number(x.value)),none:form.elements.none.checked});refreshGear()}
 function render(){const set=DESIGN_SETS.find(s=>s.id===select.value),draft=drafts.get(set.id)||{choices:[],none:false};preview.src=set.image;preview.alt=`${set.label}: six designs numbered ${set.first} to ${set.first+5}`;checks.replaceChildren();for(let n=set.first;n<set.first+6;n++){const label=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.name='choice';c.value=n;c.checked=draft.choices.includes(n);label.append(c,document.createTextNode(String(n)));checks.append(label)}form.elements.none.checked=draft.none;status.textContent='';submit.disabled=readOnly;select.dataset.previous=select.value;}
 select.addEventListener('change',()=>{const old=select.dataset.previous;drafts.set(old,{choices:[...checks.querySelectorAll(':checked')].map(x=>Number(x.value)),none:form.elements.none.checked});render()});
 checks.addEventListener('change',()=>{if(checks.querySelector(':checked'))form.elements.none.checked=false;remember();status.textContent=''});
 form.elements.none.addEventListener('change',()=>{if(form.elements.none.checked)for(const c of checks.querySelectorAll('input'))c.checked=false;remember();status.textContent=''});
 form.querySelector('.dv-next').addEventListener('click',()=>{remember();select.selectedIndex=(select.selectedIndex+1)%select.options.length;render()});
 const dialog=document.createElement('dialog');dialog.className='dv-dialog';dialog.innerHTML='<button type="button" aria-label="Close enlarged designs" autofocus>Close</button><div><img alt=""></div>';document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 form.querySelector('.dv-preview').onclick=()=>{const img=dialog.querySelector('img');img.src=preview.src;img.alt=preview.alt;dialog.showModal()};
 form.addEventListener('submit',async e=>{e.preventDefault();if(readOnly)return;remember();const set=DESIGN_SETS.find(s=>s.id===select.value),draft=drafts.get(set.id);if(!draft.choices.length&&!draft.none){status.textContent='Tick a favourite, or choose None of these.';return}
  if(offline){
   try{sessionStorage.setItem('logo-preview-'+set.id,JSON.stringify(draft));status.textContent='Preview choices saved in this tab.'}
   catch{status.textContent='Choices kept until you close or reload this page.'}
   return;
  }
  submit.disabled=true;select.disabled=true;form.querySelector('.dv-next').disabled=true;status.textContent='Saving…';
  try{
   const data=await saveSurvey({setId:set.id,version:set.version,visitorId,...draft,website:form.elements.website.value});
   status.textContent=data.notice+(data.accountLinked?' Linked to your account.':'');
  }catch(error){status.textContent=error.message}
  finally{submit.disabled=readOnly;select.disabled=false;form.querySelector('.dv-next').disabled=false}
 });
 render();
 if(!offline)fetch('/api/design-votes').then(r=>r.ok?r.json():Promise.reject()).then(data=>{linked=data.accountLinked;form.querySelector('.dv-privacy').textContent=linked?'You’re signed in. Your votes are linked to your account and visible to organisers.':'No login or personal details needed. Anonymous votes use a browser ID so you can change your choices.';if(data.readOnly){readOnly=true;submit.disabled=true;for(const f of [bulk,gear])f.querySelector('[type=submit]').disabled=true;status.textContent='This preview is view only.'}}).catch(()=>{});
}
