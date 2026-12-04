import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PERBADANAN_PLACE,PERBADANAN_TOWER} from '../dist/perbadanan-layout.mjs';
import {PANORAMA_CAMERAS,PANORAMA_WEATHER,panoramaPlace,startPanoramaPose,adjustPanoramaPose,panoramaFrame,panoramaWeather} from '../dist/pl-panorama.mjs';
test('Only Menara PL opens Panorama, matching the mapped tower',()=>{
 assert(panoramaPlace(PERBADANAN_PLACE));
 assert(!panoramaPlace({properties:{referenceFloors:11,osm:'way/1'}}));
 assert.deepEqual(Object.keys(PANORAMA_CAMERAS),['rooftop','drone','orbit']);
});
test('Modes use a fixed rooftop, elevated drone, and a tower-centred orbit',()=>{
 const ground=8,pose=startPanoramaPose('rooftop'),r=panoramaFrame('rooftop',pose,ground),d=panoramaFrame('drone',startPanoramaPose('drone'),ground);
 assert.deepEqual(r.from,PERBADANAN_TOWER.centre);
 assert(r.fromAltitude>ground+PERBADANAN_TOWER.floors*PERBADANAN_TOWER.storeyHeight);
 assert(d.fromAltitude>=r.fromAltitude+100);
 for(const mode of Object.keys(PANORAMA_CAMERAS)){
   const p=startPanoramaPose(mode),wrapped=adjustPanoramaPose(mode,p,360);assert.deepEqual(p,wrapped);
   assert.deepEqual(panoramaFrame(mode,p),panoramaFrame(mode,wrapped));
 }
 const p=startPanoramaPose('orbit'),o=panoramaFrame('orbit',p,ground),other=panoramaFrame('orbit',adjustPanoramaPose('orbit',p,180),ground);
 assert.deepEqual(o.to,PERBADANAN_TOWER.centre);assert.deepEqual(other.to,o.to);
 assert(Math.abs((o.from[0]+other.from[0])/2-o.to[0])<1e-9);
 assert(Math.abs((o.from[1]+other.from[1])/2-o.to[1])<1e-9);
 assert.deepEqual(adjustPanoramaPose('orbit',p,0,-1000,1000),{bearing:p.bearing,tilt:12,lens:64});
});
test('Eight weather modes keep observed conditions separate from simulation',()=>{
 const live={look:'night',condition:'storm',raining:true,cloudCover:94};
 assert.equal(Object.keys(PANORAMA_WEATHER).length,8);
 assert.equal(panoramaWeather('auto',live).weather,live);
 assert.equal(panoramaWeather('storm',live).weather.condition,'storm');
 assert.equal(panoramaWeather('rain',live).weather.condition,'rain');
 assert.equal(panoramaWeather('morning',live).weather.raining,false);
 assert.notDeepEqual(panoramaWeather('dawn',live).tone,panoramaWeather('midnight',live).tone);
});
test('Landmark, menu and deep-link use the Geopark renderer, not a second site',async()=>{
 const [html,app,map]=await Promise.all(['index.html','app.js','journey-3d.mjs'].map(name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8')));
 assert.match(html,/id="previewPlPanorama"/);
 assert.match(app,/perbadananView==='panorama'/);
 assert.match(app,/panoramaButton\(place\)/);
 assert.match(app,/showPanorama/);
 assert.match(map,/calculateCameraOptionsFromTo\(f\.from/);
 assert.match(map,/map\.jumpTo\(p\.snapshot\)/);
 assert.doesNotMatch(app,/panorama-labuan-360\.apengtakahashi/);
});
