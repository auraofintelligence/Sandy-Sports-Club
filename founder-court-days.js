// Founding court days page: the shared club calendar, showing only court days
// (any public event with "court day" in its title) plus holidays, moons and seasons.
import {renderCalendar} from './calendar-ui.js';
const state=document.getElementById('cd-state'),root=document.getElementById('cd-calendar');
fetch('/api/calendar',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject(Error('Calendar unavailable ('+r.status+')'))).then(data=>{
 state.remove();
 const events=(data.events||[]).filter(e=>/court day/i.test(e.title||''));
 renderCalendar(root,{events,feed:'/api/calendar.ics',subscribe:location.origin+'/api/calendar.ics',empty:'The next court days will show here as soon as they’re set.'});
}).catch(err=>{state.textContent=err.message;state.classList.add('bad')});
