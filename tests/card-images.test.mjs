// Owner rule: every card on the key pages shows its own image, on top of the card,
// and every page hero carries a real image rather than a plain gradient banner.
// Every image a public page references must exist on disk and be a reviewed public
// file, so it cannot 404 once deployed.
// Live check after a deploy: node tools/check-live-images.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {PUBLIC_FILES} from '../worker/public-assets.mjs';
const root=new URL('..',import.meta.url).pathname;
// Flag football has one page (1 Dec 2026): the old pathway page forwards to the sport guide, which now holds its cards.
const FIRST_KEY_PAGES=['index','facilities','film-club','sport-flag-football','programme','join','places','clubhouse','committee','members'];
// 26 Nov 2026: every card on every public page now has an image (new images only went on
// cards that had none). The gallery page is a gallery, not a card page.
const KEY_PAGES=[...new Set([...FIRST_KEY_PAGES,...PUBLIC_FILES.filter(f=>f.endsWith('.html')&&f!=='image-gallery.html').map(f=>f.replace(/\.html$/,'')).filter(p=>readFileSync(join(root,p+'.html'),'utf8').includes('<article class="card'))])];
const SPORT_PAGES=PUBLIC_FILES.filter(f=>/^sport-[\w-]+\.html$/.test(f));
const HERO_PAGES=PUBLIC_FILES.filter(f=>f.endsWith('.html')).filter(f=>readFileSync(join(root,f),'utf8').includes('class="page-hero'));
const read=p=>readFileSync(join(root,p),'utf8');

test('every card on the key pages has an image on top',()=>{
 for(const p of KEY_PAGES){
  const html=read(p+'.html');
  const cards=[...html.matchAll(/<article class="card([^"]*)">([\s\S]*?)<\/article>/g)];
  assert.ok(cards.length>0,`${p}.html has no cards`);
  for(const [,cls,body] of cards){
   const title=(body.match(/<h3>(?:<a [^>]*>)?([^<]*)/)||[])[1]||'(untitled)';
   assert.match(body,/^<img src="\/assets\/[\w.-]+\.(?:webp|png|jpe?g)"[^>]* alt="[^"]{12,}"/,`${p}.html card "${title}" has no image as its first child`);
   if(cls.includes('card-link'))assert.match(body,/class="card-cue"/,`${p}.html card "${title}" lost its card cue`);
  }
 }
});

test('no page hero is an image-less gradient banner',()=>{
 assert.ok(HERO_PAGES.length>=40);
 for(const f of HERO_PAGES){
  const html=read(f);
  assert.ok(!html.includes('page-hero no-image'),`${f} hero has no image`);
  for(const m of html.matchAll(/<section class="page-hero">(<img [^>]*>)?/g))assert.ok(m[1],`${f} hero has no image`);
 }
});

test('every referenced image exists and is a public file (no 404s)',()=>{
 const pub=new Set(PUBLIC_FILES);
 let n=0;
 for(const f of PUBLIC_FILES.filter(x=>x.endsWith('.html'))){
  for(const m of read(f).matchAll(/["'(]\/(assets\/[\w.-]+\.(?:webp|png|jpe?g|gif|avif))/gi)){
   n++;
   assert.ok(existsSync(join(root,m[1])),`${f} references missing ${m[1]}`);
   assert.ok(pub.has(m[1]),`${f} references ${m[1]} which is not in PUBLIC_FILES so it would 404`);
  }
 }
 assert.ok(n>100,'expected over 100 image references across the site');
});

test('every sport page explains how it is played and its equipment, with a source and a survey link',()=>{
 assert.equal(SPORT_PAGES.length,21);
 for(const f of SPORT_PAGES){
  const html=read(f),slug=f.slice(6,-5);
  assert.match(html,/<h2>How it's played<\/h2>/,f+' has no How it\'s played section');
  assert.ok(html.includes('<dt>Key rules</dt>'),f+' rules miss Key rules');
  assert.ok((html.match(/<dt>/g)||[]).length>=5,f+' needs team size, scoring or format, length, space and key rules');
  assert.match(html,/<p class="rules-format( tbc)?"><strong>(Official format: [^<]+|Our own version, to be worked out)<\/strong>/,f+' does not say whether its format is official or to be confirmed');
  assert.match(html,/<p class="rules-source">Source: <a href="https:\/\/[^"]+"/,f+' has no official rules source link');
  assert.match(html,/<h2>Equipment<\/h2>/,f+' has no Equipment section');
  assert.ok(html.includes('<h3>The club provides</h3>')&&html.includes('<h3>Players bring</h3>'),f+' equipment lists missing');
  assert.ok(html.includes('<img src="/assets/equip-'+slug+'.webp" alt="Concept image of '),f+' has no own equipment concept image');
  assert.match(html,/<figcaption>Concept image\./,f+' equipment image is not labelled as a concept');
  assert.match(html,/<h2>Kids and teens<\/h2>/,f+' has no juniors and youth pathway');
  assert.match(html,/<strong>Junior friendly format<\/strong>\. [^<]+<\/p><p class="rules-source">Source: <a href="https:|<strong>Kid-friendly version: to be worked out<\/strong>/,f+' junior format must cite a source or say club format, to be confirmed');
  assert.ok(html.includes("We're writing the club's child safe policy now."),f+' must say the child safe policy is being developed');
  assert.match(html,/<h3><a href="\/sports\.html#survey">Sports interest survey<\/a><\/h3>/,f+' has no whole card survey link');
 }
 assert.match(read('index.html'),/<h3><a href="\/sports\.html#survey">Sports interest survey<\/a><\/h3>/,'home page has no survey card');
});
