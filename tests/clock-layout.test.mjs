import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CLOCK_LAYOUT} from '../dist/clock-layout.mjs';
import {PURUN_SITES,PURUN_PLACES,purunPoint} from '../dist/purun-layout.mjs';
import {buildPurunScene} from '../dist/purun-model.mjs';
import {landAt} from '../dist/marine-geometry.mjs';
test('clock entrance faces the mapped Tanjung Purun road with a safe approach outside the carriageway',async()=>{
 const roads=JSON.parse(await readFile(new URL('../dist/environment/game-roads.geojson',import.meta.url)));const road=roads.features.find(f=>f.properties.osm===CLOCK_LAYOUT.roadOSM);assert.ok(road);for(const p of CLOCK_LAYOUT.road)assert.ok(road.geometry.coordinates.some(q=>q[0]===p[0]&&q[1]===p[1]));const s=PURUN_SITES.find(s=>s.key==='clock');assert.deepEqual(s.centre,[115.2548312,5.2757129]);assert.deepEqual(s.u,CLOCK_LAYOUT.u);assert.deepEqual(s.v,CLOCK_LAYOUT.v);assert.ok(CLOCK_LAYOUT.roadDistance-CLOCK_LAYOUT.pathEnd>road.properties.width/2+1);
 const end=purunPoint(s,0,CLOCK_LAYOUT.pathEnd);assert.ok(end[1]>s.centre[1]);assert.ok(landAt([end[1],end[0]])>=0);assert.ok(CLOCK_LAYOUT.viewBearing>170&&CLOCK_LAYOUT.viewBearing<180);assert.equal(PURUN_PLACES.find(p=>p.properties.osm===s.osm).properties.viewBearing,CLOCK_LAYOUT.viewBearing);
});
test('clock forecourt, entrance and gateway stay within a bounded detailed scene without changing source location',()=>{
 const s=PURUN_SITES.find(s=>s.key==='clock'),before=JSON.stringify(s.feature),local=p=>[(p[0]-s.centre[0])*s.sx,(s.centre[1]-p[1])*111320],model=buildPurunScene({local});assert.equal(model.stats.clockFrontFacesRoad,true);for(const mesh of model.root.children)assert.ok([...mesh.geometry.attributes.position.array].every(Number.isFinite));assert.ok(model.root.children.length<=7);model.dispose();assert.equal(JSON.stringify(s.feature),before);
});
