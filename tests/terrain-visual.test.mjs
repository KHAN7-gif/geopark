import test from 'node:test';
import assert from 'node:assert/strict';
import {WEBGL2_CONTEXT,terrainExaggeration,ISLAND_PALETTES} from '../dist/terrain-visual.mjs';
import {GAME_MAP_LAYERS,addGameWorld,paintGameWorld} from '../dist/game-world.mjs';
import {switchBasemap} from '../dist/advanced-map.mjs';
test('overview relief is exaggerated but close-up terrain remains at true scale',()=>{
 assert.equal(WEBGL2_CONTEXT.contextType,'webgl2');
 assert.equal(terrainExaggeration(11.5),2.75);
 assert.ok(terrainExaggeration(14)<terrainExaggeration(12));
 assert.equal(terrainExaggeration(16),1);
 assert.equal(terrainExaggeration(20),1);
});
test('game hillshade uses elevation DEM above land and below roads; all new layers switch correctly',()=>{
 const ordered=['base','base-satellite','relief','route-halo'],defs=new Map(ordered.map(id=>[id,{id}])),paint=[];
 const map={getLayer:id=>defs.get(id),addSource(){},addLayer(layer,before){const i=ordered.indexOf(before);ordered.splice(i>=0?i:ordered.length,0,layer.id);defs.set(layer.id,layer)},setLayoutProperty:(id,key,value)=>{defs.get(id)[key]=value},setPaintProperty:(...args)=>paint.push(args)};
 addGameWorld(map,{type:'FeatureCollection',features:[]});
 assert.equal(defs.get('game-relief').source,'elevation');
 assert.ok(ordered.indexOf('game-land')<ordered.indexOf('game-relief'));
 assert.ok(ordered.indexOf('game-relief')<ordered.indexOf('game-roads'));
 assert.ok(ordered.indexOf('game-coastal-water')<ordered.indexOf('game-land'));
 switchBasemap(map,'game'); for(const id of GAME_MAP_LAYERS)assert.equal(defs.get(id).visibility,'visible');
 switchBasemap(map,'satellite'); for(const id of GAME_MAP_LAYERS)assert.equal(defs.get(id).visibility,'none');
 paintGameWorld(map,'night');assert.ok(paint.some(p=>p[0]==='game-ocean'&&p[2]===ISLAND_PALETTES.night.ocean));
 assert.ok(paint.every(p=>GAME_MAP_LAYERS.includes(p[0])));
});
