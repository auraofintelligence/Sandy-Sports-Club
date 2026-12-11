import {withDeputies} from './studio/sandy-access.js';
// Officer-only (Webmaster, Secretary) view of the sports interest survey:
// tallies by sport and goal, plus a CSV export. Name, phone and email are optional and consented;
// they are listed only for the Webmaster and Secretary, and the server enforces that too.
export const mayReviewSurvey=role=>withDeputies(['webmaster','secretary']).includes(role);
export const mayReadSurveyContacts=role=>withDeputies(['webmaster','secretary']).includes(role);
const $=id=>document.getElementById(id);
export async function loadSurvey({api,esc,role}){
 const t=await api('/api/committee/survey');
 const goalKeys=Object.keys(t.goals||{});
 $('survey-admin-state').textContent=(t.open?'The public survey is on.':'The public survey is switched off.')+(t.migrationNeeded?' The survey tables have not been created yet (migration 0004 is not applied).':'')+' Responses so far: '+(t.total||0)+'.';
 $('survey-goal-head').innerHTML='<th>Sport</th><th>Chosen</th><th>First choice</th><th>Average priority</th>'+goalKeys.map(k=>'<th>'+esc(t.goals[k])+'</th>').join('');
 $('survey-rows').innerHTML=(t.bySport||[]).map(s=>'<tr><td>'+esc(s.sport)+'</td><td>'+esc(s.chosen)+'</td><td>'+esc(s.firstChoice)+'</td><td>'+esc(s.averageRank==null?'None yet':Number(s.averageRank).toFixed(1))+'</td>'+goalKeys.map(k=>'<td>'+esc(s.goals?.[k]||0)+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="7">No answers yet.</td></tr>';
 const list=(rows)=>(rows||[]).map(r=>esc(r.label??r.value??r.name)+': '+esc(r.count)).join(', ')||'None yet';
 $('survey-extra').innerHTML='<li>Age groups: '+list(t.ageGroups)+'</li><li>Towns: '+list(t.towns)+'</li><li>How often: '+list(t.frequencies)+'</li><li>Other sports people would love on the sand: '+list(t.otherSports)+'</li><li>Non-sport fitness activities people would like: '+list(t.otherFitness||[])+'</li>';
 const box=$('survey-contacts');
 if(box){
  box.hidden=!mayReadSurveyContacts(role);
  if(!box.hidden){
   const c=await api('/api/committee/survey/contacts');
   const when=v=>v?String(v).slice(0,10):'';
   $('survey-contact-rows').innerHTML=(c.contacts||[]).map(x=>'<tr><td>'+esc(when(x.receivedUtc))+'</td><td>'+esc(x.name||'')+'</td><td>'+esc(x.phone||'')+'</td><td>'+esc(x.email||'')+'</td><td>'+esc(x.sports||'')+'</td><td>'+esc(when(x.consentUtc))+'</td></tr>').join('')||'<tr><td colspan="6">No one has left contact details yet.</td></tr>';
  }
 }
}
