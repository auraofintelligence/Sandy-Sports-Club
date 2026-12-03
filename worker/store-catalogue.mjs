// Demo catalogue for the Sandy Sports working demo store. Every item is marked DEMO.
// AUD planning prices allow for short-run branded production, estimated landed costs and fundraising.
// Costs are allowances, not supplier quotes or actual purchases. No payment is taken.
const v=(labels,stock)=>labels.map(label=>({label,stock}));
const sizes=['XS','S','M','L','XL','2XL'],kids=['Kids 4','Kids 6','Kids 8','Kids 10','Kids 12','Kids 14'];
export const DEMO_PRODUCTS=[
 // Apparel
 {sku:'APP-TEE-FOUND',name:'Founding Member tee',category:'Apparel',kind:'merch',price:65,member:60,cost:32,variants:v(sizes,12),description:'Organic cotton tee with the founding-year print. Every founding member gets one discount code at launch.'},
 {sku:'APP-RASH-ADULT',name:'Sandy rash vest (UPF 50+)',category:'Apparel',kind:'merch',price:95,member:85,cost:45,variants:v(sizes,8),description:'Long-sleeve sun protection for long days on the sand.'},
 {sku:'APP-RASH-KIDS',name:'Kids rash vest (UPF 50+)',category:'Apparel',kind:'merch',price:80,member:70,cost:36,variants:v(kids,8),description:'Junior sizes for come-and-try days and holiday clinics.'},
 {sku:'APP-SINGLET',name:'Training singlet',category:'Apparel',kind:'merch',price:65,member:60,cost:30,variants:v(sizes,10),description:'Lightweight mesh singlet in club colours.'},
 {sku:'APP-HOODIE',name:'"I ❤ Sandy Sports" hoodie',category:'Apparel',kind:'merch',price:125,member:115,cost:65,variants:v(sizes,6),description:'Heavyweight hoodie for winter sunset sessions. Say it loud.'},
 {sku:'APP-TEE-MOZZIE',name:'Minjerribah Mozzie tee',category:'Apparel',kind:'merch',price:65,member:60,cost:32,variants:v([...kids,...sizes],8),description:'Mozzie the club mascot, front and centre. Kids and adult sizes, so the whole family can match.'},
 {sku:'APP-BUCKET',name:'Bucket hat',category:'Headwear',kind:'merch',price:55,member:50,cost:24,variants:v(['S/M','L/XL'],15),description:'Wide brim, quick dry, packs flat.'},
 {sku:'APP-TRUCKER',name:'Trucker cap',category:'Headwear',kind:'merch',price:50,member:45,cost:22,variants:v(['One size'],20),description:'Embroidered Sandy Sports logo, mesh back.'},
 {sku:'APP-VISOR',name:'Court visor',category:'Headwear',kind:'merch',price:45,member:40,cost:18,variants:v(['One size'],18),description:'Keeps the sun out without trapping heat.'},
 // Club gear: branded lifestyle items only. Sports equipment is left to local stockists (Straddie Super Sports).
 {sku:'GEAR-BOTTLE',name:'Insulated drink bottle',category:'Club gear',kind:'merch',price:60,member:55,cost:28,variants:v(['750 ml'],20),description:'Stainless, keeps water cold all session. Refill, not single-use.'},
 {sku:'GEAR-TOWEL',name:'Sand-free beach towel',category:'Club gear',kind:'merch',price:75,member:70,cost:36,variants:v(['Large'],10),description:'Sand shakes straight off.'},
 // Film Club
 {sku:'FILM-TEE',name:'"Screen on the sand" Film Club tee',category:'Film Club',kind:'merch',price:65,member:60,cost:32,variants:v(sizes,8),description:'For the crew behind the outdoor cinema nights.'},
 {sku:'FILM-TOTE',name:'Film Club tote bag',category:'Film Club',kind:'merch',price:40,member:35,cost:16,variants:v(['Canvas'],15),description:'Carries a picnic rug, popcorn and a camera.'},
 {sku:'FILM-PINS',name:'Enamel pin set',category:'Film Club',kind:'merch',price:35,member:30,cost:12,variants:v(['Set of 3'],25),description:'Clapperboard, volleyball and outdoor screen pins.'},
 // Community
 {sku:'COMM-STICKERS',name:'Sticker pack',category:'Community',kind:'merch',price:15,member:12,cost:5,variants:v(['Pack of 6'],50),description:'Weatherproof stickers for boards, bottles and eskies.'},
 {sku:'COMM-POSTCARDS',name:'Three towns postcard set',category:'Community',kind:'merch',price:20,member:18,cost:7,variants:v(['Set of 3'],30),description:'Dunwich, Amity Point and Point Lookout.'},
 // Event tickets: none. Real events are added by the committee when they are confirmed.
 // Donations
 {sku:'DON-COURTS',name:'Donate to the courts and lights fund',category:'Donations',kind:'donation',price:20,member:null,cost:null,variants:[{label:'Courts and lights',stock:null}],description:'Help build lit sand courts across the three towns.'},
 {sku:'DON-SCREEN',name:'Donate to the outdoor screen fund',category:'Donations',kind:'donation',price:20,member:null,cost:null,variants:[{label:'Outdoor screen',stock:null}],description:'Help buy modular LED panels for cinema nights and live sport.'},
 {sku:'DON-CLUBHOUSE',name:'40ft expandable A/C clubhouse component fund',category:'Donations',kind:'donation',price:25,member:null,cost:null,variants:[{label:'40ft expandable clubhouse',stock:null}],description:'Help fund a China-made 40ft double-wing expandable prefab with air conditioning. Fit-out: one equipment store, one office/meeting room, plus a members bar/café and merch shop in the kitchen/living area. Proposed only; supplier, site, final design and landed cost are to be confirmed.'}
];
// Sports equipment removed from the demo store on 28 Nov 2026 so the club does not compete with local stockists.
export const RETIRED_DEMO_TICKETS=['TIX-CINEMA-1','TIX-SUNSET-VB','TIX-COME-TRY'];
export const RETIRED_DEMO_SKUS=['GEAR-VB-BALL','GEAR-VB-NET','GEAR-FLAG-SET','GEAR-CRICKET','GEAR-DISC'];

