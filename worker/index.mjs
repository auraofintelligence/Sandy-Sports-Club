// Sandy Sports shared club backend. Deploy only after NEW D1 binding and auth
// secrets have been provisioned; this is separate from PLFC's live database.
import {ApiError,json,verifySameOrigin} from './shared.mjs';
import {identityFor,authEndpoint} from './auth.mjs';
import {peopleEndpoint,interestEndpoint} from './people.mjs';
import {recordsEndpoint} from './records.mjs';
import {socialEndpoint} from './social.mjs';
import {briefsEndpoint,auditEndpoint} from './briefs.mjs';
import {memberEndpoint} from './member.mjs';
import {suiteEndpoint} from './suite.mjs';
import {memberWorkspaceEndpoint} from './member-workspace.mjs';
import {helpEndpoint} from './help.mjs';
import {viewMode} from './view-mode.mjs';
import {safeguardsEndpoint} from './member-safeguards.mjs';
import {libraryEndpoint} from './library.mjs';
import {committeeOpsEndpoint} from './committee-ops.mjs';
import {meetingsEndpoint,memberMeetingsEndpoint} from './meetings.mjs';
import {runSheetEndpoint} from './run-sheets.mjs';
import {applicationsEndpoint} from './applications.mjs';
import {financeEndpoint} from './finance.mjs';
import {nominationsEndpoint,dailyDigest} from './nominations.mjs';
import {surveyEndpoint} from './survey.mjs';
import {designVotesEndpoint} from './design-votes.mjs';
import {joinEndpoint,joinOpen} from './join.mjs';
import {familyEndpoint} from './family.mjs';
import {profilesEndpoint} from './profiles.mjs';
import {announcementsEndpoint} from './announcements.mjs';
import {calendarEndpoint} from './calendar.mjs';
import {notifyPrefsEndpoint,processNotifications} from './notify.mjs';
import {sendOwnerTestAlert} from './join-alerts.mjs';
import {filmEndpoint} from './film.mjs';
import {publicNewsEndpoint,memberNewsEndpoint,committeeNewsEndpoint} from './news.mjs';
import {requestsEndpoint} from './requests.mjs';
import {storeEndpoint} from './store.mjs';
import {sponsorsEndpoint} from './sponsors.mjs';
import {cardsEndpoint} from './cards.mjs';
import {contributionsEndpoint} from './card-contributions.mjs';
import {publicPath,privateShell} from './public-assets.mjs';
import {committeeStaffEndpoint,memberWorkEndpoint} from './staff.mjs';
import {publicVenueEndpoint} from './venue.mjs';
import {sessionsEndpoint,sessionsPublic} from './sessions.mjs';
import {conditionsEndpoint} from './beach-conditions.mjs';
import {outreachEndpoint} from './outreach.mjs';
import {dbFor} from './shared.mjs';
import {sheetAt,canSeeSheet,sheetMenu} from './cheat-sheets.mjs';
import {mapAccess} from './map-access.mjs';

