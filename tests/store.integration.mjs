// Working demo store: demo catalogue, member order requests (member price, birthday discount, donations, tickets),
// treasurer stock and order flow, CSV import preview/apply and export round trip, reports and role limits.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './d1-fixture.mjs';
import {ensureStore} from '../worker/store.mjs';
import {PUBLIC_FILES} from '../worker/public-assets.mjs';
import {readFileSync} from 'node:fs';
const thisMonth=new Date(Date.now()+10*3600000).toISOString().slice(5,7);
async function join(f,username,dob){
 const res=await f.request(null,'/api/join','POST',{fullName:'Fictional '+username,email:username+'@example.test',town:'Dunwich',audienceRegion:'local',username,password:'sandy77',
  contactConsent:false,termsAccepted:true,termsVersion:'sandy-participation-v1',gender:'female',dob});
 assert.equal(res.status,201);return (res.headers.get('set-cookie')||'').match(/__Host-sandy_session=([a-f0-9]{64})/)[1];
}
test('demo store: catalogue, orders, stock, reports, CSV round trip and roles',async t=>{
 const f=fixture(t,{actors:[['web','webmaster'],['treasurer','treasurer'],['sec','secretary'],['other','committee']]});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const shop=await f.call(null,'/api/store');
 assert.equal(shop.bankAccount,false);assert.match(shop.notice,/no bank account/);assert.equal(shop.me.signedIn,false);
 assert.ok(shop.products.length>=15);assert.ok(!shop.products.some(p=>['GEAR-VB-BALL','GEAR-VB-NET','GEAR-FLAG-SET','GEAR-CRICKET','GEAR-DISC'].includes(p.sku)));assert.ok(shop.products.every(p=>p.demo));
 for(const kind of ['merch','donation'])assert.ok(shop.products.some(p=>p.kind===kind),kind);
 assert.ok(!shop.products.some(p=>p.kind==='ticket'),'no made-up demo events');
 const soon=new Date(Date.now()+36e6+30*864e5).toISOString().slice(0,10);
 await f.call('treasurer','/api/committee/store/products','POST',{product:{sku:'TIX-FICTIONAL',name:'Fictional cinema test',kind:'ticket',status:'active',price:'15',event_date:soon,variants:'Family (2 adults, 2 kids)@35:20'}},201);
 assert.equal(shop.products[0].cost,undefined);
 const tee=shop.products.find(p=>p.sku==='APP-TEE-FOUND'),cinema=(await f.call(null,'/api/store')).products.find(p=>p.sku==='TIX-FICTIONAL'),don=shop.products.find(p=>p.sku==='DON-COURTS');
 await f.call(null,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:tee.id,variant:'M',qty:1}]},401);
 const bday=await join(f,'birthday.member','1990-'+thisMonth+'-15'),plain=await join(f,'plain.member','1990-'+(thisMonth==='06'?'07':'06')+'-15');
 assert.equal((await f.call(bday,'/api/store')).me.birthdayMonth,true);
 const order=(await f.call(bday,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:tee.id,variant:'M',qty:2},{productId:cinema.id,variant:'Family (2 adults, 2 kids)',qty:1},{productId:don.id,variant:'Courts and lights',amount:50}]},201)).order;
 assert.equal(order.subtotal,2*6000+3500);assert.equal(order.discount,Math.round(15500*0.1));assert.equal(order.donation,5000);assert.equal(order.total,15500-1550+5000);assert.equal(order.number,1001);
 const plainOrder=(await f.call(plain,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:tee.id,variant:'M',qty:1}]},201)).order;
 assert.equal(plainOrder.discount,0);assert.equal(plainOrder.total,6000);assert.equal(plainOrder.number,1002);
 await f.call(plain,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:tee.id,variant:'M',qty:99}]},400);
 await f.call(plain,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:don.id,variant:'Courts and lights',amount:0.5}]},400);
 assert.equal((await f.call(bday,'/api/store/orders')).orders.length,1);
 // Roles
 await f.call(plain,'/api/committee/store/orders',undefined,undefined,403);
 await f.call('other','/api/committee/store/orders',undefined,undefined,403);
 assert.equal((await f.call('sec','/api/committee/store/orders')).canManage,false);
 await f.call('sec','/api/committee/store/orders','POST',{id:order.id,status:'confirmed'},403);
 // Stock comes off on confirm and returns on cancel
 const stockOf=async()=>(await f.call('treasurer','/api/committee/store/products')).products.find(p=>p.sku==='APP-TEE-FOUND').variants.find(v=>v.label==='M').stock;
 assert.equal(await stockOf(),12);
 await f.call('treasurer','/api/committee/store/orders','POST',{id:order.id,status:'confirmed'});assert.equal(await stockOf(),10);
 await f.call('treasurer','/api/committee/store/orders','POST',{id:order.id,status:'ready'});assert.equal(await stockOf(),10);
 await f.call('treasurer','/api/committee/store/orders','POST',{id:order.id,status:'cancelled'});assert.equal(await stockOf(),12);
 await f.call('treasurer','/api/committee/store/orders','POST',{id:order.id,status:'confirmed'},409);
 await f.call('treasurer','/api/committee/store/orders','POST',{id:plainOrder.id,status:'collected'});
 const rep=await f.call('sec','/api/committee/store/report');
 assert.equal(rep.orders.byStatus.collected,1);assert.equal(rep.orders.byStatus.cancelled,1);assert.equal(rep.sales.value,6000);assert.equal(rep.sales.cost,3200);assert.ok(rep.stock.units>0);
 // CSV export, import preview with an error, then apply
 const exp=await f.request('treasurer','/api/committee/store/export?type=products');assert.equal(exp.status,200);
 const text=await exp.text();assert.match(text.split('\r\n')[0],/^sku,name,category,kind,status,price,member_price,cost,variants/);
 const csv=text.trim().split('\r\n').slice(0,2).join('\r\n')+'\r\nNEW-SUNSCREEN,"Reef-safe sunscreen, 200 ml",Beach gear,merch,active,18.00,15.00,7.50,200 ml:24,,,,"Locally made, SPF 50",500\r\nBAD SKU,Broken,Beach gear,merch,active,abc,,,M:1,,,,,\r\n';
 const preview=await f.call('treasurer','/api/committee/store/import','POST',{csv});
 assert.equal(preview.preview,true);assert.equal(preview.creates,1);assert.equal(preview.updates,1);assert.equal(preview.errors.length,1);assert.equal(preview.errors[0].row,4);
 await f.call('treasurer','/api/committee/store/import','POST',{csv,apply:true},400);
 const fixed=csv.split('\r\n').filter(l=>!l.startsWith('BAD')).join('\r\n');
 const applied=await f.call('treasurer','/api/committee/store/import','POST',{csv:fixed,apply:true});assert.equal(applied.applied,true);
 const sun=(await f.call(null,'/api/store')).products.find(p=>p.sku==='NEW-SUNSCREEN');assert.equal(sun.name,'Reef-safe sunscreen, 200 ml');assert.equal(sun.price,1800);assert.equal(sun.demo,false);
 await f.call('sec','/api/committee/store/import','POST',{csv:fixed},403);
 const ord=await f.request('treasurer','/api/committee/store/export?type=orders');assert.match(await ord.text(),/^order,date,name/);
 // Product edit and archive
 const p=(await f.call('treasurer','/api/committee/store/products')).products.find(x=>x.sku==='NEW-SUNSCREEN');
 await f.call('treasurer','/api/committee/store/products','POST',{id:p.id,version:p.version,product:{sku:'NEW-SUNSCREEN',name:'Sunscreen',kind:'merch',status:'active',price:'19.00',variants:'200 ml:10'}});
 await f.call('treasurer','/api/committee/store/products','POST',{product:{sku:'NEW-SUNSCREEN',name:'Duplicate',kind:'merch',price:'1',variants:'x:1'}},409);
 await f.call('treasurer','/api/committee/store/products','POST',{product:{sku:'TIX-NO-DATE',name:'Ticket without date',kind:'ticket',price:'5',variants:'Adult:10'}},400);
 await f.call('treasurer','/api/committee/store/products','POST',{action:'status',id:p.id,status:'archived'});
 assert.equal((await f.call(null,'/api/store')).products.some(x=>x.sku==='NEW-SUNSCREEN'),false);
});