// Match all three old financial fields before refreshing an existing demo item; preserve staff edits.
export const PREVIOUS_DEMO_PRICES={
 "APP-TEE-FOUND": [
  35,
  30,
  14
 ],
 "APP-RASH-ADULT": [
  55,
  48,
  22
 ],
 "APP-RASH-KIDS": [
  40,
  35,
  16
 ],
 "APP-SINGLET": [
  38,
  32,
  13
 ],
 "APP-HOODIE": [
  79,
  69,
  33
 ],
 "APP-TEE-MOZZIE": [
  30,
  25,
  12
 ],
 "APP-BUCKET": [
  32,
  28,
  11
 ],
 "APP-TRUCKER": [
  30,
  26,
  10
 ],
 "APP-VISOR": [
  25,
  22,
  8
 ],
 "GEAR-BOTTLE": [
  35,
  30,
  13
 ],
 "GEAR-TOWEL": [
  45,
  39,
  17
 ],
 "FILM-TEE": [
  35,
  30,
  14
 ],
 "FILM-TOTE": [
  22,
  19,
  7
 ],
 "FILM-PINS": [
  18,
  15,
  5
 ],
 "COMM-STICKERS": [
  8,
  6,
  2
 ],
 "COMM-POSTCARDS": [
  12,
  10,
  3
 ]
};

// Public concept images are a fallback for demo SKUs only. Uploaded product photos take precedence.
export const DEMO_IMAGES=Object.freeze({
 "APP-TEE-FOUND": {
  "src": "/assets/store-demo/founding-tee.webp",
  "alt": "AI demo concept: founding tee"
 },
 "APP-RASH-ADULT": {
  "src": "/assets/store-demo/adult-rash-vest.webp",
  "alt": "AI demo concept: adult rash vest"
 },
 "APP-RASH-KIDS": {
  "src": "/assets/store-demo/kids-rash-vest.webp",
  "alt": "AI demo concept: kids rash vest"
 },
 "APP-SINGLET": {
  "src": "/assets/store-demo/training-singlet.webp",
  "alt": "AI demo concept: training singlet"
 },
 "APP-HOODIE": {
  "src": "/assets/store-demo/sandy-hoodie.webp",
  "alt": "AI demo concept: sandy hoodie"
 },
 "APP-TEE-MOZZIE": {
  "src": "/assets/store-demo/mozzie-tee.webp",
  "alt": "AI demo concept: mozzie tee"
 },
 "APP-BUCKET": {
  "src": "/assets/store-demo/bucket-hat.webp",
  "alt": "AI demo concept: bucket hat"
 },
 "APP-TRUCKER": {
  "src": "/assets/store-demo/trucker-cap.webp",
  "alt": "AI demo concept: trucker cap"
 },
 "APP-VISOR": {
  "src": "/assets/store-demo/court-visor.webp",
  "alt": "AI demo concept: court visor"
 },
 "GEAR-BOTTLE": {
  "src": "/assets/store-demo/drink-bottle.webp",
  "alt": "AI demo concept: drink bottle"
 },
 "GEAR-TOWEL": {
  "src": "/assets/store-demo/beach-towel.webp",
  "alt": "AI demo concept: beach towel"
 },
 "FILM-TEE": {
  "src": "/assets/store-demo/film-club-tee.webp",
  "alt": "AI demo concept: film club tee"
 },
 "FILM-TOTE": {
  "src": "/assets/store-demo/film-club-tote.webp",
  "alt": "AI demo concept: film club tote"
 },
 "FILM-PINS": {
  "src": "/assets/store-demo/enamel-pin-set.webp",
  "alt": "AI demo concept: enamel pin set"
 },
 "COMM-STICKERS": {
  "src": "/assets/store-demo/sticker-pack.webp",
  "alt": "AI demo concept: sticker pack"
 },
 "COMM-POSTCARDS": {
  "src": "/assets/store-demo/three-towns-postcards.webp",
  "alt": "AI demo concept: three towns postcards"
 },
 "DON-COURTS": {
  "src": "/assets/store-demo/courts-fund.webp",
  "alt": "AI demo concept: courts fund"
 },
 "DON-SCREEN": {
  "src": "/assets/store-demo/screen-fund.webp",
  "alt": "AI demo concept: screen fund"
 },
 "DON-CLUBHOUSE": {
  "src": "/assets/store-demo/container-clubhouse-40ft-members.webp",
  "alt": "AI fit-out concept based on the selected 40ft expandable prefab: members bar/café, merch shop, equipment store and office/meeting room"
 }
});
