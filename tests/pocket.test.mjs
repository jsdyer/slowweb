import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {opening,buildIssue,bytes,clock} from '../web/pocket-freenet/editor.mjs';
const get=file=>fs.readFileSync('web/pocket-freenet/'+file,'utf8');
const data=JSON.parse(get('issue-2026-12-14.json'));
const defaults=opening(data);
test('HTML demo and text match the saved issue and outbound departures',()=>{
 const x=buildIssue(data,defaults);
 assert.equal(x.html,get('issue.html'));assert.equal(bytes(x.plain),500);
 assert.match(x.plain,/07:30  07:45  08:00  08:15 AT/);
 assert.match(x.plain,/Hand in My Pocket/);assert.equal(clock(88200),'24:30');
 assert.equal(buildIssue(data,{...defaults,transit:false}).plain.includes('Ferry'),false);
});
test('Every preset and dated song works, with no implied transit for other cities',()=>{
 for(const [city,item] of data.cities.entries())for(const [track,row] of data.chart.entries()){
  const x=buildIssue(data,{...defaults,city,track});
  assert.ok(x.plain.includes(item.town));assert.ok(x.plain.includes(row[1]));
  assert.equal(x.plain.includes('Ferry'),!!item.board);
 }
});
test('UTF-8 sizes and escaping of custom editions',()=>{
 const x=buildIssue(data,{...defaults,note:'<img onerror="hello">',name:'Québec',customWeather:'Cloudy',customBoard:'Market'});
 assert.ok(!x.html.includes('<img'));assert.ok(x.html.includes('&lt;img'));
 assert.equal(bytes(x.html),Buffer.byteLength(x.html));assert.ok(!x.plain.includes('Stanfield'));
 assert.ok(!x.plain.includes('Alderney'));assert.ok(x.plain.includes('Market'));
});