test('checkout: collection, acknowledgement, quotes and discount codes',async t=>{
 const f=fixture(t,{actors:[['web','webmaster'],['treasurer','treasurer']]});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const shop=await f.call(null,'/api/store');assert.deepEqual(shop.collectionPoints,['Dunwich','Amity Point','Point Lookout','At the next club event']);
 const tee=shop.products.find(p=>p.sku==='APP-TEE-FOUND'),pins=shop.products.find(p=>p.sku==='FILM-PINS'),bottle=shop.products.find(p=>p.sku==='GEAR-BOTTLE');
 const other=new Date(Date.now()+10*3600000).toISOString().slice(5,7)==='03'?'04':'03';
 const ana=await join(f,'code.member','1985-'+other+'-03');
 const items=[{productId:tee.id,variant:'M',qty:1},{productId:pins.id,variant:'Set of 3',qty:1}];
 await f.call(ana,'/api/store/orders','POST',{items,collection:'Dunwich'},400);
 await f.call(ana,'/api/store/orders','POST',{items,acknowledge:true,collection:'Sydney'},400);
 const q=await f.call(ana,'/api/store/quote','POST',{items,code:'founding10'});
 assert.equal(q.subtotal,6000+3000);assert.equal(q.discount,900);assert.equal(q.code,'FOUNDING10');assert.match(q.codeMessage,/applied/);
 const film=await f.call(ana,'/api/store/quote','POST',{items,code:'FILMCLUB15'});assert.equal(film.discount,Math.round(3000*0.15));
 const bad=await f.call(ana,'/api/store/quote','POST',{items,code:'NOPE'});assert.equal(bad.discount,0);assert.match(bad.codeMessage,/not valid/);
 const small=await f.call(ana,'/api/store/quote','POST',{items:[{productId:pins.id,variant:'Set of 3',qty:1}],code:'SUMMER5'});assert.match(small.codeMessage,/Spend \$40/);
 await f.call(ana,'/api/store/orders','POST',{items,acknowledge:true,collection:'Amity Point',code:'NOPE'},400);
 const order=(await f.call(ana,'/api/store/orders','POST',{items,acknowledge:true,collection:'Amity Point',phone:'0400 111 222',code:'FOUNDING10'},201)).order;
 assert.equal(order.discount,900);assert.equal(order.code,'FOUNDING10');assert.equal(order.collection,'Amity Point');
 const again=await f.call(ana,'/api/store/quote','POST',{items,code:'FOUNDING10'});assert.match(again.codeMessage,/already used/);
 await f.call('treasurer','/api/committee/store/orders','POST',{id:order.id,status:'cancelled'});
 assert.equal((await f.call('treasurer','/api/committee/store/discounts')).codes.find(c=>c.code==='FOUNDING10').uses,0);
 assert.equal((await f.call(ana,'/api/store/quote','POST',{items,code:'FOUNDING10'})).code,'FOUNDING10');
 await f.call('treasurer','/api/committee/store/discounts','POST',{code:'XMAS20',kind:'amount',value:'20',applies:'all',minSpend:'30',maxUses:'1',active:true});
 const big=[{productId:bottle.id,variant:'750 ml',qty:2}];
 assert.equal((await f.call(ana,'/api/store/quote','POST',{items:big,code:'xmas20'})).discount,2000);
 await f.call(ana,'/api/store/orders','POST',{items:big,acknowledge:true,collection:'Point Lookout',code:'XMAS20'},201);
 assert.match((await f.call(ana,'/api/store/quote','POST',{items:big,code:'XMAS20'})).codeMessage,/used up/);
 await f.call(ana,'/api/committee/store/discounts','POST',{code:'HACK',kind:'percent',value:100},403);
 const exp=await (await f.request('treasurer','/api/committee/store/export?type=orders')).text();assert.match(exp,/collection/);assert.match(exp,/XMAS20/);
 assert.ok((await f.call('treasurer','/api/committee/store/report')).codes.some(c=>c.code==='XMAS20'));
});
test('demo sports equipment already seeded is retired, leaving gear to local stockists',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);INSERT INTO store_settings VALUES('seeded','x');INSERT INTO store_settings VALUES('codes_seeded','x');`);
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_products(id TEXT PRIMARY KEY,sku TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,category TEXT NOT NULL DEFAULT '',kind TEXT NOT NULL DEFAULT 'merch',description TEXT NOT NULL DEFAULT '',price_cents INTEGER NOT NULL DEFAULT 0,member_price_cents INTEGER,cost_cents INTEGER,variants_json TEXT NOT NULL DEFAULT '[]',event_date TEXT,event_time TEXT NOT NULL DEFAULT '',venue TEXT NOT NULL DEFAULT '',photo TEXT,status TEXT NOT NULL DEFAULT 'draft',sort INTEGER NOT NULL DEFAULT 100,demo INTEGER NOT NULL DEFAULT 0,version INTEGER NOT NULL DEFAULT 1,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL);
  INSERT INTO store_products(id,sku,name,category,variants_json,status,demo,created_utc,updated_utc) VALUES('a','GEAR-VB-BALL','Ball','Beach gear','[{"label":"Size 5","stock":3}]','active',1,'x','x'),('b','GEAR-BOTTLE','Bottle','Beach gear','[{"label":"750 ml","stock":3}]','active',1,'x','x');`);
 const shop=await f.call(null,'/api/store');
 assert.deepEqual(shop.products.filter(p=>p.sku.startsWith('GEAR-')).map(p=>[p.sku,p.category]),[['GEAR-BOTTLE','Club gear']]);
});
test('demo hoodie already seeded is renamed to the I love Sandy Sports design',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);INSERT INTO store_settings VALUES('seeded','x'),('codes_seeded','x'),('demo_v2','x');`);
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_products(id TEXT PRIMARY KEY,sku TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,category TEXT NOT NULL DEFAULT '',kind TEXT NOT NULL DEFAULT 'merch',description TEXT NOT NULL DEFAULT '',price_cents INTEGER NOT NULL DEFAULT 0,member_price_cents INTEGER,cost_cents INTEGER,variants_json TEXT NOT NULL DEFAULT '[]',event_date TEXT,event_time TEXT NOT NULL DEFAULT '',venue TEXT NOT NULL DEFAULT '',photo TEXT,status TEXT NOT NULL DEFAULT 'draft',sort INTEGER NOT NULL DEFAULT 100,demo INTEGER NOT NULL DEFAULT 0,version INTEGER NOT NULL DEFAULT 1,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL);
  INSERT INTO store_products(id,sku,name,category,variants_json,status,demo,created_utc,updated_utc) VALUES('h','APP-HOODIE','"One island, three towns" hoodie','Apparel','[{"label":"M","stock":3}]','active',1,'x','x');`);
 assert.equal((await f.call(null,'/api/store')).products.find(p=>p.sku==='APP-HOODIE').name,'"I ❤ Sandy Sports" hoodie');
});

