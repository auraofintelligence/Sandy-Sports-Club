import {gatedPages,DOORS,ROLE_LABELS,SECTIONS} from './site-map-data.js';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={play:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18',calendar:'M5 5h14v16H5zM8 2v6M16 2v6M5 10h14M8 13h2M14 13h2M8 17h2M14 17h2',member:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-3c0-5 16-5 16 0v3Z',help:'M8 20 3 13c-1-2 1-3 2-2l3 3V6c0-2 3-2 3 0v5-7c0-2 3-2 3 0v7-5c0-2 3-2 3 0v6-3c0-2 3-2 3 0v6l-3 5Z',build:'M12 21V9M12 15C2 16 2 5 2 5c8-1 11 3 10 10ZM12 11c0-7 9-8 10-8 1 7-3 11-10 10',run:'M9 3h6l1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'};
export const icon=id=>`<svg class="sandy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]||paths.play}"/></svg>`;
export const NAV_ART='/assets/navigation/sandy-nav-art-v2.webp';
// A browser viewport selects a panel from the approved art sheet. Text and controls remain HTML.
const ART_TILES=[[2,2,507,336],[515,2,507,336],[1028,2,506,336],[2,343,507,316],[515,343,507,316],[1028,343,506,316],[2,664,507,358],[515,664,507,358],[1028,664,506,358]];
export const art=(i,label='')=>`<svg class="sandy-art" viewBox="${ART_TILES[i].join(' ')}" preserveAspectRatio="xMidYMid slice" ${label?'role="img" aria-label="'+esc(label)+'"':'aria-hidden="true"'} focusable="false"><image href="${NAV_ART}" width="1536" height="1024"/></svg>`;
const picture=(p,w=640,h=360)=>p.art!==undefined?art(p.art):`<img src="${esc(p.image)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">`;
export const doorCards=(compact=false)=>DOORS.map(d=>`<a class="sandy-door" href="/${d.url}" ${d.key==='membership'?'data-member-door':''} ${compact?'aria-label="'+esc(d.title+'. '+d.description)+'"':''}>${picture(d,240,150)}<span class="sandy-door-copy"><strong>${compact?'':icon(d.icon)}${d.title}</strong>${compact?'':'<span>'+d.description+'</span>'}</span></a>`).join('');
export const pageCard=p=>{
 const restricted=gatedPages.has(p.key);
 const dest=restricted?`data-destination="/${p.url}"`:`href="/${p.url}"`;
 const action=p.key==='sponsor'?'Use your private partner link':p.key==='sessions'?'Opens when published':'Account access required';
 return `<article class="map-card" data-map-page="${p.key}" data-section="${p.section}" data-area="${p.area}" data-roles="${p.roles.join(' ')}"><a class="map-card-cover" ${dest} aria-label="Open ${esc(p.title)}">${picture(p)}<span class="map-access">${esc(p.access)}</span></a><div class="map-card-copy"><h3><a ${dest}>${esc(p.title)}</a></h3><p>${esc(p.description)}${p.key==="places"?' <a href="/image-gallery.html#real-island">Photo credits</a>':""}</p><div class="map-jobs"><p class="map-jobs-title">Who does what</p><dl>${p.jobs.map(j=>`<dt>${esc(j.who)}</dt><dd>${esc(j.task)}</dd>`).join('')}</dl></div><a class="map-page-link" ${dest}>${restricted?action:'Open '+esc(p.title)}</a></div></article>`;
};
export const sectionLinks=()=>SECTIONS.map(s=>`<a class="map-section-link" href="/site-map.html#${s.id}">${picture(s,400,130)}<span><strong>${s.title}</strong><span>${s.description}</span></span></a>`).join('');
export const relatedCard=p=>`<a class="sandy-next-card" href="/${p.url}">${picture(p,600,250)}<span><strong>${esc(p.title)}</strong><span>${esc(p.description)}</span></span></a>`;
export const roleNames=ids=>ids.map(id=>ROLE_LABELS[id]||id).join(', ');
