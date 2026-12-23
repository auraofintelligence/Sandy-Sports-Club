// Mozzie's welcome steps on My Clubhouse: the new-member flow after joining.
// Reads the member's own profile (sent by member-profile.js as a 'sandy-profile-changed' event) and the
// number of children on their family profile (sent by member-family.js as 'sandy-family-changed').
// Steps follow the "Intro To Straddie Sandy Sports Club" YouTube playlist: picture and sports (02),
// directory (03, optional), kids (04, optional), Film Club (06 and 07, optional), helping out (08 and 09, optional),
// and last the blue tick (05), which needs photo ID shown in person at a Sandy Sports Session.
const $=id=>document.getElementById(id);
const box=$('mozzie-tour');
const HIDE='sandy-tour-hidden',skipKey=k=>'sandy-tour-skip-'+k;
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:k=>{try{localStorage.setItem(k,'1')}catch{}}};
const skipped=k=>store.get(skipKey(k))==='1';
const PLAYLIST='PLV1H_odX2O1U';
const playlistUrl='https://www.youtube.com/playlist?list='+PLAYLIST;
const video=(id,len,label='Watch how')=>'<a class="mozzie-video" href="https://www.youtube.com/watch?v='+id+'&amp;list='+PLAYLIST+'" target="_blank" rel="noopener"><span aria-hidden="true">▶</span> '+label+' ('+len+')</a>';
const go=(tab,focus)=>{document.querySelector('[data-member-tab="'+tab+'"]')?.click();
 if(focus)setTimeout(()=>{const el=document.querySelector(focus);if(el){el.scrollIntoView({block:'center'});el.focus?.({preventScroll:true})}},60)};