const defaults={
 'Cache-Control':'no-store, private',
 'Strict-Transport-Security':'max-age=31536000',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'Cross-Origin-Resource-Policy':'same-origin',
 'X-Frame-Options':'DENY'
};
const respond=(data,status=200)=>new Response(JSON.stringify(data),{
 status,headers:{...defaults,'Content-Type':'application/json; charset=utf-8'}
});
const publicCache=(req,res)=>req.method==='GET'&&new URL(req.url).pathname==='/api/news'&&res.ok&&/^public,/.test(res.headers.get('Cache-Control')||'');
function safePath(req){
 const url=new URL(req.url);
 if(url.pathname.length>300)throw new ApiError(414,'This endpoint path is too long.','invalid_path');
 return url.pathname;
}
async function handle(req,env){
 const path=safePath(req);
 if(path==='/api')throw new ApiError(404,'No club service exists at this address.','not_found');
 if(!path.startsWith('/api/')){
  if (/^\/sport-tennis-and-pickleball-crossover(?:\.html|\/)?$/.test(path) && ['GET','HEAD'].includes(req.method)) {
   const target=new URL(req.url);
   target.pathname='/sport-pickleball.html';
   return Response.redirect(target,301);
  }
  const asset=publicPath(path);
  if(!asset||!['GET','HEAD'].includes(req.method))throw new ApiError(404,'No public file exists at this address.','not_found');
    // The Session builder is Webmaster-only; the visitor Sessions page opens once the builder's switch (or SANDY_SESSIONS_PUBLIC) makes it public.
  if((asset==='/session-builder.html'||(asset==='/sessions.html'&&!await sessionsPublic(env,dbFor(env))))&&(await identityFor(req,env))?.role!=='webmaster')throw new ApiError(404,'No public file exists at this address.','not_found');
  // Role cheat sheets are private to the offices listed in cheat-sheets.mjs (the Webmaster sees all).
  const sheet=sheetAt(asset);
  if(sheet&&(/(?:^|;\s*)__Host-sandy_view=/.test(req.headers.get('cookie')||'')||!canSeeSheet((await identityFor(req,env))?.role,sheet)))throw new ApiError(404,'No public file exists at this address.','not_found');
  if(!env.ASSETS?.fetch)return new Response('Static assets not configured.',{status:503,headers:defaults});
  // html_handling is "none" so /page.html is served without a redirect; clean paths like /page
  // and / reach the Worker, which serves the matching .html file.
  const url=new URL(req.url),target=asset===url.pathname?req:new Request(new URL(asset+url.search,url),req);
  const response=await env.ASSETS.fetch(target);
  if(!sheet&&!privateShell(asset))return response;
  const headers=new Headers(response.headers);
  for(const [name,value] of Object.entries(defaults))headers.set(name,value);
  // These shells are deliberately embedded by the same-origin clubhouse.
  headers.set('X-Frame-Options','SAMEORIGIN');headers.set('Content-Security-Policy',"frame-ancestors 'self'");
  return new Response(response.body,{status:response.status,headers});
 }
 if(!['GET','POST','PATCH','HEAD'].includes(req.method))throw new ApiError(405,'That method is not supported.','method_not_allowed');
 // The public nomination form and sports survey record cross-origin posts in the spam quarantine themselves.
 if(!['GET','HEAD'].includes(req.method)&&path!=='/api/nominate'&&path!=='/api/survey')verifySameOrigin(req);
 return viewMode(req,env,path,route);
}
async function route(req,env,path,effectiveIdentity){
 if(path==='/api/public-config'&&req.method==='GET')
  return respond({clubEstablished:env.SANDY_CLUB_APPROVALS==='enabled',
   publicInterestReady:Boolean(env.DB?.prepare),joinReady:joinOpen(env),foundingMembers:env.SANDY_FOUNDING_MEMBERS==='enabled',
   publicNominationsReady:Boolean(env.DB?.prepare&&env.SANDY_NOMINATIONS_ENABLED==='enabled'&&env.SANDY_TURNSTILE_SECRET&&env.SANDY_TURNSTILE_SITE_KEY),
   publicSurveyReady:Boolean(env.DB?.prepare&&env.SANDY_SURVEY_ENABLED==='enabled'&&env.SANDY_TURNSTILE_SECRET&&env.SANDY_TURNSTILE_SITE_KEY),
   publicApplicationsReady:Boolean(env.DB?.prepare&&env.SANDY_APPLICATIONS_ENABLED==='enabled'&&env.SANDY_TURNSTILE_SECRET&&env.SANDY_TURNSTILE_SITE_KEY),
   turnstileSiteKey:env.SANDY_TURNSTILE_SITE_KEY||null,invitationSendingEnabled:false});
 if(path==='/api/health'&&req.method==='GET')
  return respond({service:'sandy-club',storageConfigured:Boolean(env.DB?.prepare),
   authConfigured:Boolean(env.SANDY_AUTH_PEPPER?.length>=32),operationalApprovals:env.SANDY_CLUB_APPROVALS==='enabled',
   livePublishing:false,smsEnabled:false,paymentsEnabled:false});
 if(path==='/api/news')return publicNewsEndpoint(req,env);
 if(path==='/api/venue')return publicVenueEndpoint(req,env);
 const identity=effectiveIdentity===undefined?await identityFor(req,env):effectiveIdentity;
 if(path==='/api/site-map'&&req.method==='GET')return respond(await mapAccess(env,identity));
 if(['/api/member/cards','/api/member/cards/export','/api/cards/access','/api/cards/lookup','/api/cards/leaderboard','/api/cards/report'].includes(path))return cardsEndpoint(req,env,path,identity);
 if(['/api/member/c-hours','/api/cards/c-hours','/api/member/recognition','/api/cards/recognition'].includes(path))return contributionsEndpoint(req,env,path,identity);
 if(path==='/api/session'||path.startsWith('/api/auth/')||path==='/api/accounts'||
  path.startsWith('/api/accounts/')||path==='/api/demo')
  return authEndpoint(req,env,path,identity);
 if(['/api/design-votes','/api/committee/design-votes','/api/committee/design-votes.csv'].includes(path))return designVotesEndpoint(req,env,path,identity);
 if(path==='/api/join')return joinEndpoint(req,env,path,identity);
 if(path==='/api/sponsors'||path.startsWith('/api/sponsors/')||path==='/api/sponsor-portal'||path==='/api/committee/sponsors')return sponsorsEndpoint(req,env,path,identity);
 if(path==='/api/store'||path.startsWith('/api/store/')||path.startsWith('/api/committee/store/'))return storeEndpoint(req,env,path,identity);
 if(path==='/api/requests'||path==='/api/committee/requests')return requestsEndpoint(req,env,path,identity);
 if(path==='/api/member/announcements'||path==='/api/committee/announcements')return announcementsEndpoint(req,env,path,identity);
 if(path==='/api/conditions')return conditionsEndpoint(req,env);
 if(path==='/api/cheat-sheets'&&req.method==='GET'){
  if(!identity)throw new ApiError(401,'Sign in to see your cheat sheets.','login_required');
  return respond({sheets:env.SANDY_SYNTHETIC_VIEW?[]:sheetMenu(identity.role)});
 }
 if(path==='/api/committee/outreach')return outreachEndpoint(req,env,identity);
 if(path==='/api/sessions'||path==='/api/member/sessions'||path==='/api/committee/sessions')return sessionsEndpoint(req,env,path,identity);
 if(path==='/api/member/notifications')return notifyPrefsEndpoint(req,env,identity);
 if(path==='/api/member/film')return filmEndpoint(req,env,identity);
 if(path==='/api/member/meetings')return memberMeetingsEndpoint(req,env,identity);
 if(path==='/api/member/news')return memberNewsEndpoint(req,env,identity);
 if(path==='/api/committee/news')return committeeNewsEndpoint(req,env,identity);
 if(path==='/api/committee/staff'||path==='/api/committee/staff/payroll.csv')return committeeStaffEndpoint(req,env,path,identity);
 if(path==='/api/member/work'||path==='/api/member/work/payroll.csv')return memberWorkEndpoint(req,env,path,identity);
 if(['/api/calendar','/api/calendar.ics','/api/member/calendar','/api/member/club-calendar.ics'].includes(path))return calendarEndpoint(req,env,path,identity);
 if(path==='/api/member/family'||path==='/api/committee/families')return familyEndpoint(req,env,path,identity);
 if(['/api/member/profile','/api/member/details','/api/member/picture','/api/member/directory','/api/member/connections','/api/committee/member-profiles','/api/committee/verify-id'].includes(path)||path.startsWith('/api/member/photo/'))return profilesEndpoint(req,env,path,identity);
 if(path==='/api/library'||path.startsWith('/api/library/'))return libraryEndpoint(req,env,path,identity);
 if(path==='/api/member/safeguards'||path==='/api/committee/safeguards')return safeguardsEndpoint(req,env,path,identity);
 if(['/api/member/preview','/api/member/workspace','/api/member/preferences','/api/member/interest','/api/member/data-export','/api/member/rsvp','/api/member/calendar.ics'].includes(path))
  return memberWorkspaceEndpoint(req,env,path,identity);
 if(path==='/api/member/me'||path==='/api/member/events')
  return memberEndpoint(req,env,path,identity);
 if(path==='/api/interest'||path.startsWith('/api/interest/'))
  return interestEndpoint(req,env,path,identity);
 if(path==='/api/committee/notices'||path==='/api/committee/todos')return committeeOpsEndpoint(req,env,path,identity);
 if(path==='/api/committee/meetings'||path.startsWith('/api/committee/meetings/')||path.startsWith('/api/committee/minutes/')||path.startsWith('/api/committee/agm/')||path==='/api/committee/reminders')
  return meetingsEndpoint(req,env,path,identity);
 if(path==='/api/nominate'||path==='/api/committee/nominations'||path==='/api/committee/spam'||path.startsWith('/api/committee/spam/'))return nominationsEndpoint(req,env,path,identity);
 if(path==='/api/survey'||path==='/api/committee/survey'||path==='/api/committee/survey.csv'||path==='/api/committee/survey/contacts')return surveyEndpoint(req,env,path,identity);
 if(path==='/api/apply'||path==='/api/committee/applications'||path.startsWith('/api/committee/applications/'))return applicationsEndpoint(req,env,path,identity);
 if(path.startsWith('/api/committee/finance/')||path.startsWith('/api/committee/equipment/'))return financeEndpoint(req,env,path,identity);
 if(path.startsWith('/api/committee/events/'))return runSheetEndpoint(req,env,path,identity);
 if(path.startsWith('/api/suite/'))return suiteEndpoint(req,env,path,identity);
 if(path==='/api/webmaster/requests'||path.startsWith('/api/webmaster/requests/'))
  return helpEndpoint(req,env,path,identity);
 if(path==='/api/people'||path.startsWith('/api/people/'))
  return peopleEndpoint(req,env,path,identity);
 if(path==='/api/records'||path.startsWith('/api/records/')||path==='/api/committee/events'||path==='/api/meetings')
  return recordsEndpoint(req,env,path,identity);
 if(path==='/api/committee/social-campaign-settings'||path==='/api/committee/social-post-edits'||path==='/api/committee/social-metrics')
  return socialEndpoint(req,env,path,identity);
 if(path==='/api/studio/briefs'||path.startsWith('/api/studio/briefs/'))
  return briefsEndpoint(req,env,path,identity);
 if(path==='/api/audit')return auditEndpoint(req,env,identity);
 throw new ApiError(404,'No club service exists at this address.','not_found');
}
export default {
 // It lists online founding member joins, and nominations and caught spam when that form is on,
 // but only when a mail provider is configured.
 // Every 15 minutes ("*/15 * * * *"): batch member notification emails by each member's chosen frequency.
 async scheduled(event,env,ctx){
  const ms=event?.scheduledTime||Date.now();
  const quiet=p=>p.catch(()=>({state:'failed'}));
  const run=event?.cron==='*/15 * * * *'?quiet(processNotifications(env,ms)).then(r=>env.SANDY_OWNER_ALERT_TEST==='send'?quiet(sendOwnerTestAlert(env)).then(t=>[r,t]):r)
   :quiet(dailyDigest(env,ms));
  if(ctx?.waitUntil)ctx.waitUntil(run);else await run;
 },
 async fetch(req,env,ctx){
  // Sign-in cookies are Secure (__Host-), so a page served over plain http can never stay signed in.
  const here=new URL(req.url);
  if(here.protocol==='http:'&&!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(here.hostname)){here.protocol='https:';return Response.redirect(here.toString(),req.method==='GET'||req.method==='HEAD'?301:308)}
  try{
   const response=await handle(req,env);
   if(!new URL(req.url).pathname.startsWith('/api/'))return response;
   const headers=new Headers(response.headers);
   // The public news feed (and the header's live check) may be cached for a minute; everything else is no-store.
   const keep=publicCache(req,response)?response.headers.get('Cache-Control'):null;
   for(const [name,value] of Object.entries(defaults))headers.set(name,value);
   if(keep)headers.set('Cache-Control',keep);
   return new Response(response.body,{status:response.status,headers});
  }catch(error){
   if(!(error instanceof ApiError))console.error('Sandy API failure: unexpected server error');
   const status=error instanceof ApiError?error.status:500;
   return respond({error:error instanceof ApiError?error.message:'The shared club service could not complete this request.',
    code:error instanceof ApiError?error.code:'server_error'},status);
  }
 }
};