test('Mozzie mascot tee is added to a store that was seeded before it existed',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);INSERT INTO store_settings VALUES('seeded','x'),('codes_seeded','x'),('demo_v2','x'),('demo_v3','x');`);
 const tee=(await f.call(null,'/api/store')).products.find(p=>p.sku==='APP-TEE-MOZZIE');
 assert.ok(tee);assert.equal(tee.name,'Minjerribah Mozzie tee');assert.ok(tee.variants.some(v=>v.label==='Kids 6'));assert.ok(tee.variants.some(v=>v.label==='XL'));
});
test('made-up demo events already in a store are removed',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);INSERT INTO store_settings VALUES('seeded','x'),('codes_seeded','x'),('demo_v2','x'),('demo_v3','x'),('demo_v4','x');`);
 f.sql.exec(`CREATE TABLE IF NOT EXISTS store_products(id TEXT PRIMARY KEY,sku TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,category TEXT NOT NULL DEFAULT '',kind TEXT NOT NULL DEFAULT 'merch',description TEXT NOT NULL DEFAULT '',price_cents INTEGER NOT NULL DEFAULT 0,member_price_cents INTEGER,cost_cents INTEGER,variants_json TEXT NOT NULL DEFAULT '[]',event_date TEXT,event_time TEXT NOT NULL DEFAULT '',venue TEXT NOT NULL DEFAULT '',photo TEXT,status TEXT NOT NULL DEFAULT 'draft',sort INTEGER NOT NULL DEFAULT 100,demo INTEGER NOT NULL DEFAULT 0,version INTEGER NOT NULL DEFAULT 1,created_utc TEXT NOT NULL,updated_utc TEXT NOT NULL);
  INSERT INTO store_products(id,sku,name,category,kind,variants_json,status,demo,event_date,created_utc,updated_utc) VALUES('t1','TIX-CINEMA-1','Outdoor cinema night','Event tickets','ticket','[]','active',1,'2099-01-09','x','x'),('t2','TIX-COME-TRY','Summer come-and-try day','Event tickets','ticket','[]','active',1,'2099-01-16','x','x');`);
 assert.ok(!(await f.call(null,'/api/store')).products.some(p=>p.kind==='ticket'));
 assert.equal(f.sql.prepare("SELECT count(*) AS n FROM store_products WHERE kind='ticket'").get().n,0);
 assert.ok(!(await f.call(null,'/api/calendar')).events.length);
});

