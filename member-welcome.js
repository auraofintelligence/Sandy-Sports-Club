// Mozzie's welcome steps on My Clubhouse: the new-member flow after joining.
// Reads the member's own profile (sent by member-profile.js as a 'sandy-profile-changed' event),
// so it never asks the server for anything extra. Steps: picture, sports, directory (optional), blue tick.
const $=id=>document.getElementById(id);
const box=$('mozzie-tour');
const SKIP='sandy-tour-skip-directory',HIDE='sandy-tour-hidden';
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:k=>{try{localStorage.setItem(k,'1')}catch{}}};
const go=(tab,focus)=>{document.querySelector('[data-member-tab="'+tab+'"]')?.click();
 if(focus)setTimeout(()=>{const el=document.querySelector(focus);if(el){el.scrollIntoView({block:'center'});el.focus?.({preventScroll:true})}},60)};
const STEPS=[
 {key:'picture',title:'Pick your picture',say:'G’day, I’m Mozzie! First up, pick a picture so everyone knows who’s who.',
  done:p=>Boolean(p.picture),label:'Pick a picture',act:()=>go('profile','#profile-picture-picker')},
 {key:'sports',title:'Pick your sports',say:'Lookin’ good! Now pick the sports you’re keen on and hit Save profile, so we know what to bring to the beach.',
  done:p=>(p.sports||[]).length>0,label:'Pick my sports',act:()=>go('profile','#profile-sports select')},
 {key:'directory',title:'Say g’day in the members list',say:'Want to meet the crew? Tick “Show me in the member directory” on your profile and hit Save profile. Totally up to you.',optional:true,
  done:p=>p.directoryVisible||store.get(SKIP)==='1',label:'Show me in the list',act:()=>go('profile','[name="directoryVisible"]')},
 {key:'tick',title:'Get your blue tick',say:'Last one! Bring photo ID to a Sandy Sports Session and a committee member will give you your blue tick.',
  done:p=>Boolean(p.verified),label:'See what’s on',act:()=>go('calendar')}
];
function render(p){
 if(!box||!p)return;
 const done=STEPS.filter(s=>s.done(p)).length,next=STEPS.find(s=>!s.done(p)),all=!next;
 if(all&&store.get(HIDE)==='1'){box.hidden=true;return}
 box.hidden=false;
 box.innerHTML='<div class="mozzie-guide"><picture><source media="(prefers-reduced-motion: reduce)" srcset="/assets/mozzie.webp"><img src="/assets/mozzie-buzz.webp" width="130" height="193" alt="Mozzie, the club’s cartoon mosquito"></picture>'+
  '<div class="mozzie-bubble" role="status"><p>'+(all?'Choice! You’re all set. See you on the sand.':next.say)+'</p>'+
  (all?'<button type="button" class="button outline" data-tour-hide>Hide this</button>':
   '<p class="mozzie-actions"><button type="button" class="button coral" data-tour-go>'+next.label+'</button>'+(next.optional?' <button type="button" class="button outline" data-tour-skip>Skip for now</button>':'')+'</p>')+'</div></div>'+
  '<div class="mozzie-progress" aria-label="'+done+' of '+STEPS.length+' welcome steps done"><span style="width:'+Math.round(done/STEPS.length*100)+'%"></span></div>'+
  '<ol class="mozzie-steps">'+STEPS.map(s=>'<li class="'+(s.done(p)?'done':s===next?'next':'')+'"><span aria-hidden="true">'+(s.done(p)?'✓':'')+'</span>'+'<em>'+s.title+(s.optional?' <small>(optional)</small>':'')+'</em></li>').join('')+'</ol>';
 box.querySelector('[data-tour-go]')?.addEventListener('click',()=>next.act());
 box.querySelector('[data-tour-skip]')?.addEventListener('click',()=>{store.set(SKIP);render(p)});
 box.querySelector('[data-tour-hide]')?.addEventListener('click',()=>{store.set(HIDE);box.hidden=true});
}
let last=null;
document.addEventListener('sandy-profile-changed',e=>{last=e.detail;render(last)});