let family=null;// null until member-family.js reports
const STEPS=[
 {key:'picture',title:'Pick your picture',say:'G’day, I’m Mozzie! First up, pick a picture so everyone knows who’s who.',
  done:p=>Boolean(p.picture),label:'Pick a picture',act:()=>go('profile','#profile-picture-picker'),videos:[video('8aKXDgd_kF0','1:38')]},
 {key:'sports',title:'Pick your sports',say:'Lookin’ good! Now pick the sports you’re keen on and hit Save profile, so we know what to bring to the beach.',
  done:p=>(p.sports||[]).length>0,label:'Pick my sports',act:()=>go('profile','#profile-sports select'),videos:[video('8aKXDgd_kF0','1:38')]},
 {key:'directory',title:'Say g’day in the members list',say:'Want to meet the crew? Tick “Show me in the member directory” on your profile and hit Save profile. Totally up to you.',optional:true,
  done:p=>p.directoryVisible||skipped('directory'),label:'Show me in the list',act:()=>go('profile','[name="directoryVisible"]'),videos:[video('FoUPr3nXeik','1:39','Who can see me')]},
 {key:'kids',title:'Add your kids',say:'Got kids? Add them in My family so they can come to come-and-try days and juniors. You stay their contact, and they don’t get their own login.',optional:true,
  done:()=>(family||0)>0||skipped('kids'),label:'Add my kids',skip:'No kids, skip',act:()=>go('family','#family-form [name="fullName"]'),videos:[video('ynUsdASiZ4g','0:53')]},
 {key:'film',title:'Join the Film Club',say:'Into film? Tick “I’m in the Film Club” on your profile and hit Save profile. Film nights, make days at sessions and sport highlights.',optional:true,
  done:p=>p.filmMember||skipped('film'),label:'Join the Film Club',act:()=>go('profile','[name="filmMember"]'),videos:[video('t3JUTF7hHvM','2:01','The Film Club'),video('6aw_zFPXgpg','0:41','Borrowing film gear')]},
 {key:'helping',title:'Help out at Sessions',say:'Keen to lend a hand? Pick what you can help with on your profile and hit Save profile, then tap the days you’re free or offer to run a Session yourself. 8 volunteer hours earns you a free club wristband.',optional:true,
  extra:'<a class="button outline" href="/session-volunteer.html">Tap the days I’m free</a>',
  done:p=>(p.helping||[]).length>0||skipped('helping'),label:'Pick how I can help',act:()=>go('profile','#profile-helping'),videos:[video('B892xDz-1C4','0:53','How volunteering works'),video('PQyT2Slqrf8','1:13','The wristband')]},
 {key:'tick',title:'Get your blue tick',say:'Last one! Bring photo ID to a Sandy Sports Session and a committee member will give you your blue tick.',
  done:p=>Boolean(p.verified),label:'See what’s on',act:()=>go('calendar'),videos:[video('g-Xq5jX_DJo','1:08')]}
];
// Until the tour is done it sits at the top of My Clubhouse, above the summary and the tab buttons, so it's the
// first thing a member sees on a phone. It shows on the My Clubhouse tab only, and goes back to its spot once done.
const panel=$('member-panel'),home=document.querySelector('[data-member-section="home"]');
const spot={parent:box?.parentElement,next:box?.nextSibling};
function place(top){
 if(!box||!panel)return;
 if(top&&box.parentElement!==panel)panel.insertBefore(box,panel.firstChild);
 else if(!top&&spot.parent&&box.parentElement!==spot.parent)spot.parent.insertBefore(box,spot.next);
}
function render(p){
 if(!box||!p)return;
 const done=STEPS.filter(s=>s.done(p)).length,next=STEPS.find(s=>!s.done(p)),all=!next;
 place(!all);
 if((all&&store.get(HIDE)==='1')||home?.hidden){box.hidden=true;return}
 box.hidden=false;
 box.innerHTML='<div class="mozzie-guide"><picture><source media="(prefers-reduced-motion: reduce)" srcset="/assets/mozzie.webp"><img src="/assets/mozzie-buzz.webp" width="130" height="193" alt="Mozzie, the club’s cartoon mosquito"></picture>'+
  '<div class="mozzie-bubble" role="status"><p>'+(all?'Choice! You’re all set. See you on the sand.':next.say)+'</p>'+
  (all?'<button type="button" class="button outline" data-tour-hide>Hide this</button>':
   '<p class="mozzie-actions"><button type="button" class="button coral" data-tour-go>'+next.label+'</button>'+(next.extra?' '+next.extra:'')+(next.optional?' <button type="button" class="button outline" data-tour-skip>'+(next.skip||'Skip for now')+'</button>':'')+'</p>'+
   '<p class="mozzie-videos">'+next.videos.join(' ')+'</p>')+'</div></div>'+
  '<div class="mozzie-progress" aria-label="'+done+' of '+STEPS.length+' welcome steps done"><span style="width:'+Math.round(done/STEPS.length*100)+'%"></span></div>'+
  '<ol class="mozzie-steps">'+STEPS.map(s=>'<li class="'+(s.done(p)?'done':s===next?'next':'')+'"><span aria-hidden="true">'+(s.done(p)?'✓':'')+'</span>'+'<em>'+s.title+(s.optional?' <small>(optional)</small>':'')+'</em></li>').join('')+'</ol>'+
  '<p class="mozzie-playlist"><a href="'+playlistUrl+'" target="_blank" rel="noopener"><span aria-hidden="true">▶</span> Watch all the how-to videos on YouTube</a></p>';
 box.querySelector('[data-tour-go]')?.addEventListener('click',()=>next.act());
 box.querySelector('[data-tour-skip]')?.addEventListener('click',()=>{store.set(skipKey(next.key));render(p)});
 box.querySelector('[data-tour-hide]')?.addEventListener('click',()=>{store.set(HIDE);box.hidden=true});
}
let last=null;
document.addEventListener('sandy-profile-changed',e=>{last=e.detail;render(last)});
document.addEventListener('sandy-family-changed',e=>{family=Number(e.detail?.count)||0;render(last)});
if(home)new MutationObserver(()=>render(last)).observe(home,{attributes:true,attributeFilter:['hidden']});
