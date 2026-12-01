const form=document.querySelector('#interest-form'),state=document.querySelector('#interest-state'),button=document.querySelector('#interest-submit');
let challengeToken='',challengeId=null,ready=false,useTurnstile=false;
function message(text,bad=false){state.textContent=text;state.className='club-status'+(bad?' bad':'')}
async function initialise(){
 try{
  const res=await fetch('/api/public-config',{cache:'no-store',credentials:'same-origin'});
  if(!res.ok)throw Error('Shared registration service not deployed');
  const config=await res.json();
  if(!config.publicInterestReady){
   message('Sorry, this isn’t working right now. Please try again soon.',true);
   return;
  }
  form.hidden=false;ready=true;
  if(config.turnstileSiteKey){
   if(!window.turnstile?.render){message('The quick check to prove you’re not a bot didn’t load. Please reload the page.',true);return}
   useTurnstile=true;
   challengeId=window.turnstile.render('#interest-challenge',{
    sitekey:config.turnstileSiteKey,
    callback:token=>{challengeToken=token;button.disabled=false},
    'expired-callback':()=>{challengeToken='';button.disabled=true},
    retry:'never',
    'error-callback':()=>{challengeToken='';button.disabled=true;message('The anti-spam check couldn’t load. Please refresh the page, or try again a bit later.',true);return true}
   });
  }else button.disabled=false;
  message('It’s free, and it doesn’t sign you up to anything.');
 }catch{message('This form isn’t switched on yet, so nothing you type here is sent or saved.',true)}
}
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(!ready||(useTurnstile&&!challengeToken)){message('Tick the quick check first, then send.',true);return}
 const data=new FormData(form);
 const body={firstName:data.get('firstName'),email:data.get('email'),town:data.get('town'),
  audienceRegion:data.get('audienceRegion'),interests:data.getAll('interest'),
  comments:data.get('comments'),contactConsent:form.elements.contactConsent.checked,
  source:'sandy-sports-interest-form',turnstileToken:challengeToken,website:data.get('website')||''};
 button.disabled=true;
 try{
  const response=await fetch('/api/interest',{method:'POST',credentials:'same-origin',cache:'no-store',
   headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(result.error||'Shared registration could not be completed.');
  form.reset();challengeToken='';
  if(window.turnstile&&challengeId!==null)window.turnstile.reset(challengeId);
  message('Thanks, you’re on the list.');state.insertAdjacentHTML('beforeend',' Ready to be part of it? <a href="/member-join.html">Join free</a>.');
 }catch(error){
  message('We couldn’t confirm your details were saved: '+error.message,true);
  challengeToken='';if(window.turnstile&&challengeId!==null)window.turnstile.reset(challengeId);
 }finally{button.disabled=useTurnstile}
});
initialise();
