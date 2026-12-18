// Navigation hints only. Each destination continues to enforce its own authorisation.
import {ACCESS_GROUPS as G, membersOpen} from './shared.mjs';
import {sheetMenu} from './cheat-sheets.mjs';
import {sessionsPublic} from './sessions.mjs';
import {SUITE_BY_KEY} from '../studio/sandy-suite-spec.js';
import {DESKS} from '../committee-desks.js';

export async function mapAccess(env,identity){
 const role=identity?.role;
 const synthetic=env.SANDY_SYNTHETIC_VIEW===true;
 const officer=G.officers.includes(role);
 const webmaster=role==='webmaster';
 const records=G.memberRecords.includes(role);
 const pages=[];
 if(role==='member'||(synthetic&&webmaster))pages.push('member-home');
 if(officer)pages.push('club-admin');
 if(!synthetic){
  if(!identity)pages.push('club-login');
  if(webmaster||await sessionsPublic(env,env.DB))pages.push('sessions');
  if(membersOpen(env)&&(role==='member'||records))pages.push('member-card');
  if(officer)pages.push('verify-members','committee-requests','committee-sponsors','social-studio');
  if(records)pages.push('webmaster-members','store-admin');
  if(webmaster)pages.push('session-builder','design-vote-results');
 }
 const desks=officer?DESKS.filter(d=>{
  const spec=SUITE_BY_KEY[d.key];
  if(spec&&!spec.roles.includes(role))return false;
  if(d.webmaster&&(!webmaster||synthetic))return false;
  if(d.restricted&&!G.safeguarding.includes(role))return false;
  if(d.access&&!G[d.access]?.includes(role))return false;
  return true;
 }).map(d=>({label:d.label,href:'/club-admin.html#'+(d.tab||'committee/'+d.key)})):[];
 return {
  mode:synthetic?'walkthrough':identity?'club':'visitor',
  role:officer||role==='member'?role:null, pages,desks,
  sheets:!synthetic&&officer?sheetMenu(role):[],
  manageStock:!synthetic&&G.money.includes(role)
 };
}
