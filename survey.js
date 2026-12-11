// Sports interest survey on sports.html. Answers go to /api/survey with a Turnstile check.
// Visitors can also name other sports they would love to play on a sand arena.
// Name, phone and email are optional; if any is given the visitor ticks a consent box first.
const form=document.querySelector('#survey-form'),fields=document.querySelector('#survey-fields'),status=document.querySelector('#survey-status'),state=document.querySelector('#survey-state');
let widget=null,sports=[];
function uuid(){return crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16))}
const submissionId=uuid();
function choices(){
 const d=new FormData(form),rows=[];
 form.querySelectorAll('tbody tr').forEach(tr=>{const g=tr.querySelector('select[name^="goal-"]');if(!g)return;const i=Number(g.name.slice(5)),goal=d.get('goal-'+i);if(!goal)return;const th=tr.querySelector('th');rows.push({sport:th.dataset.sport||th.textContent,goal,rank:Number(d.get('rank-'+i))||99,order:i})});
 rows.sort((a,b)=>a.rank-b.rank||a.order-b.order);
 return rows.map(({sport,goal})=>({sport,goal}));
}
async function open(siteKey){
 const box=document.querySelector('#survey-verify');
 await new Promise((ok,bad)=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=ok;s.onerror=bad;document.head.append(s)});
 box.hidden=false;widget=window.turnstile.render(box,{sitekey:siteKey,retry:'never','error-callback':()=>{status.textContent='The anti-spam check couldn’t load. Please refresh the page, or try again a bit later.';return true}});
 fields.disabled=false;state.hidden=true;
 document.querySelector('#survey-submit').textContent='Send my answers';
 status.textContent='Name, phone and email are optional.';
}
async function send(){
 const list=choices();
 const other=(new FormData(form).get('otherSports')||'').trim(),fitness=(new FormData(form).get('otherFitness')||'').trim();
 if(!list.length&&!other&&!fitness){status.textContent='Choose what you want for at least one sport, or tell us another sport or activity you would love.';return}
 const token=window.turnstile?.getResponse(widget)||'';
 if(!token){status.textContent='Complete the verification check, then send.';return}
 const d=new FormData(form),contact={name:(d.get('name')||'').toString().trim(),phone:(d.get('phone')||'').toString().trim(),email:(d.get('email')||'').toString().trim()},consent=d.get('contactConsent')==='on';
 if((contact.name||contact.phone||contact.email)&&!consent){status.textContent='Tick the box to say Sandy Sports can keep your details, or clear your name, phone and email.';return}
 const button=document.querySelector('#survey-submit');button.disabled=true;status.textContent='Sending...';
 try{
  const r=await fetch('/api/survey',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({submissionId,choices:list,ageGroup:d.get('ageGroup')||'',town:d.get('town')||'',frequency:d.get('frequency')||'',otherSports:other,otherFitness:fitness,name:contact.name,phone:contact.phone,email:contact.email,contactConsent:consent,website:d.get('website')||'',turnstileToken:token})});
  const body=await r.json().catch(()=>({}));
  if(r.ok){form.outerHTML='<div class="nomination-done" role="status" tabindex="-1" id="survey-done"><h3>Thanks, your answers are in.</h3><p>They help the organisers plan which sports to start with. They are not a booking or a membership.</p></div>';document.querySelector('#survey-done')?.focus();return}
  status.textContent=body.error||'Your answers could not be sent. Please try again.';
  window.turnstile?.reset(widget);
 }catch{status.textContent='Your answers could not be sent. Check your connection and try again.'}
 button.disabled=false;
}
form?.addEventListener('submit',e=>{e.preventDefault();if(fields.disabled){status.textContent='The survey is unavailable right now.';return}send()});
if(form)fetch('/api/survey',{headers:{Accept:'application/json'}}).then(r=>{
 if(!r.ok)throw new Error('Survey settings unavailable');
 return r.json();
}).then(c=>{
 if(c.open&&c.siteKey)return open(c.siteKey);
 state.textContent='The sports survey is currently closed.';
}).catch(()=>{
 state.textContent='The survey could not load. Refresh the page to try again.';
});
