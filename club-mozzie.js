// Local guide only: no live AI conversation or message sending.
// Keep action names literal and the cheek in Mozzie's own voice.
(()=>{
 const panel=document.getElementById('guide-panel'),button=document.getElementById('guide-button');
 if(!panel||!button)return;
 const page=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'');
 const topics=[
  {key:'welcome',title:'Start exploring',href:'/index.html',steps:[
   ['G\'day, beach crew',"I'm Mozzie. Tried to catch me? Ha! Already over here. Start with Sports, What's on or Join free, depending on what you're after."],
   ['Find what is happening',"Open What's on for posted events. The big clubrooms and cinema pictures are ideas for the future. A sandcastle sketch isn't a booking, mate."],
   ['Pick your next move',"Fancy a game, a film or a hand getting the club started? Follow the next-step links on each page. I'll zip ahead and keep the spot warm."]
  ]},
  {key:'sports',title:'Choose a sport',href:'/sports.html',steps:[
   ['Find your kind of fun',"Open Sports and pick a game. Fast rallies, a gentle roll or a team chase: plenty of ways to get sandy without trying to keep up with me."],
   ['Read the first-game guide',"Open How to play on the sport page. Start with Have a go, then the pictures. Competition rules are underneath, like the spare towel in the beach bag."],
   ['Have your say',"Open the Sports survey and pick your favourites. Your answers help set priorities. No swatting the screen, please; I'm helping!"]
  ]},
  {key:'sport',title:'Learn this game',href:page.startsWith('sport-')?'/'+page+'.html#how-its-played':'/sports.html',steps:[
   ['Start with Have a go',"Head to How to play for players, scoring and the first few rules. No need to swallow the whole rulebook with your picnic."],
   ['Follow the three pictures',"Picture your first game shows the main moves. Read the captions as well: a picture can only tell half the yarn."],
   ['Check the format and gear',"Open the rule reference for competition details, then check Bring with you. The session listing tells you what is supplied. I'll bring the wings; you bring the water."],
   ['Find a session that suits',"Check What's on for a posted session and its age group. Social pace or a stronger challenge? Ask the organiser. This isn't a race against a mozzie."]
  ]},
  {key:'sessions',title:'Come to a beach session',href:'/sessions.html',steps:[
   ['Check before heading down',"Open Next sessions for the place and time. Wind and tides get a say around here, so check again before you load the car."],
   ['Rock up and get your bearings',"Find the organiser and hear the quick game briefing. First time? Say so. Everyone starts somewhere; I started hovering."],
   ['Lend a hand if you fancy',"Open Volunteer to offer a shift or help with setup. Pick a job and time that suit. Extra hands beat me trying to carry a net."]
  ]},
  {key:'places',title:'Explore the three towns',href:'/places.html',steps:[
   ['Take an island lap',"Explore Dunwich, Amity Point and Point Lookout. We're looking at options in all three towns. I can do the lap without a bus fare."],
   ['Read the site notes',"Check what suits each spot and what still needs sorting. A promising patch of ground is a conversation starter, not a reserved deckchair."],
   ['Try the space planner',"Compare a court or field with the room around it. Leave space for paths, shade and people. I can squeeze through gaps; a pram can't."]
  ]},
  {key:'film',title:'Find the Film Club',href:'/film-club.html',steps:[
   ['Pick your part',"Watch, make, learn or join the sport crew. Start on the Film Club page. A phone is enough for your first film; my close-up is optional."],
   ['Check the dates',"The summer outline is a plan. What's on is where confirmed sessions appear. Best check before you pack the popcorn."],
   ['Join the crew',"Join free, then open Film club in your member area. Choose your part and ask before filming anyone. Some of us are shy. Clearly not me."]
  ]},
  {key:'join',title:'Join or help start the club',href:'/join.html',steps:[
   ['Choose your way in',"Join free creates your founding member account. Get involved is where you offer skills, nominate for a role or start a partner chat. Different doors, same sandy welcome."],
   ['Bringing the family?',"Adults join first, then add children under My family. Check each session's age group. One beach bag can hold several hats; everyone still needs the right fit."],
   ['Put your hand up',"Use the nomination form to offer a role or practical help. If it opens a prepared email, check the details, then press Send in your email app."]
  ]},
  {key:'backing',title:'Back the club idea',href:'/grants.html',steps:[
   ['See what needs backing',"Open Funding or the Equipment wish list. Each item needs a budget and someone to look after it. Nets don't pack themselves, despite my encouraging buzzing."],
   ['Try the screen example',"The Donate page has a what-if calculator. Moving its sliders changes an example, not the bank balance. If only it were that easy, eh?"],
   ['Offer something useful',"Use Sponsors and supporters to offer gear, skills or a funding conversation. Say what you can help with. A solid offer beats a ute full of maybe."]
  ]},
  {key:'home',title:'Your member area',href:'/member-home.html',steps:[
   ['Open your club space',"Sign in, then open My Membership at the top. Your profile, events, Film Club and family are in there. Think beach bag, with labelled pockets."],
   ['Pick a tab',"Start with My profile, Calendar & events or Film club. One job at a time. I can hover in six directions; browser tabs shouldn't have to."],
   ['Choose what you share',"Under My profile, check Who can see me before joining the member directory. You decide what members see. No need to announce your whole picnic to the beach."],
   ['Keep your plans current',"Update sports and availability when they change. An interest is a heads-up, not a booking. Check the event itself when you're ready to play."]
  ]},
  {key:'committee',title:'Committee room',href:'/club-admin.html#committee/notices',steps:[
   ['Find the right desk',"Open My Clubhouse, then Committee room. Pick the desk for the job: meetings, grants, gear and more. I'll race you there. Ha! Won again."],
   ['Make the next job clear',"Create or open a working record. Say what needs doing, who is doing it and when. 'Someone should' floats away faster than a beach umbrella."],
   ['Save and check',"Save the record, then check its details and History. Your fellow organisers need the current plan, not last week's napkin."],
   ['Check before it goes public',"Follow the desk's review and publishing steps. A saved draft isn't automatically approved or published. Check that the organiser has approved the details before they go public."]
  ]},
  {key:'social',title:'Social Media Hub',href:'/club-admin.html#social',steps:[
   ['Open the planning desk',"Choose Social Media Hub inside My Clubhouse. That's where the work happens. The public pictures are the shop window, not the till."],
   ['Choose a date and a point',"Pick Day, Week or Month, then open a date. Say what's on, where, when and what to bring. A useful post beats another lap around the lighthouse."],
   ['Save it for review',"Save the shared draft or prepare the production handoff. That doesn't automatically post it or spend money. Check the draft before anyone posts it."]
  ]},
  {key:'constitution',title:'Constitution builder',href:'/club-admin.html#constitution',steps:[
   ['Open the working draft',"Choose Constitution builder in My Clubhouse. These are the proposed club rules: who decides, who votes and how we look after the place. A map before the island ramble."],
   ['Work through the choices',"Compare the source document and agree the Sandy details: members, committee, money, film and care. One clause at a time. No sand kicked over the tricky bits."],
   ['Save for the founding meeting',"Save the draft to shared records or download it. Members still need to review and adopt it. Keep it marked as a draft until that meeting."]
  ]},
  {key:'accounts',title:'Sign in and invitations',href:'/club-login.html',steps:[
   ['Use your own account',"Use the username and password chosen when joining. Officers use the account arranged with the Webmaster. Your own key, your own beach locker."],
   ['Got an invitation?',"Open the private invitation and choose your password. Keep that link to yourself. It isn't a flyer for the ferry queue."],
   ['Need a hand getting in?',"Ask the Webmaster about an existing account or recovery link. I can find a button; I can't guess your password. Even a Straddie mozzie has limits."]
  ]},
  {key:'officers',title:'Prepare officer invitations',href:'/club-admin.html#accounts',steps:[
   ['Open Office holders & invitations',"The authorised Webmaster can reserve an officer account here. Reserving a seat isn't electing someone to it; members still have their say."],
   ['Prepare the private link',"Choose the reserved officer, then Prepare invite when available. Check the expiry shown. Keep it private, like the location of your favourite quiet fishing spot."],
   ['Send it yourself',"Copy the link or prepare the email, then send it privately. The officer chooses their password. Preparing the email does not send it."]
  ]},
  {key:'projects',title:'Connected island projects',href:'/how-it-works.html',steps:[
   ['Meet the neighbours',"Look for Ready SET Co-op, Straddie Noticeboards, the Minjerribah Screen Media Network and Strange But True. Different projects, useful connections. An island is good at those."],
   ['Follow a project link',"Open its own site to see the work and how to take part. Each project has its own decisions. Sharing a jetty doesn't mean sharing the keys."],
   ['Find who does what',"Open How the club works for the people, roles and steps behind Sandy. No need to chase me through every page. Ha! You'd be here all arvo."]
  ]}
 ];
 panel.querySelector('h2').textContent="Mozzie's quick tour";
 panel.querySelector('p').textContent="Missed me! I'm Mozzie, Straddie's quickest little tour guide. Pick a topic and I'll show you the way, one buzz at a time.";
 panel.querySelectorAll(':scope > a').forEach(link=>link.remove());
 const section=document.createElement('section');section.className='mozzie-club-guide';section.setAttribute('aria-label','Step-by-step Sandy Sports guide');
 section.innerHTML='<label class="mozzie-topic-label" for="mozzie-topic">Where are we buzzing off to?</label>'+
  '<select id="mozzie-topic" aria-label="Choose a Sandy Sports tour"></select>'+
  '<div class="mozzie-tour-card"><p id="mozzie-progress" class="mozzie-progress"></p>'+
  '<h3 id="mozzie-step-title"></h3><p id="mozzie-step-text"></p>'+
  '<div class="mozzie-tour-actions"><button type="button" id="mozzie-step-back">Previous</button>'+
  '<button type="button" id="mozzie-step-next">Next step</button></div>'+
  '<a id="mozzie-open-area" href="/index.html">Open this page</a></div>'+
  '<p class="mozzie-guide-footnote">A site guide with a bit of cheek. For session details or club decisions, ask the organiser.</p>';
 panel.append(section);
 const selector=section.querySelector('#mozzie-topic'),progress=section.querySelector('#mozzie-progress'),
  title=section.querySelector('#mozzie-step-title'),copy=section.querySelector('#mozzie-step-text'),
  back=section.querySelector('#mozzie-step-back'),next=section.querySelector('#mozzie-step-next'),go=section.querySelector('#mozzie-open-area');
 for(const topic of topics){const opt=document.createElement('option');opt.value=topic.key;opt.textContent=topic.title;selector.append(opt)}
 let active=topics[0],step=0;
 function draw(){
  progress.textContent='Step '+(step+1)+' of '+active.steps.length;
  title.textContent=active.steps[step][0];copy.textContent=active.steps[step][1];
  back.disabled=step===0;next.disabled=step===active.steps.length-1;
  next.textContent=step===active.steps.length-1?'You beauty, tour complete':'Next step';
  go.href=active.href;go.textContent='Open '+(active.key==='sport'?'the rules':active.title);
 }
 function choose(key){active=topics.find(x=>x.key===key)||topics[0];selector.value=active.key;step=0;draw()}
 selector.addEventListener('change',()=>choose(selector.value));
 back.addEventListener('click',()=>{if(step>0){step--;draw()}});
 next.addEventListener('click',()=>{if(step<active.steps.length-1){step++;draw()}});
 button.setAttribute('aria-label','Ask Mozzie for a quick Sandy Sports tour');
 const sectionTopic=tab=>({committee:'committee',social:'social',constitution:'constitution',accounts:'officers'}[tab]||'committee');
 if(page.startsWith('sport-'))choose('sport');
 else if(page==='sports')choose('sports');
 else if(['sessions','founder-fundraising','session-volunteer','calendar','programme'].includes(page))choose('sessions');
 else if(['places','facilities','space-planner','venue-hire'].includes(page))choose('places');
 else if(['film-club','member-film','news'].includes(page))choose('film');
 else if(['grants','donate','assets','sponsors','store'].includes(page))choose('backing');
 else if(['join','member-join','interest'].includes(page))choose('join');
 else if(page==='club-login')choose('accounts');
 else if(page==='constitution')choose('constitution');
 else if(page==='social-studio')choose('social');
 else if(page==='club-admin')choose(sectionTopic(location.hash.slice(1).split('/')[0]));
 else if(page.startsWith('member-'))choose('home');
 else if(page.startsWith('committee'))choose('committee');
 else if(page==='how-it-works')choose('projects');
 else choose('welcome');
 window.addEventListener('sandy:clubhouse-section-change',e=>choose(sectionTopic(e.detail?.tab)));
})();
