// Sandy Sports demo store: catalogue, cart, checkout with discount codes and order requests. No payment is taken.
const $=id=>document.getElementById(id),safe=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money=c=>c===0?'Free':'$'+(c/100).toFixed(c%100?2:0);
const statusLabel={requested:'Requested',confirmed:'Confirmed',ready:'Ready to collect',collected:'Collected',cancelled:'Cancelled'};
const tint={Apparel:'#0a7481',Headwear:'#1b6f9e','Club gear':'#e8742c','Film Club':'#3a2d6b',Community:'#2e7d4f','Event tickets':'#b8432f',Donations:'#c69214'};
const NOTES=[5,10,20,50,100];
const fundTargets={
 'DON-CLUBHOUSE':{title:'Clubhouse',target:30000,url:'/facilities.html#clubhouse-modules',link:'Explore the clubhouse layout'},
 'DON-SCREEN':{title:'Outdoor cinema',target:50000,goal:'Community fundraising goal',url:'/film-club.html#screen-fund',link:'Compare screen sizes and costs',guide:'/led-panels.html',
  conversion:'Panel prices originally listed in USD. Converted to AUD on 19 December 2026 using the Reserve Bank rate for 18 December 2026.'},
 'DON-COURTS':{title:'Sand courts',target:null}
};
const targetText=fund=>fund.target===null?'Unknown':'$'+fund.target.toLocaleString('en-AU');
const CART_KEY='sandy-store-cart';
let shop=null,cart=[],quote=null;
// The cart is kept for this browser tab only, so it survives signing in. Orders themselves live on the server.
try{cart=JSON.parse(sessionStorage.getItem(CART_KEY)||'[]')}catch{cart=[]}
const keep=()=>{try{sessionStorage.setItem(CART_KEY,JSON.stringify(cart))}catch{}};
async function api(path,method='GET',body){
 const r=await fetch(path,{method,credentials:'same-origin',cache:'no-store',...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const p=await r.json().catch(()=>({}));if(!r.ok)throw Error(p.error||'Store error ('+r.status+').');return p;
}
const member=()=>shop?.me?.member;
const priceFor=(p,v)=>v?.price!=null?v.price:(member()&&p.memberPrice!=null?p.memberPrice:p.price);
function priceText(p){
 if(p.kind==='donation')return 'Any amount';
 if(p.kind==='ticket'){const prices=p.variants.map(v=>v.price??p.price),lo=Math.min(...prices),hi=Math.max(...prices);return lo===hi?money(lo):money(lo)+' to '+money(hi)}
 return member()&&p.memberPrice!=null&&p.memberPrice<p.price?'<s>'+money(p.price)+'</s> '+money(p.memberPrice)+' members':money(p.price)+(p.memberPrice!=null&&p.memberPrice<p.price?' <small>('+money(p.memberPrice)+' members)</small>':'');
}
const avail={in:'',low:' (low stock)',out:' (sold out)'};
function productPhoto(p,large=false){
 const img=`<img src="${safe(p.photoUrl)}" alt="${safe(p.photoAlt||p.name)}" loading="${large?'eager':'lazy'}" width="800" height="${p.giftGroup?800:600}">`;
 if(['GIFT-WOVEN','GIFT-CLUB-BAND','GIFT-STRIPED','GIFT-BRAIDED'].includes(p.sku)&&p.onHand!=null&&p.photoFrame==='pack')
  return `<span class="stock-photo" data-photo="${safe(p.sku)}">${img}<b aria-hidden="true">${p.onHand} left</b></span>`;
 return p.photoFrame==='club'?`<span class="club-photo" data-photo="${safe(p.sku)}">${img}</span>`:img;
}
function sizeText(p){
 const s=p.sizeMM;
 if(s){
  const measure=s.shape==='length'?s.height+' mm long':s.shape==='circle'?s.width+' mm across':s.width+' × '+s.height+' mm';
  return s.label+' · '+(s.estimate?'about ':'')+measure;
 }
 return ({Bracelets:'Wrist fit',Necklaces:'Cord and pendant lengths',Keychains:'Clip and charm lengths',Stickers:'Sticker dimensions'})[p.giftGroup]+' unverified';
}
function stockInfo(p){
 if(!p.giftGroup)return '';
 const size=p.sizeMM?'<small>'+safe(sizeText(p))+'</small>':'';
 if(p.onHand==null)return size;
 return `<div class="gift-stock"><strong>${p.onHand}${p.perChild?' stickers':''} left</strong>${size}</div>`;
}
const sampleIdea=p=>p.demo&&p.kind==='merch'&&!p.giftGroup;
function giftPicker(p){
 const bundle=p.perChild,limit=Math.min(10,p.onHand??10),qtyLabel=bundle?'Children':'Quantity';
 const buttons=(field,values,initial)=>values.map(v=>`<button type="button" data-preset="${field}" value="${v}" aria-pressed="${v===initial}"${field==='qty'&&v>limit?' disabled':''}>${field==='amount'?'$':''}${v}</button>`).join('');
 if(!limit)return '<strong>Out of stock</strong>';
 return `<div class="gift-picker">
  <strong>${bundle?'One sticker per child':'$10 minimum each'}</strong>
  <div class="gift-presets" role="group" aria-label="${bundle?'Family donation':'Donation per item'}">${buttons('amount',[10,15,20,25],10)}</div>
  <div class="gift-fields">
   <label>${bundle?'Donation ($)':'Each ($)'}<input type="number" required min="10" max="10000" step="0.01" value="10" data-gift-amount></label>
   <label>${qtyLabel}<input type="number" required min="1" max="${limit}" step="1" value="1" data-gift-qty></label>
  </div>
  <div class="gift-presets" role="group" aria-label="${qtyLabel}">${buttons('qty',[1,2,5,10],1)}</div>
  <small>${bundle?'Enter the number of children, up to 10.':'Max 10 of each item per customer'}</small>
  <output aria-live="polite">${bundle?'1 sticker · $10 total':'1 × $10 = $10'}</output>
  <button type="button" class="button" data-gift-add>Add to cart</button>
 </div>`;
}
function refreshPicker(el){
 const amount=el.querySelector('[data-gift-amount]'),qty=el.querySelector('[data-gift-qty]');
 for(const b of el.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed',String(Number(b.value)===(b.dataset.preset==='qty'?qty:amount).valueAsNumber));
 const each=Math.round(amount.valueAsNumber*100),n=qty.valueAsNumber;
 const family=el.classList.contains('sticker-bundle');
 el.querySelector('output').textContent=!amount.validity.valid?'Enter at least $10.':!qty.validity.valid?'Choose 1 to '+qty.max+'.':family?n+(n===1?' sticker':' stickers')+' · '+money(each)+' total':n+' × '+money(each)+' = '+money(n*each);
}
function card(p){
 const options=p.variants.map(v=>'<option value="'+safe(v.label)+'"'+(v.availability==='out'?' disabled':'')+'>'+safe(v.label)+(v.price!=null&&p.kind==='ticket'?' · '+money(v.price):'')+(v.left!=null?' · '+v.left+' left':avail[v.availability])+'</option>').join('');
 const art=p.photoUrl?`<figure class="store-art">
  <button type="button" data-enlarge aria-label="Enlarge image of ${safe(p.name)}">
   ${productPhoto(p)}
   <span aria-hidden="true">⤢</span>
  </button>
  ${p.photoIsDemo?'<figcaption>AI demo concept</figcaption>':p.photoFrame==='club'?'<figcaption class="scale-caption">50c for scale</figcaption>':''}
 </figure>`:'<span class="store-tile" style="background:'+(tint[p.category]||'#102d40')+'">'+safe(p.name.replace(/[^A-Za-z ]/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0]).join(''))+'</span>';
 if(p.volunteerOnly){
  return `<article class="store-card gift volunteer-band" data-id="${safe(p.id)}">${art}
   <div class="store-body"><span class="tag">Volunteers only · Free</span>
   <h3>${safe(p.name)}</h3><p>${safe(p.description)}</p>${stockInfo(p)}</div></article>`;
 }
 if(sampleIdea(p))return `<article class="store-card gear-idea" data-id="${safe(p.id)}">${art}
  <div class="store-body"><span class="tag">Sample idea · No supplier yet</span>
   <h3>${safe(p.name)}</h3><p>${safe(p.description)}</p>
   <p class="store-price">Estimated price ${priceText(p)}</p>
   <a class="gear-vote" data-survey-item="${safe(p.sku)}" href="#gear-survey">Add to gear survey</a></div></article>`;
 if(p.giftGroup){
  const bundle=p.perChild;
  return `<article class="store-card gift${bundle?' sticker-bundle':''}" data-id="${safe(p.id)}">${art}
   <div class="store-body"><span class="tag">${bundle?'Club fundraiser':safe(p.giftGroup)+' · Club stock'}</span>
   <h3>${bundle?'Got kids?':safe(p.name)}</h3><p>${safe(p.description)}</p>${stockInfo(p)}
   ${giftPicker(p)}
   </div></article>`;
 }
 const fund=p.kind==='donation'&&fundTargets[p.sku];
 const when=p.kind==='ticket'?'<p class="store-when">'+safe([p.eventDate,p.eventTime,p.venue].filter(Boolean).join(' · '))+'</p>':'';
 const controls=p.kind==='donation'
  ?'<div class="store-amounts">'+NOTES.map(a=>'<button type="button" data-amount="'+a+'">$'+a+'</button>').join('')+'<label>Other $<input type="number" min="1" max="10000" step="1" data-custom-amount></label></div>'
  :(p.variants.length>1||p.variants[0].label!=='One size'?'<label>'+(p.kind==='ticket'?'Ticket':'Size')+'<select data-variant>'+options+'</select></label>':'<input type="hidden" data-variant value="'+safe(p.variants[0].label)+'">')+
   '<label>Qty<input type="number" data-qty min="1" max="20" value="1"></label><button type="button" class="button" data-add'+(p.variants.every(v=>v.availability==='out')?' disabled':'')+'>'+(p.kind==='ticket'?'Add tickets':'Add')+'</button>';
 if(fund)return `<article class="store-card fund-card" data-id="${safe(p.id)}">${art}
  <div class="store-body"><h3>${fund.title}</h3>
   <div class="fund-target"><span>${fund.goal||'Fundraising target'}</span><strong>${targetText(fund)}</strong></div>
   <p>${safe(p.description)}</p>
   ${fund.conversion?`<small class="currency-note">${safe(fund.conversion)}</small>`:''}
   ${fund.guide?`<a class="fund-link" href="${fund.guide}">How do LED screens work by the sea?</a>`:''}
   ${fund.url?`<a class="fund-link" href="${fund.url}">${fund.link} <span aria-hidden="true">→</span></a>`:''}
   <p class="store-price">Your donation</p>
   <div class="store-controls">${controls}</div>
  </div></article>`;
 return '<article class="store-card" data-id="'+safe(p.id)+'">'+art+'<div class="store-body"><span class="tag">'+safe(p.category)+(p.demo?' · DEMO':'')+'</span><h3>'+safe(p.name)+'</h3>'+when+'<p>'+safe(p.description)+'</p><p class="store-price">'+priceText(p)+'</p><div class="store-controls">'+controls+'</div></div></article>';
}
const stickerSamples=[
 {sizeMM:{label:'Live Love Play sticker',shape:'rectangle',width:30,height:60,estimate:true}},
 {sizeMM:{label:'Blue and gold ball sticker',shape:'circle',width:55,height:55,estimate:true}}
];
function setupScale(){
 const measured=shop.products.filter(p=>p.sizeMM);
 if(shop.products.some(p=>p.perChild))measured.push(...stickerSamples);
 if(!measured.length)return;
 $('scale-guide').hidden=false;
 const draw=()=>{
  const scale=Number($('scale-adjust').value)||3.78;
  $('scale-guide').style.setProperty('--scale-mm',scale+'px');
  $('scale-samples').innerHTML=measured.map(p=>{
   const s=p.sizeMM;
   const width=s.width?'width:'+scale*s.width+'px;':'';
   return `<figure><div class="sample-${s.shape}" style="${width}height:${scale*s.height}px"></div><figcaption>${safe(sizeText(p))}</figcaption></figure>`;
  }).join('');
 };
 $('scale-adjust').addEventListener('input',draw);
 draw();
}
function drawGrid(){
 const cat=$('store-category').value,q=$('store-q').value.trim().toLowerCase();
 const list=shop.products.filter(p=>(!cat||(cat==='Donations'?p.kind==='donation'&&!p.giftGroup:p.category===cat||cat==='gift:'+p.giftGroup))&&(!q||[p.name,p.category,p.giftGroup,p.description,fundTargets[p.sku]?.title,...p.variants.map(v=>v.label)].join(' ').toLowerCase().includes(q)));
 const gifts=list.filter(p=>p.giftGroup&&!p.stallFree&&!p.perChild);
 const bundles=list.filter(p=>p.perChild).map(card).join('');
 const volunteers=list.filter(p=>p.volunteerOnly).map(card).join('');
 const goods=list.filter(p=>!p.giftGroup&&p.kind!=='donation'),donations=list.filter(p=>p.kind==='donation'&&!p.giftGroup);
 const ideas=goods.filter(sampleIdea);
 const showBulk=(!cat||cat==='Donations')&&(!q||'fundraising wholesale bulk merchandise donation'.includes(q));
 $('bulk-interest').hidden=!showBulk;
 $('gear-ideas').hidden=!ideas.length;
 $('gear-grid').innerHTML=ideas.map(card).join('');
 const stall=gifts.length?`<section class="gift-stall" aria-labelledby="gift-title">
  <p class="eyebrow">Beach volleyball · ${gifts.length} ${gifts.length===1?'design':'designs'}</p>
  <h2 id="gift-title" tabindex="-1">Gifts from the sand</h2>
  <p>Donate $10 or more per gift. Choose up to 10 of each item per customer.</p>
  <div class="store-grid">${gifts.map(card).join('')}</div></section>`:'';
 $('store-grid').innerHTML=stall+bundles+volunteers+goods.filter(p=>!sampleIdea(p)).map(card).join('')+(!list.length&&!showBulk?'<p>No products match.</p>':'');
 $('fund-grid').innerHTML=(donations.length||showBulk?'<section id="store-donations" class="store-donations" aria-labelledby="store-donations-title"><h2 id="store-donations-title" tabindex="-1">Donations &amp; fundraising · Demo</h2><div class="store-grid">'+donations.map(card).join('')+'</div></section>':'');
}
function jumpSurvey(id){
 if(!shop)return;
 $('store-category').value='';$('store-q').value='';drawGrid();
 $(id).open=true;
 $(id).scrollIntoView({block:'start'});
}
for(const link of ['store-jump-logos','store-jump-gear']){
 $(link).addEventListener('click',()=>requestAnimationFrame(()=>jumpSurvey($(link).hash.slice(1))));
}
function jumpDonations(){
 if(!shop)return;
 $('store-category').value='';$('store-q').value='';drawGrid();
 const target=$('store-donations-title');if(target){target.focus({preventScroll:true});$('store-donations').scrollIntoView({block:'start'})}
}
$('store-jump-donations').addEventListener('click',()=>{if(shop)requestAnimationFrame(jumpDonations)});
function view(name){for(const v of ['cart','checkout','done'])$('view-'+v).hidden=v!==name}
function drawCart(){
 const counts=new Map(),before=cart.length;
 cart=cart.filter(l=>{
  const p=shop.products.find(p=>p.id===l.productId);
  if(!p||p.stallFree||sampleIdea(p)||p.kind!==l.kind)return false;
  if(!p.giftGroup)return true;
  if(p.perChild&&!l.children)return false;
  const n=l.qty??1,count=(counts.get(p.id)||0)+n;
  if(!Number.isInteger(n)||n<1||count>Math.min(10,p.onHand??10)||!(l.amount>=10&&l.amount<=10000))return false;
  counts.set(p.id,count);return true;
 });
 if(before!==cart.length)$('cart-status').textContent='Removed saved items that no longer meet the store conditions.';
 keep();
 $('cart-count').textContent=cart.reduce((sum,line)=>sum+(line.qty||1),0);
 if(!cart.length){$('cart-lines').innerHTML='<p>Nothing added yet.</p>';$('cart-totals').innerHTML='';$('cart-checkout').disabled=true;return}
 let total=0;
 $('cart-lines').innerHTML=cart.map((l,i)=>{const p=shop.products.find(x=>x.id===l.productId),v=p.variants.find(x=>x.label===l.variant);
  const line=l.kind==='donation'?Math.round(l.amount*100)*(p.perChild?1:l.qty??1):priceFor(p,v)*l.qty;total+=line;
  return '<div class="cart-line"><span>'+(p.perChild?'':p.giftGroup?(l.qty??1)+' × ':l.kind==='donation'?'':l.qty+' × ')+safe(p.name)+(p.perChild?' <small>('+l.qty+(l.qty===1?' child':' children')+')</small>':p.giftGroup?' <small>('+money(Math.round(l.amount*100))+' each)</small>':'')+(l.variant&&l.variant!=='One size'&&l.kind!=='donation'?' <small>('+safe(l.variant)+')</small>':'')+'</span><span>'+money(line)+' <button type="button" class="link-button" data-remove="'+i+'" aria-label="Remove">✕</button></span></div>'}).join('');
 $('cart-totals').innerHTML='<div class="cart-line cart-total"><span>Estimate</span><span>'+money(total)+'</span></div><p class="club-note">Discounts and codes are worked out at checkout.</p>';
 $('cart-checkout').disabled=false;
}
function add(p,variant,qty,amount){
 if(p.giftGroup){
  const have=cart.filter(l=>l.productId===p.id).reduce((sum,l)=>sum+(l.qty??1),0);
  if(have+qty>Math.min(10,p.onHand??10)){
   $('cart-status').textContent=have+qty>10?'Maximum 10 of each item per customer.':'Not enough stock for that quantity.';
   return;
  }
 }
 if(p.kind==='donation')cart.push({productId:p.id,kind:p.kind,variant:p.variants[0].label,amount,qty,...(p.perChild?{children:qty}:{})});
 else{const existing=cart.find(l=>l.productId===p.id&&l.variant===variant);if(existing)existing.qty=Math.min(20,existing.qty+qty);else cart.push({productId:p.id,kind:p.kind,variant,qty})}
 keep();view('cart');drawCart();$('cart-status').textContent='Added '+p.name+'.';
}
const items=()=>cart.map(l=>l.kind==='donation'?{productId:l.productId,variant:l.variant,amount:l.amount,qty:l.qty??1}:{productId:l.productId,variant:l.variant,qty:l.qty});
async function refreshQuote(){
 const code=$('checkout-code').value.trim();
 try{
  quote=await api('/api/store/quote','POST',{items:items(),code});
  $('checkout-lines').innerHTML=quote.lines.map(l=>'<div class="cart-line"><span>'+(l.children?l.children+(l.children===1?' child · ':' children · '):l.kind==='donation'&&!l.sku?.startsWith('GIFT-')?'Donation ':l.qty+' × ')+safe(l.name)+(l.kind==='donation'?'':' <small>('+safe(l.variant)+')</small>')+'</span><span>'+money(l.line)+'</span></div>').join('');
  $('checkout-totals').innerHTML=(quote.discount?'<div class="cart-line"><span>'+safe(quote.label)+'</span><span>−'+money(quote.discount)+'</span></div>':'')+
   '<div class="cart-line cart-total"><span>Total (demo, not charged)</span><span>'+money(quote.total)+'</span></div>';
  $('checkout-code-msg').textContent=quote.codeMessage||'';
  $('checkout-status').textContent='';
 }catch(error){$('checkout-status').textContent=error.message}
}
async function openCheckout(){
 view('checkout');
 const signedIn=shop.me?.signedIn;$('checkout-signin').hidden=signedIn;$('checkout-body').hidden=!signedIn;
 if(!signedIn)return;
 $('checkout-collection').innerHTML='<option value="">Choose…</option>'+shop.collectionPoints.map(c=>'<option>'+safe(c)+'</option>').join('');
 await refreshQuote();
}
const viewer=$('store-viewer');
$('store-grid').addEventListener('input',e=>{
 if(e.target.matches('[data-gift-amount],[data-gift-qty]'))refreshPicker(e.target.closest('[data-id]'));
});
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
for(const grid of ['store-grid','gear-grid','fund-grid'])$(grid).addEventListener('click',e=>{
 const el=e.target.closest('[data-id]');if(!el)return;const p=shop.products.find(x=>x.id===el.dataset.id);
 if(e.target.closest('[data-enlarge]')){
  $('viewer-photo').innerHTML=productPhoto(p,true);
  $('viewer-stock').innerHTML=stockInfo(p);
  const fund=fundTargets[p.sku];
  $('viewer-conversion').textContent=fund?.conversion||'';
  $('viewer-conversion').hidden=!fund?.conversion;
  $('viewer-title').textContent=fund?fund.title+' · '+(fund.goal||'Target')+' '+targetText(fund):p.name;
  $('viewer-caption').textContent=(sampleIdea(p)?'Sample idea only. We haven’t found a supplier yet. This item is unavailable to order. ':'')+(p.photoIsDemo?'AI demo concept · ':'')+p.description+(p.photoFrame==='club'?' The Australian 50c coin is shown for scale.':p.giftGroup?' Photo enlarged for detail.':'');
  viewer.showModal();return;
 }
 if(p.stallFree)return;
 if(e.target.dataset.preset&&p.giftGroup){
  el.querySelector('[data-gift-'+e.target.dataset.preset+']').value=e.target.value;
  refreshPicker(el);return;
 }
 if(e.target.matches('[data-gift-add]')&&p.giftGroup){
  const input=el.querySelector('[data-gift-amount]'),qty=el.querySelector('[data-gift-qty]');
  if(input.reportValidity()&&qty.reportValidity()){
   const have=cart.filter(l=>l.productId===p.id).reduce((sum,l)=>sum+(l.qty??1),0);
   if(have+qty.valueAsNumber>Math.min(10,p.onHand??10)){
    el.querySelector('output').textContent=have+' already in cart. '+(have+qty.valueAsNumber>10?'Max 10 per customer.':'Not enough stock.');
    return;
   }
   add(p,null,qty.valueAsNumber,input.valueAsNumber);
  }
  return;
 }
 if(e.target.dataset.amount){add(p,null,1,Number(e.target.dataset.amount));return}
 if(e.target.matches('[data-add]')){const qty=Math.max(1,Math.min(20,Number(el.querySelector('[data-qty]').value)||1));add(p,el.querySelector('[data-variant]').value,qty)}
});
$('fund-grid').addEventListener('change',e=>{
 if(!e.target.matches('[data-custom-amount]'))return;const a=Math.round(Number(e.target.value));
 if(a>=1&&a<=10000){add(shop.products.find(x=>x.id===e.target.closest('[data-id]').dataset.id),null,1,a);e.target.value=''}
});
$('cart-lines').addEventListener('click',e=>{if(e.target.dataset.remove!=null){cart.splice(Number(e.target.dataset.remove),1);keep();drawCart()}});
$('cart-checkout').addEventListener('click',openCheckout);
$('checkout-back').addEventListener('click',()=>{view('cart');drawCart()});
$('checkout-apply').addEventListener('click',refreshQuote);
$('checkout-code').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();refreshQuote()}});
$('store-category').addEventListener('change',drawGrid);$('store-q').addEventListener('input',drawGrid);
$('view-checkout').addEventListener('submit',async e=>{
 e.preventDefault();$('checkout-place').disabled=true;$('checkout-status').textContent='Placing your order request…';
 try{
  const code=quote?.code||'';
  const {order}=await api('/api/store/orders','POST',{items:items(),code,collection:$('checkout-collection').value,phone:$('checkout-phone').value,note:$('checkout-note').value,acknowledge:$('checkout-ack').checked});
  cart=[];keep();drawCart();e.target.reset();
  $('view-done').innerHTML='<h2>Order #'+order.number+' requested</h2><p><strong>No payment has been taken.</strong> Sandy Sports has no bank account yet.</p>'+
   '<p>The Treasurer will confirm stock and let you know when it is ready to collect from <strong>'+safe(order.collection)+'</strong>.</p>'+
   '<div>'+order.lines.map(l=>'<div class="cart-line"><span>'+(l.children?l.children+(l.children===1?' child · ':' children · '):l.kind==='donation'&&!l.sku?.startsWith('GIFT-')?'Donation ':l.qty+' × ')+safe(l.name)+'</span><span>'+money(l.line)+'</span></div>').join('')+
   (order.discount?'<div class="cart-line"><span>'+safe(order.discountLabel)+'</span><span>−'+money(order.discount)+'</span></div>':'')+'<div class="cart-line cart-total"><span>Total</span><span>'+money(order.total)+'</span></div></div>'+
   '<p><button type="button" class="button" id="done-continue">Continue shopping</button></p>';
  view('done');$('done-continue').addEventListener('click',()=>view('cart'));loadOrders();
 }catch(error){$('checkout-status').textContent=error.message}
 finally{$('checkout-place').disabled=false}
});
async function loadStockists(){
 try{const {products}=await api('/api/sponsors/stockists');if(!products.length)return;
  $('stockist-grid').innerHTML=products.map(p=>'<article class="stockist-card">'+(p.photoUrl?'<img src="'+safe(p.photoUrl)+'" alt="" loading="lazy">':'')+'<span class="tag">'+safe(p.stockist)+'</span><strong>'+safe(p.name)+'</strong>'+(p.price!=null?'<span>'+money(p.price)+'</span>':'')+
   '<small>'+safe(p.description)+'</small>'+(p.url||p.stockistUrl?'<a class="button" href="'+safe(p.url||p.stockistUrl)+'" target="_blank" rel="noopener">Buy from '+safe(p.stockist)+'</a>':'<small>Available at '+safe(p.stockist)+'</small>')+'</article>').join('');
  $('stockists').hidden=false;
 }catch{}
}
async function loadOrders(){
 if(!shop.me?.signedIn)return;
 try{const {orders}=await api('/api/store/orders');
  $('my-orders').innerHTML=orders.length?'<h3>Your orders</h3>'+orders.map(o=>'<p><strong>#'+o.number+'</strong> · '+safe(statusLabel[o.status])+' · '+money(o.total)+(o.collection?' · '+safe(o.collection):'')+'<br><small>'+safe(o.lines.map(l=>(l.children?l.children+(l.children===1?' child · ':' children · '):l.kind==='donation'&&!l.sku?.startsWith('GIFT-')?'':l.qty+' × ')+l.name).join(', '))+'</small></p>').join(''):'';
 }catch{}
}
(async()=>{
 try{
  shop=await api('/api/store');
  setupScale();
  $('store-notice').textContent=shop.notice.replace(/^Working demo store\.\s*/,'');
  $('store-category').insertAdjacentHTML('beforeend',[...new Set(shop.products.map(p=>p.category))].map(c=>'<option>'+safe(c)+'</option>').join(''));
  const groups=[...new Set(shop.products.map(p=>p.giftGroup).filter(Boolean))].sort();
  if(groups.length)$('store-category').insertAdjacentHTML('afterbegin','<optgroup label="Volleyball gifts">'+groups.map(g=>'<option value="gift:'+safe(g)+'">'+safe(g)+'</option>').join('')+'</optgroup>');
  $('store-category').value='';
  if(location.hash==='#donate')$('store-category').value='Donations';else if(location.hash==='#tickets')$('store-category').value='Event tickets';
  $('store-state').innerHTML=shop.me.signedIn?(shop.me.member?'Member prices applied.'+(shop.me.birthdayMonth?' Happy birthday month: '+shop.birthdayPercent+'% off merch and tickets at checkout.':''):'Signed in.')
   :'Browse freely. To check out, <a href="/member-join.html">join free</a> or <a href="/club-login.html?next=/store.html%23checkout">sign in</a>.';
  drawGrid();drawCart();loadOrders();
  if(['#design-votes','#gear-survey'].includes(location.hash))requestAnimationFrame(()=>jumpSurvey(location.hash.slice(1)));
  if(location.hash==='#store-donations')requestAnimationFrame(jumpDonations);
  if(location.hash==='#bulk-interest')requestAnimationFrame(()=>$('bulk-interest').scrollIntoView({block:'start'}));
  loadStockists();
  if(location.hash==='#checkout'&&cart.length)openCheckout();
 }catch(error){$('store-state').textContent=error.message;$('store-state').className='club-status bad'}
})();