test('demo price refresh preserves staff prices, stock, photos and existing order amounts',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const shop=await f.call(null,'/api/store'),tee=shop.products.find(p=>p.sku==='APP-TEE-FOUND');
 f.sql.prepare("UPDATE store_products SET price_cents=3500,member_price_cents=3000,cost_cents=1400,photo='uploaded-photo',variants_json=? WHERE id=?").run('[{"label":"M","stock":7}]',tee.id);
 f.sql.exec("UPDATE store_products SET price_cents=17700 WHERE sku='APP-HOODIE'; UPDATE store_products SET demo=0,price_cents=3500,member_price_cents=3000,cost_cents=1400 WHERE sku='FILM-TEE'; DELETE FROM store_settings WHERE key='demo_v6_fundraising_prices';");
 const member=await join(f,'migration.member','1990-01-15');
 const order=(await f.call(member,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:tee.id,variant:'M',qty:1}]},201)).order;
 const before=f.sql.prepare('SELECT lines_json,total_cents FROM store_orders WHERE id=?').get(order.id);
 await ensureStore({...f.env},f.env.DB);
 const row=f.sql.prepare('SELECT * FROM store_products WHERE id=?').get(tee.id);
 assert.equal(row.price_cents,6500);assert.equal(row.member_price_cents,6000);assert.equal(row.cost_cents,3200);
 assert.equal(row.photo,'uploaded-photo');assert.deepEqual(JSON.parse(row.variants_json),[{label:'M',stock:7}]);
 assert.equal(f.sql.prepare("SELECT price_cents FROM store_products WHERE sku='APP-HOODIE'").get().price_cents,17700);
 assert.equal(f.sql.prepare("SELECT price_cents FROM store_products WHERE sku='FILM-TEE'").get().price_cents,3500);
 assert.deepEqual(f.sql.prepare('SELECT lines_json,total_cents FROM store_orders WHERE id=?').get(order.id),before);
 await ensureStore({...f.env},f.env.DB);
 assert.equal(f.sql.prepare('SELECT version FROM store_products WHERE id=?').get(tee.id).version,row.version,'refresh only once');
});

