import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CHIMNEY,CHIMNEY_DATA,CHIMNEY_PLACE,chimneyBasic,chimneyTreeAllowed,chimneyWalkingData} from '../dist/chimney-layout.mjs';
import {buildChimneyModel,chimneyBrickPixels} from '../dist/chimney-model.mjs';
import {addChimneyLayers,paintChimney} from '../dist/chimney-map.mjs';
import {buildVillageScene} from '../dist/village-model.mjs';
import {createWalkingWorld} from '../dist/free-roam.mjs';
import {cityTerrainWeight} from '../dist/city-terrain.mjs';
const local=p=>[(p[0]-CHIMNEY.centre[0])*110830,(CHIMNEY.centre[1]-p[1])*111320];
test('the Chimney uses the attributed monument node, distinct from the unchanged C3 museum mission',async()=>{
 const snapshot=JSON.parse(await readFile(new URL('../dist/environment/chimney.json',import.meta.url))),sites=JSON.parse(await readFile(new URL('../dist/locations.json',import.meta.url))),c3=sites.find(s=>s.id==='C3');assert.deepEqual(CHIMNEY_DATA,snapshot);assert.equal(CHIMNEY_DATA.license,'ODbL-1.0');assert.equal(CHIMNEY_PLACE.properties.osm,'node/317159844');assert.deepEqual(CHIMNEY.centre,[115.2488915,5.3806645]);assert.equal(CHIMNEY.height,32.5);assert.equal(c3.lat,5.3811233);assert.equal(c3.lng,115.2487039);const d=Math.hypot(...local([c3.lng,c3.lat]));assert.ok(d>50&&d<60);assert.equal(cityTerrainWeight(CHIMNEY.centre),0);
});
test('native tower fallback loads independently and has a complete 32.5 metre silhouette',()=>{
 const sources=new Map(),layers=new Map(),paint=[],map={addSource:(id,v)=>sources.set(id,v),addLayer:v=>layers.set(v.id,v),getLayer:id=>layers.get(id),setPaintProperty:(...v)=>paint.push(v)};addChimneyLayers(map);paintChimney(map,'night');assert.equal(layers.get('chimney-tower-basic').type,'fill-extrusion');assert.ok(layers.get('chimney-tower-basic').minzoom<15);assert.equal(Math.max(...chimneyBasic().features.map(f=>f.properties.height)),32.5);assert.deepEqual(paint[0][2],['get','night']);assert.ok(sources.get('chimney-tower').data.features.length>6);
});
test('detailed chimney has two arches, fifteen bands, brick UVs and a hollow crown, and releases every resource',()=>{
 const model=buildChimneyModel({local,heightAt:()=>42});assert.deepEqual(model.stats,{chimneyTowers:1,chimneyArches:2,chimneyBands:15});assert.equal(model.root.children.length,3);let disposed=0,min=Infinity,max=-Infinity;for(const o of model.root.children){const p=o.geometry.attributes.position.array;assert.ok([...p].every(Number.isFinite));for(let i=1;i<p.length;i+=3){min=Math.min(min,p[i]);max=Math.max(max,p[i])}o.geometry.addEventListener('dispose',()=>disposed++);o.material.addEventListener('dispose',()=>disposed++)}assert.equal(min,42);assert.ok(Math.abs(max-74.5)<.001);const brick=model.root.getObjectByName('chimney-brick');assert.ok(brick.geometry.attributes.uv);brick.material.map.addEventListener('dispose',()=>disposed++);const a=chimneyBrickPixels(),b=chimneyBrickPixels();assert.deepEqual(a.data,b.data);assert.ok(new Set(a.data).size>60);model.setMood('night');model.dispose();assert.equal(disposed,7);assert.equal(model.root.children.length,0);
});
test('the landmark survives a zero generic building budget, stays absent far away and has a clear, solid footprint',()=>{
 const scene=buildVillageScene({type:'FeatureCollection',features:[]},CHIMNEY.centre,{buildingLimit:0,treeLimit:0});assert.equal(scene.stats.chimneyTowers,1);scene.dispose();const far=buildChimneyModel({local:()=>[10000,10000]});assert.equal(far.root.children.length,0);far.dispose();assert.equal(chimneyTreeAllowed(CHIMNEY.centre),false);assert.equal(chimneyTreeAllowed([115.2492,5.3811]),true);const original={type:'FeatureCollection',features:[]},world=createWalkingWorld(chimneyWalkingData(original));assert.equal(original.features.length,0);assert.equal(world.walkable([CHIMNEY.centre[1],CHIMNEY.centre[0]]),false);
});
