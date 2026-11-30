import test from 'node:test';import assert from 'node:assert/strict';
import {islandDates,moonJde,seasonJde} from '../island-dates.js';
const utc=j=>new Date((j-2440587.5)*864e5-69e3).toISOString().slice(0,16);
test('moon and season maths match published times to the minute',()=>{
 assert.equal(utc(moonJde(297.5)),'2024-01-25T17:54');
 assert.equal(utc(moonJde(300)),'2024-04-08T18:21');
 assert.equal(utc(seasonJde(2024,0)),'2024-03-20T03:06');
 assert.equal(utc(seasonJde(2024,3)),'2024-12-21T09:20');
});
test('a month with no club events still has holidays, moons and seasons to plan around',()=>{
 const dec=islandDates('2026-12-01','2026-12-31'),has=(d,t)=>dec.some(x=>x.date===d&&x.title===t);
 assert.ok(has('2026-12-24','Full moon'));assert.ok(has('2026-12-22','Summer solstice'));
 assert.ok(has('2026-12-25','Christmas Day'));assert.ok(has('2026-12-28','Boxing Day holiday'));
 assert.ok(dec.some(x=>x.date==='2026-12-12'&&x.kind==='school'&&x.where==='qld'));
 assert.ok(!dec.some(x=>x.date==='2026-12-17'&&x.kind==='school'&&x.where==='nsw'));
 assert.ok(dec.some(x=>x.date==='2026-12-18'&&x.kind==='school'&&x.where==='nsw'));
 // NSW kids finish Thu 2 April 2026 and go back Wed 22 April, so the whole stretch is off.
 assert.ok(islandDates('2026-04-03','2026-04-03').some(x=>x.kind==='school'&&x.where==='nsw'));
 assert.ok(islandDates('2026-04-21','2026-04-21').some(x=>x.kind==='school'&&x.where==='nsw'));
 assert.ok(!islandDates('2026-04-22','2026-04-22').some(x=>x.kind==='school'&&x.where==='nsw'));
 const aug=islandDates('2026-08-01','2026-08-31');
 assert.ok(aug.some(x=>x.date==='2026-08-10'&&x.where==='local'),'Redlands Coast show holiday');
 const oct=islandDates('2026-10-01','2026-10-31');
 assert.ok(oct.some(x=>x.date==='2026-10-04'&&x.title==='NSW clocks go forward'));
});