test('stall receipts use all packs, preserve counts and track confirmed gifts separately',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const expected={'THANK-YOU':60,PENDANTS:48,WOVEN:40,'CLUB-BAND':40,'LOVE-VB':56,STICKERS:424,
  FRIENDSHIP:96,STRIPED:48,BOHO:88,BRAIDED:60,ROLL:500};
 const products=async()=>(await f.call('web','/api/committee/store/products')).products.filter(p=>p.giftGroup);
 const gifts=await products();
 assert.equal(gifts.length,11);
 for(const p of gifts){
  const n=expected[p.sku.slice(5)];
  assert.equal(p.receipt.received,n);
  assert.equal((p.receipt.sources||[p.receipt]).reduce((sum,r)=>sum+r.packs*r.unitsPerPack,0),n);
  assert.equal(p.onHand,p.receipt.untracked?null:n);
  assert.equal(p.variants[0].stock,p.onHand);
 }
 const clip=gifts.find(p=>p.sku==='GIFT-THANK-YOU');
 const user=await join(f,'clip.member','1991-01-02');
 const item={productId:clip.id,variant:clip.name,amount:10};
 const order=(await f.call(user,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[item,item]},201)).order;
 const change=status=>f.call('web','/api/committee/store/orders','POST',{id:order.id,status});
 const stock=async()=>(await products()).find(p=>p.id===clip.id).onHand;
 assert.equal(await stock(),60);
 await change('confirmed');
 assert.equal(await stock(),58);
 // Simulate an older store with one supplier pack, unlimited stock and a custom count.
 f.sql.exec(`DELETE FROM store_settings WHERE key='demo_v11_receipts';
  UPDATE store_products SET variants_json=json_set(variants_json,'$[0].stock',20) WHERE sku='GIFT-THANK-YOU';
  UPDATE store_products SET variants_json=json_set(variants_json,'$[0].stock',NULL) WHERE sku='GIFT-PENDANTS';
  UPDATE store_products SET variants_json=json_set(variants_json,'$[0].stock',1) WHERE sku='GIFT-LOVE-VB';`);
 await ensureStore({...f.env},f.env.DB);
 const updated=await products();
 assert.equal(await stock(),58);
 assert.equal(updated.find(p=>p.sku==='GIFT-PENDANTS').onHand,48);
 const single=updated.find(p=>p.sku==='GIFT-LOVE-VB');
 assert.equal(single.onHand,1);
 const duplicate={productId:single.id,variant:single.name,amount:10};
 await f.call(user,'/api/store/quote','POST',{items:[duplicate,duplicate]},409);
 const report=await f.call('web','/api/committee/store/report');
 assert.equal(report.stock.stallReceived,960);
 assert.equal(report.stock.stallOnHand,960-2-55);
 await change('cancelled');
 assert.equal(await stock(),60);
});

