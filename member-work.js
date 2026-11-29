// My Membership > My work: only shows for club staff. Shifts, hours, open shifts and the duty log;
// the club manager and the events and entertainment manager also get the roster tools.
import {workUI} from './work-ui.js';
const root=document.getElementById('member-work');
const tabButton=document.querySelector('[data-member-tab="work"]');
const ui=workUI({root,endpoint:'/api/member/work',onLoad(d){if(tabButton)tabButton.hidden=!d.staff;if(d.staff&&location.hash==='#work')document.querySelector('[data-member-section="work"]')?.removeAttribute('hidden')}});
if(root)fetch('/api/session',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(s=>{if(s?.authenticated&&s.identity?.role==='member'&&!s.readOnly)ui.load()}).catch(()=>{});
