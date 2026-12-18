// Demo catalogue for the Sandy Sports working demo store. Every item is marked DEMO.
// December 2026 deliveries. Units are individual gifts, including one cord per pendant.
// The 24-part necklace kits make 12 complete necklaces each.
const receipt=(day,packs,unitsPerPack)=>({day,packs,unitsPerPack,received:packs*unitsPerPack});
const stickerPacks=[receipt(17,4,56),receipt(17,4,50)];
const looseCount=stickerPacks.reduce((sum,r)=>sum+r.received,0);
export const GIFT_RECEIPTS={
 'GIFT-STICKERS':{day:17,sources:stickerPacks,received:looseCount,perChild:true},
 'GIFT-THANK-YOU':receipt(17,3,20),
 'GIFT-PENDANTS':receipt(10,4,12),
 'GIFT-WOVEN':receipt(10,1,40),
 'GIFT-CLUB-BAND':receipt(10,1,40),
 'GIFT-LOVE-VB':receipt(17,2,28),
 'GIFT-FRIENDSHIP':receipt(17,1,96),
 'GIFT-STRIPED':receipt(10,1,48),
 'GIFT-BOHO':receipt(17,1,88),
 'GIFT-BRAIDED':receipt(10,1,60),
 'GIFT-ROLL':{...receipt(17,1,500),untracked:true}
};
const gifts=[
 ['thank-you','Thank-you volleyball clip','Keychains',10,'One blue, white and yellow volleyball with a heart that reads “Thank You” and a gold-tone clasp.'],
 ['pendants','Stone pendant necklace','Necklaces',10,'One faceted pendant with a black cord. Colours vary. The photo shows the pendants without their cords.'],
 ['love-vb','I love volleyball keyring','Keychains',10,'One clip-on keyring for your sports bag. Designs include a striped player, silhouettes and “Game On”. Sizes vary by design.'],
 ['woven','Rainbow braid','Bracelets',10,'One adjustable woven bracelet with bright, multicoloured threads.'],
 ['club-band','Straddie club wristband','Bracelets',0,'Registered member volunteers can collect one free wristband after at least 8 approved volunteer hours in total. The bands read “STRADDIE SAND SPORTS CLUB”. The photo shows sample lettering.'],
 ['stickers','Volleyball sticker bundle','Stickers',10,'Donate $10 or more for a family sticker bundle. Let the kids choose their designs at the stall.'],
 ['friendship','Friendship beads','Bracelets',10,'One fluorescent beaded bracelet with a word such as LOVE, LUCKY or BRAVE.'],
 ['striped','Striped wristband','Bracelets',10,'One stretchy band with a mix of colourful stripes.'],
 ['boho','Mixed bead bracelet','Bracelets',10,'One bracelet from a mix of beaded and woven designs. Colours and charms vary.'],
 ['braided','Braided charm bracelet','Bracelets',10,'One dark cord or bead bracelet with a decorative centrepiece. Designs vary.'],
 ['roll','Mini volleyball stickers','Stickers',0,'Volunteers can hand these out at their discretion. No stock count needed.']
];
// Keep the coin and the products in the same frame. Estimates refer to these samples only.
const clubPhotos={
 stickers:['club-stickers','A selection of our volleyball stickers around an Australian 50c coin. Designs vary.'],
 roll:['club-roll','A strip of round volleyball stickers beside an Australian 50c coin'],
 'thank-you':['club-clips','Six volleyball clips with heart tags around an Australian 50c coin'],
 pendants:['club-pendants','Six coloured pendants around an Australian 50c coin, with the dark blue one on the right'],
 'love-vb':['club-keyrings','Five assorted volleyball keyrings around an Australian 50c coin, with the striped disc on the left']
};
const sizesMM={
 'thank-you':{width:14,height:14,shape:'circle',estimate:true,label:'Volleyball without clasp'},
 pendants:{height:43,shape:'length',estimate:true,label:'Dark blue pendant, tip to loop'},
 'love-vb':{width:30,height:30,shape:'circle',estimate:true,label:'Striped disc without clip'},
 roll:{width:25,height:25,shape:'circle',label:'Round sticker'}
};
export const GIFT_IMAGES=Object.fromEntries(gifts.map(([key,name,group])=>['GIFT-'+key.toUpperCase(),{
 src:'/assets/store-gifts/'+(clubPhotos[key]?.[0]||key)+'.webp',alt:clubPhotos[key]?.[1]||name,group,
 frame:clubPhotos[key]?'club':['woven','club-band','striped','braided'].includes(key)?'pack':undefined,size:sizesMM[key]
}]));
// AUD planning prices allow for short-run branded production, estimated landed costs and fundraising.
// Costs are allowances, not supplier quotes or actual purchases. No payment is taken.
const v=(labels,stock)=>labels.map(label=>({label,stock}));
const sizes=['XS','S','M','L','XL','2XL'],kids=['Kids 4','Kids 6','Kids 8','Kids 10','Kids 12','Kids 14'];
export const DEMO_PRODUCTS=[
 ...gifts.map(([key,name,,price,description])=>{
  const sku='GIFT-'+key.toUpperCase();
  return {sku,name,category:'Beach volleyball',kind:price?'donation':'merch',price,member:null,cost:null,
   variants:[{label:name,stock:GIFT_RECEIPTS[sku].untracked?null:GIFT_RECEIPTS[sku].received}],description};
 }),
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
 // Event tickets: none. Real events are added by the committee when they are confirmed.
 // Donations
 {sku:'DON-COURTS',name:'Donate to the courts and lights fund',category:'Donations',kind:'donation',price:20,member:null,cost:null,variants:[{label:'Courts and lights',stock:null}],description:'We’re seeking support from residents, visitors and government to assess the need for sand courts and the size of the community they would serve. We’ll estimate how many people would play and how often, then identify suitable land and the permits needed for one or more locations.'},
 {sku:'DON-SCREEN',name:'Donate to the outdoor screen fund',category:'Donations',kind:'donation',price:20,member:null,cost:null,variants:[{label:'Outdoor screen',stock:null}],description:'For local films and live finals, we’d start with 144 panels for an 8 × 4.5 m screen. Panels alone would cost about $35,100 to $50,100. We’ll seek grants and sponsors for delivery, setup and larger screens.'},
 {sku:'DON-CLUBHOUSE',name:'40ft expandable A/C clubhouse component fund',category:'Donations',kind:'donation',price:25,member:null,cost:null,variants:[{label:'40ft expandable clubhouse',stock:null}],description:'A place to lock up the nets, hold a team meeting and catch up after a game. Our proposed 40 ft air-conditioned clubhouse unfolds to nearly three times its travel footprint, with space for a members’ café, bar and club shop.'}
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
