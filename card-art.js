import {qrcodegen} from './assets/vendor/qrcodegen-1.8.0.js';
const xml=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
export function cardQr(text){
 const q=qrcodegen.QrCode.encodeText(text,qrcodegen.QrCode.Ecc.MEDIUM),border=4,size=q.size+border*2,paths=[];
 for(let y=0;y<q.size;y++)for(let x=0;x<q.size;x++)if(q.getModule(x,y))paths.push('M'+(x+border)+','+(y+border)+'h1v1h-1z');
 return {size,path:paths.join('')};
}
export function cardArtwork(person){
 const c=person.card,q=cardQr(c.url),name=String(person.name||'Sandy member'),size=name.length>27?30:name.length>19?38:46;
 const words=name.split(/\s+/),lines=[''];
 for(const word of words){const i=lines.length-1;if(lines[i].length+word.length>25&&i===0)lines.push(word);else lines[i]+=(lines[i]?' ':'')+word}
 const title=person.membershipClass==='founding'?'FOUNDING MEMBER':person.isChild?'FAMILY MEMBER':'SANDY MEMBER';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="sandy-card-art" viewBox="0 0 960 600" role="img" aria-label="${xml(title+' card for '+name)}"><title>${xml('Sandy Sports Club card for '+name)}</title>
 <defs><clipPath id="card-edge"><rect width="960" height="600" rx="28"/></clipPath></defs><g clip-path="url(#card-edge)"><rect width="960" height="600" fill="#102d40"/>
 <circle cx="901" cy="30" r="184" fill="#f8c548"/><path d="M0 490Q220 420 440 505T960 480V600H0Z" fill="#28666b"/><path d="M0 548Q260 460 530 550T960 525V600H0Z" fill="#31817d"/>
 <g fill="#fff" font-family="Arial,sans-serif"><text x="52" y="74" font-size="24" letter-spacing="4" font-weight="700">SANDY SPORTS CLUB</text><text x="52" y="112" font-size="20" fill="#badad7">MINJERRIBAH · NORTH STRADBROKE ISLAND</text>
 <rect x="52" y="166" width="${title.length*13+56}" height="41" rx="20" fill="#f8c548"/><text x="70" y="194" font-size="20" font-weight="700" fill="#102d40" letter-spacing="1">${title}</text>
 ${lines.slice(0,2).map((line,i)=>`<text x="52" y="${285+i*54}" font-size="${size}" font-weight="700"${line.length*size*.62>520?' textLength="520" lengthAdjust="spacingAndGlyphs"':''}>${xml(line.slice(0,38))}</text>`).join('')}
 <text x="52" y="402" font-size="23" font-family="monospace">${xml(c.code)}</text><text x="52" y="446" font-size="19" fill="#badad7">A little card. A hand on the sand.</text>
 <text x="52" y="548" font-size="19">FREE MEMBERSHIP · CLUB IN FORMATION</text><text x="52" y="577" font-size="17">sandysportsclub.com</text></g>
 <rect x="628" y="197" width="292" height="292" rx="18" fill="#fff"/>
 <svg x="638" y="207" width="272" height="272" viewBox="0 0 ${q.size} ${q.size}" aria-label="Membership QR code" shape-rendering="crispEdges"><rect width="${q.size}" height="${q.size}" fill="#fff"/><path d="${q.path}" fill="#000"/></svg>
 <text x="774" y="520" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="17">CHECK WITH A SANDY HELPER</text></g></svg>`;
}
