import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync} from 'node:fs';

test('Geopark retains the regular 2D/3D map and Menara PL without the separate mode',()=>{
 const dist=new URL('../dist/',import.meta.url);
 const html=readFileSync(new URL('index.html',dist),'utf8');
 const app=readFileSync(new URL('app.js',dist),'utf8');
 const renderer=readFileSync(new URL('journey-3d.mjs',dist),'utf8');
 assert.doesNotMatch(html+app,/panorama/i);
 assert.doesNotMatch(renderer,/showPanorama|flightClock|flightScene/);
 assert.match(app,/createJourney3D/);
 assert.match(html,/id="previewPerbadanan"/);
 assert.match(app,/PERBADANAN_PLACE/);
 assert.match(renderer,/addAirportRunway\(\)/);
 assert.equal(existsSync(new URL('pl-panorama.mjs',dist)),false);
});

test('regular 3D boots and resizes without access to the removed mode',async()=>{
 const {createJourney3D}=await import('../dist/journey-3d.mjs');
 let resized=0,removed=false;
 const previous=globalThis.window;
 const map={on(){},addControl(){},getCanvas(){return {addEventListener(){}}},resize(){resized++},remove(){removed=true}};
 globalThis.window={maplibregl:{Map:class{constructor(){return map}},NavigationControl:class{}}};
 let controller;
 try{
  controller=await createJourney3D({element:{classList:{remove(){}}},onSelect(){},onInteract(){},onNotice(){},onFailure(){}});
  controller.resize();
  controller.setWeather({condition:'clear'});
  assert.equal(resized,1);
 }finally{
  controller?.destroy();
  if(previous===undefined)delete globalThis.window;else globalThis.window=previous;
 }
 assert.equal(removed,true);
});
