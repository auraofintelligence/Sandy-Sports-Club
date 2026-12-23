// My family: guardian-managed child profiles inside My Membership.
import {picturePicker,pictureSrc} from './picture.js';
import {choiceGroup,summary} from './choices.js';
const $=id=>document.getElementById(id),safe=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const sports=['Mixed beach volleyball','Beach tennis','Pickleball','AirBadminton','Roundnet','Flag football','Touch football','Beach soccer','Beach rugby','Beach handball','Beach cricket','Beach bocce','Sand-trap golf','Beach flags and sprints','Tug of war','Sumo and beach wrestling','Film club','Multi-sport'];
const bands={'under16':'Under 16','16-17':'16 to 17'};
const form=$('family-form'),list=$('family-list'),status=$('family-status');
let children=[],childPicture=null;
function childPicker(){
 const g=form.querySelector('input[name=gender]:checked')?.value||'',dob=form.elements.dob.value;childPicture=null;
 picturePicker($('family-picture'),{who:{dob,gender:g},name:'child-avatar',onChange:c=>{childPicture=c}});
}
form.addEventListener('change',e=>{if(e.target.name==='gender'||e.target.name==='dob')childPicker()});
async function api(method='GET',data){
 const response=await fetch('/api/member/family',{method,credentials:'same-origin',cache:'no-store',...(data?{headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
 const payload=await response.json().catch(()=>({}));
 if(!response.ok)throw Object.assign(Error(payload.error||'Family service error ('+response.status+').'),{status:response.status});
 return payload;
}
function render(){
 // Tell Mozzie's welcome tour how many children are on this family profile.
 document.dispatchEvent(new CustomEvent('sandy-family-changed',{detail:{count:children.length}}));
 list.innerHTML=children.length?children.map(c=>'<article class="member-item with-pic" data-child="'+safe(c.id)+'"><img class="member-pic" alt="" src="'+safe(pictureSrc(c.picture,c.photoUrl&&c.photoUrl+'?v='+c.version))+'"><strong>'+safe(c.preferredName||c.fullName)+'</strong>'+
  '<span>'+safe(c.fullName)+' · '+safe(c.age!=null?'Age '+c.age:bands[c.ageBand])+(c.interests.length?' · '+safe(summary(c.interests).join(', ')):'')+'</span>'+
  '<label class="club-consent"><input type="checkbox" data-photo '+(c.photoPermission?'checked':'')+'> Photos and video allowed</label>'+
  '<button type="button" data-remove>Remove</button></article>').join(''):'<p>No children added yet.</p>';
}
async function load(){
 try{({children}=await api());render();form.hidden=false}
 catch(error){list.innerHTML='<p>'+safe(error.status===401||error.status===403?'Family profiles are for adult member accounts.':error.message)+'</p>';form.hidden=true}
}
childPicker();
let kidSports;const drawKidSports=()=>{kidSports=choiceGroup($('family-sport-options'),{name:'sports',options:sports,presets:[{label:'Not sure yet',values:[]},{label:'Try everything',values:sports},{label:'Beach volleyball',values:['Mixed beach volleyball']},{label:'Film club',values:['Film club']}]})};drawKidSports();
form.addEventListener('submit',async event=>{
 event.preventDefault();const d=new FormData(form);
 if(!childPicture){status.textContent='Pick an avatar or upload a photo for your child.';return}
 status.textContent='Saving…';
 try{
  ({children}=await api('POST',{action:'add',fullName:d.get('fullName'),preferredName:d.get('preferredName'),dob:d.get('dob'),relationship:d.get('relationship'),
   gender:d.get('gender'),...childPicture,interests:kidSports.value(),photoPermission:form.elements.photoPermission.checked,guardianDeclaration:form.elements.guardianDeclaration.checked}));
  form.reset();childPicker();drawKidSports();render();status.textContent='Added.';
 }catch(error){status.textContent=error.message}
});
list.addEventListener('change',async event=>{
 if(!event.target.matches('[data-photo]'))return;
 const c=children.find(x=>x.id===event.target.closest('[data-child]').dataset.child);
 try{({children}=await api('POST',{action:'update',id:c.id,version:c.version,photoPermission:event.target.checked}));render()}catch(error){status.textContent=error.message;load()}
});
list.addEventListener('click',async event=>{
 if(!event.target.matches('[data-remove]'))return;
 const c=children.find(x=>x.id===event.target.closest('[data-child]').dataset.child);
 if(!confirm('Remove '+(c.preferredName||c.fullName)+' from the club?'))return;
 try{({children}=await api('POST',{action:'remove',id:c.id,version:c.version}));render()}catch(error){status.textContent=error.message;load()}
});
fetch('/api/session',{credentials:'same-origin',cache:'no-store'}).then(r=>r.ok?r.json():null).then(s=>{if(s?.authenticated&&s.identity?.role==='member'&&!s.readOnly)load();else form.hidden=true}).catch(()=>{});
