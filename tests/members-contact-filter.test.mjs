// Committee members list: filter by agreement to be contacted, shown as a column and counted in the summary.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../webmaster-members.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../webmaster-members.js',import.meta.url),'utf8');
test('members list can be filtered by contact agreement, combined with the blue tick filter',()=>{
 assert.match(html,/<select id="wm-contact"><option value="all">Everyone<\/option><option value="yes">Agreed to be contacted<\/option><option value="no">Not agreed to contact<\/option><\/select>/);
 assert.match(js,/c==='all'\|\|\(c==='yes'\)===!!m\.contactConsent/);
 assert.match(js,/'Mobile','Agreed to contact'/);
 assert.match(js,/\['Agreed to contact',count\(x=>x\.contactConsent\)\]/);
 assert.match(js,/for\(const id of \['wm-filter','wm-contact'\]\)/);
});
