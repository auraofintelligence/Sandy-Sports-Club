const status=document.querySelector('#dv-report-status');
try{
 const res=await fetch('/api/committee/design-votes'),data=await res.json();
 if(!res.ok)throw Error(data.error||'Could not load votes.');
 document.querySelector('#dv-report').hidden=false;status.textContent='Current design preferences';
 function table(id,columns,rows){
  const table=document.createElement('table');
  const head=table.createTHead().insertRow();
  for(const name of columns){
   const th=document.createElement('th');th.scope='col';th.textContent=name;head.append(th);
  }
  const body=table.createTBody();
  for(const values of rows){
   const row=body.insertRow();
   for(const value of values)row.insertCell().textContent=value;
  }
  document.getElementById(id).append(table);
 }
 document.getElementById('gear-responses').textContent=data.gearResponses+' gear survey responses';
 table('gear-report',['Item','Responses','Estimated units','Logo numbers (responses)'],
  data.gear.sort((a,b)=>b.units-a.units).map(g=>[g.name,g.responses,g.units,
   Object.entries(g.logos).sort((a,b)=>b[1]-a[1]).map(([n,count])=>'#'+n+' ('+count+')').join(', ')||'None']));
 table('budget-report',['Range (AUD)','Responses'],data.budgets.map(b=>[b.label,b.responses]));
 for(const set of data.sets){const section=document.createElement('section'),h=document.createElement('h2'),p=document.createElement('p'),list=document.createElement('ul');h.textContent=set.label;p.textContent=`${set.responses} responses · ${set.linked} signed in · ${set.none} chose None of these`;for(const option of set.options){const li=document.createElement('li');li.textContent=`Design ${option.number}: ${option.votes} votes`;list.append(li)}section.append(h,p,list);document.querySelector('#dv-totals').append(section)}
}catch(error){status.textContent=error.message+' Webmaster access is required.';}