test('volleyball gifts preserve edits, keep the roll staff-only and offer a variable sticker bundle',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 f.env.SANDY_FOUNDING_MEMBERS='enabled';
 const shop=await f.call(null,'/api/store');
 const gifts=shop.products.filter(p=>p.giftGroup);
 assert.equal(gifts.length,10);
 assert.equal(gifts.filter(p=>p.stallFree).length,1);
 assert.equal(new Set(gifts.map(p=>p.photoUrl)).size,10);
 assert.ok(!shop.products.some(p=>['GIFT-INFINITY','GIFT-TIGER'].includes(p.sku)));
 const allowed=readFileSync(new URL('../.assetsignore',import.meta.url),'utf8').split(/\r?\n/);
 for(const p of gifts){
  assert.ok(p.demo&&!p.receipt&&!p.photoIsDemo);
  assert.ok(!/Temu/i.test(p.photoAlt));
  assert.equal(p.kind,p.stallFree?'merch':'donation');
  assert.ok(p.photoUrl.startsWith('/assets/store-gifts/'));
  assert.ok(PUBLIC_FILES.includes(p.photoUrl.slice(1))&&allowed.includes('!'+p.photoUrl));
  const image=readFileSync(new URL('..'+p.photoUrl,import.meta.url));
  assert.equal(image.toString('ascii',8,12),'WEBP');
 }
 const user=await join(f,'stall.member','1990-'+thisMonth+'-12');
 const quote=p=>({items:[{productId:p.id,variant:p.variants[0].label,amount:12}]});
 const choice=gifts.find(p=>p.sku==='GIFT-WOVEN');
 const q=await f.call(user,'/api/store/quote','POST',quote(choice));
 assert.equal(q.total,1200);
 assert.equal(q.lines[0].kind,'donation');
 const band=gifts.find(p=>p.sku==='GIFT-CLUB-BAND');
 assert.ok(band.volunteerOnly&&band.stallFree&&band.price===0);
 assert.match(band.description,/at least 8 approved/);
 assert.ok(!choice.volunteerOnly);
 await f.call(user,'/api/store/quote','POST',quote(band),409);
 await f.call(user,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:[{productId:band.id,variant:band.name,qty:1}]},409);
 const privateRoll=async()=>(await f.call('web','/api/committee/store/products')).products.find(p=>p.sku==='GIFT-ROLL');
 const roll=await privateRoll();
 assert.ok(roll.receipt.untracked&&roll.price===0&&roll.memberPrice===null);
 assert.doesNotMatch(JSON.stringify(shop),/GIFT-ROLL|Mini volleyball stickers|club-roll\.webp/);
 assert.ok(!(await f.call(user,'/api/store')).products.some(p=>p.id===roll.id));
 await f.call(user,'/api/store/quote','POST',quote(roll),409);
 await f.call(user,'/api/store/orders','POST',{...quote(roll),collection:'Dunwich',acknowledge:true},409);
 const bundle=gifts.find(p=>p.perChild);
 assert.equal(bundle.onHand,424);
 assert.equal(bundle.photoUrl,'/assets/store-gifts/club-stickers.webp');
 assert.equal(gifts.filter(p=>!p.stallFree&&!p.perChild).reduce((n,p)=>n+p.onHand,0),496);
 const line=(p,qty,amount=10)=>({...quote(p).items[0],qty,amount});
 const check=(items,status=200)=>f.call(user,'/api/store/quote','POST',{items},status);
 assert.equal((await check([line(bundle,1)])).total,1000);
 for(const p of [choice,bundle]){
  await check([line(p,1,9.99)],400);
  await check([line(p,11)],400);
  await check([line(p,0)],400);
  await check([line(p,1.5)],400);
  await check([line(p,6),line(p,5,20)],400);
 }
 const bulk=[line(bundle,10),line(choice,10,15)];
 const combo=await check(bulk);
 assert.equal(combo.total,16000);
 assert.equal(combo.lines[0].qty,10);
 const comboOrder=(await f.call(user,'/api/store/orders','POST',{collection:'Dunwich',acknowledge:true,items:bulk},201)).order;
 for(const [status,used] of [['confirmed',10],['cancelled',0]]){
  await f.call('web','/api/committee/store/orders','POST',{id:comboOrder.id,status});
  const after=(await f.call(null,'/api/store')).products;
  assert.equal(after.find(x=>x.id===choice.id).onHand,choice.onHand-used);
  assert.equal(after.find(x=>x.id===bundle.id).onHand,424-used);
  assert.equal((await privateRoll()).onHand,null);
 }
 f.sql.exec(`DELETE FROM store_settings WHERE key IN ('demo_v9_stall','demo_v10_volunteer_band','demo_v13_sticker_bundle');
  UPDATE store_products SET kind='donation',price_cents=1000,variants_json=json_set(variants_json,'$[0].stock',NULL) WHERE sku='GIFT-CLUB-BAND';
  DELETE FROM store_products WHERE sku='GIFT-STICKERS';
  INSERT INTO store_products(id,sku,name,kind,status,demo,variants_json,created_utc,updated_utc) VALUES
  ('legacy-art','GIFT-LINE-ART','Art','donation','active',1,'[{"label":"Art","stock":200}]','x','x'),
  ('legacy-game','GIFT-GAME-TIME','Game','donation','active',1,'[{"label":"Game","stock":207}]','x','x'),
  ('legacy-pack','COMM-STICKERS','Pack','merch','active',1,'[{"label":"Pack","stock":50}]','x','x');
  INSERT INTO store_products(id,sku,name,kind,status,demo,created_utc,updated_utc) VALUES('old-single','GIFT-INFINITY','Old bracelet','donation','active',1,'x','x');`);
 f.sql.exec("DELETE FROM store_settings WHERE key='demo_v8_gifts'; DELETE FROM store_products WHERE sku='GIFT-ROLL'; UPDATE store_products SET photo='custom',price_cents=1500 WHERE sku='GIFT-WOVEN'; UPDATE store_products SET demo=0 WHERE sku='GIFT-PENDANTS'");
 await ensureStore({...f.env},f.env.DB);
 const updated=(await f.call(null,'/api/store')).products;
 assert.equal(updated.filter(p=>p.stallFree&&p.price===0).length,1);
 assert.ok(!updated.some(p=>p.id.startsWith('legacy-')));
 assert.equal(updated.find(p=>p.sku==='GIFT-STICKERS').onHand,407);
 assert.equal(JSON.parse(f.sql.prepare("SELECT variants_json FROM store_products WHERE sku='GIFT-CLUB-BAND'").get().variants_json)[0].stock,40);
 assert.ok(!updated.some(p=>p.id==='old-single'));
 const edited=updated.find(p=>p.id===choice.id);
 assert.equal(edited.price,1500);
 assert.ok(!edited.photoFrame&&edited.photoUrl.startsWith('/api/store/photo/'));
 assert.ok(!updated.some(p=>p.sku==='GIFT-ROLL'));
 assert.equal((await privateRoll()).onHand,null);
 assert.equal(updated.find(p=>p.sku==='GIFT-PENDANTS').photoUrl,null);
});

