// Welcome email for a new founding member, sent once, straight after they join (POST /api/join).
// Plain text, in Mozzie's voice, pointing them to the four welcome steps on My Clubhouse.
// Goes out through the member email binding (SANDY_NOTIFY_EMAIL); a failed or unconfigured
// send never blocks or changes a join. Replies aren't read, so it points to Facebook instead.
import {emailEnabled,sendMemberEmail} from './notify.mjs';
import {dbFor} from './shared.mjs';
import {WHATSAPP} from './sessions.mjs';
export function welcomeText({name,username,origin='https://sandysportsclub.com',whatsapp=''}){
 return {subject:'G’day from Sandy Sports, you’re in!',text:[
  'G’day '+(name||'there')+',','',
  'Mozzie here. You’re now a founding member of Sandy Sports Club. It’s free while the club gets going.','',
  'My welcome tour in My Clubhouse walks you through it:',
  '1. Pick your picture',
  '2. Pick your sports',
  '3. Bring photo ID to a Sandy Sports Session for your blue tick','',
  'If you like, you can also say g’day in the member directory, add your kids, join the Film Club or put your hand up to help out.','',
  'Open My Clubhouse: '+origin+'/member-home.html',
  'Watch the how-to videos: https://www.youtube.com/playlist?list=PLV1H_odX2O1U',
  ...(whatsapp?['Join the members’ WhatsApp group: '+whatsapp]:[]),
  'Your username: '+username,'',
  'See you on the sand,','Mozzie and the Sandy Sports crew','',
  'Replies to this email aren’t read. Message us on Facebook instead: https://www.facebook.com/StraddieSandySports',
  'You’re getting this because you just joined at '+origin.replace(/^https?:\/\//,'')+'.',
  'Sandy Sports Club (proposed), Minjerribah'].join('\n')};
}
export async function sendWelcome(env,{to,name,username}){
 if(!to||!emailEnabled(env))return {state:'not_configured'};
 let whatsapp='';try{const r=await dbFor(env).prepare("SELECT value FROM club_settings WHERE key='whatsapp_group'").first();if(WHATSAPP.test(r?.value||''))whatsapp=r.value}catch{}
 const {subject,text}=welcomeText({name,username,origin:env.SANDY_SITE_URL||'https://sandysportsclub.com',whatsapp});
 return {state:await sendMemberEmail(env,{to,subject,text})?'sent':'failed'};
}
