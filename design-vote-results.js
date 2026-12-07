const status=document.querySelector('#dv-report-status');
try{
 const res=await fetch('/api/committee/design-votes'),data=await res.json();
 if(!res.ok)throw Error(data.error||'Could not load votes.');
 document.querySelector('#dv-report').hidden=false;status.textContent='Current design preferences';
 for(const set of data.sets){const section=document.createElement('section'),h=document.createElement('h2'),p=document.createElement('p'),list=document.createElement('ul');h.textContent=set.label;p.textContent=`${set.responses} responses · ${set.linked} signed in · ${set.none} chose None of these`;for(const option of set.options){const li=document.createElement('li');li.textContent=`Design ${option.number}: ${option.votes} votes`;list.append(li)}section.append(h,p,list);document.querySelector('#dv-totals').append(section)}
}catch(error){status.textContent=error.message+' Webmaster access is required.';}