test('the retired demo postcard set stays off the shelf when an older store is reopened',async t=>{
 const f=fixture(t,{});
 await f.call(null,'/api/store');
 f.sql.exec(`DELETE FROM store_settings WHERE key='demo_v17_retire_postcards';
  INSERT INTO store_products(id,sku,name,kind,status,demo,created_utc,updated_utc)
  VALUES('old-cards','COMM-POSTCARDS','Three towns postcard set','merch','active',1,'x','x');`);
 await ensureStore({...f.env},f.env.DB);
 assert.equal(f.sql.prepare("SELECT status FROM store_products WHERE id='old-cards'").get().status,'archived');
 assert.ok(!(await f.call(null,'/api/store')).products.some(p=>p.sku==='COMM-POSTCARDS'));
});

test('AI concept images apply only to demo SKUs and uploaded photos win',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});
 const shop=await f.call(null,'/api/store'),tee=shop.products.find(p=>p.sku==='APP-TEE-FOUND');
 const concepts=shop.products.filter(p=>!p.giftGroup);
 assert.equal(concepts.length,17);
 assert.ok(!shop.products.some(p=>p.sku==='COMM-POSTCARDS'));
 assert.ok(concepts.every(p=>p.photoUrl?.startsWith('/assets/store-demo/')&&p.photoIsDemo));
 f.sql.prepare("UPDATE store_products SET photo='uploaded-photo' WHERE id=?").run(tee.id);
 f.sql.exec("UPDATE store_products SET demo=0 WHERE sku='APP-HOODIE'");
 const products=(await f.call(null,'/api/store')).products;
 assert.equal(products.find(p=>p.id===tee.id).photoIsDemo,false);
 assert.match(products.find(p=>p.id===tee.id).photoUrl,/^\/api\/store\/photo\//);
 assert.equal(products.find(p=>p.sku==='APP-HOODIE').photoUrl,null);
});

