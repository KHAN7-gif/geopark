import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {labuanClockLabel} from '../dist/labuan-clock.mjs';

test('Panorama shows local Labuan time and date at the midnight rollover',()=>{
 assert.match(labuanClockLabel(new Date('2026-12-04T15:59:00Z')),/^23:59 MYT · 4 .*2026$/);
 assert.match(labuanClockLabel(new Date('2026-12-04T16:00:00Z')),/^00:00 MYT · 5 .*2026$/);
});
test('Panorama clock stands alone and prayer playback and settings are absent',()=>{
 const dist=new URL('../dist/',import.meta.url);
 for(const file of ['index.html','app.js','pl-panorama.css']){
  const source=readFileSync(new URL(file,dist),'utf8');
  assert.doesNotMatch(source,/e.solat|annur-azan|annurAzan|plPrayerSettings|plNextPrayer|uji-azan/i);
 }
 for(const asset of ['annur-azan.mjs','audio/azan-masjidil-haram.mp3','audio/azan-subuh-malmo.mp3']){
  assert.equal(existsSync(new URL(asset,dist)),false);
 }
 assert.match(readFileSync(new URL('index.html',dist),'utf8'),/<time id="plLabuanClock"/);
});