test('the clubhouse campaign replaces the public junior fund without relabelling earlier requests',async t=>{
 const f=fixture(t,{actors:[['web','webmaster']]});await f.call(null,'/api/store');
 f.sql.exec("DELETE FROM store_settings WHERE key='demo_v7_clubhouse_fund'; DELETE FROM store_products WHERE sku='DON-CLUBHOUSE';");
 f.sql.prepare("INSERT INTO store_products(id,sku,name,kind,category,status,demo,variants_json,created_utc,updated_utc) VALUES('original-junior','DON-JUNIOR','Donate to the junior kit fund','donation','Donations','active',1,?,'x','x')").run('[{"label":"Junior kit","stock":null}]');
 f.sql.prepare("INSERT INTO store_orders(id,number,lines_json,created_utc,updated_utc) VALUES('old-request',1001,?,'x','x')").run('[{"productId":"original-junior","name":"Donate to the junior kit fund","variant":"Junior kit","kind":"donation","line":2500}]');
 const before=f.sql.prepare("SELECT lines_json FROM store_orders WHERE id='old-request'").get().lines_json;
 await ensureStore({...f.env},f.env.DB);
 const products=(await f.call(null,'/api/store')).products;
 assert.ok(!products.some(p=>p.sku==='DON-JUNIOR'));
 const fund=products.find(p=>p.sku==='DON-CLUBHOUSE');assert.match(fund.name,/A\/C.*clubhouse/);assert.match(fund.photoUrl,/container-clubhouse/);
 assert.equal(f.sql.prepare("SELECT status FROM store_products WHERE id='original-junior'").get().status,'archived');
 assert.equal(f.sql.prepare("SELECT lines_json FROM store_orders WHERE id='old-request'").get().lines_json,before);
 await ensureStore({...f.env},f.env.DB);
 assert.equal(f.sql.prepare("SELECT count(*) AS n FROM store_products WHERE sku='DON-CLUBHOUSE'").get().n,1);
});
