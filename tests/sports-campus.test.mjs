import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SPORTS_DATA,SPORTS_SITES,SPORTS_PLACES,SPORTS_VIEWS,STADIUM,sportsPoint,sportsGrounds,sportsTreeAllowed,sportsWalkingData} from '../dist/sports-layout.mjs';
import {buildSportsScene} from '../dist/sports-model.mjs';
import {buildVillageScene} from '../dist/village-model.mjs';
import {addSportsLayers,paintSports} from '../dist/sports-map.mjs';
import {cityTerrainWeight} from '../dist/city-terrain.mjs';
import {createWalkingWorld} from '../dist/free-roam.mjs';
const anchor=[115.2304,5.30765],local=p=>[(p[0]-anchor[0])*110843,(anchor[1]-p[1])*111320],site=k=>SPORTS_SITES.find(s=>s.key===k);
test('sports facility footprints retain their attributed OSM geometry and reference arrangement',async()=>{
 assert.deepEqual(SPORTS_DATA,JSON.parse(await readFile(new URL('../dist/environment/sports-campus.json',import.meta.url))));assert.equal(SPORTS_DATA.license,'ODbL-1.0');assert.equal(SPORTS_PLACES.length,4);
 assert.ok(site('synthetic').centre[1]>site('lake').centre[1]);assert.ok(site('lake').centre[1]>STADIUM.centre[1]);assert.ok(site('pool').centre[0]<STADIUM.centre[0]);assert.ok(sportsPoint(STADIUM,-60,0)[0]<STADIUM.centre[0]);
 for(const s of SPORTS_SITES.filter(s=>s.key!=='campus')){assert.equal(cityTerrainWeight(s.centre),1);assert.equal(sportsTreeAllowed(s.centre),false)}assert.equal(cityTerrainWeight([115.24,5.300]),0);assert.equal(sportsTreeAllowed([115.25,5.32]),true);
 assert.equal(SPORTS_VIEWS.sports.properties.viewPitch,52);assert.equal(sportsGrounds().features.find(f=>f.properties.key==='track').geometry.coordinates.length,2);
});
test('campus illustration has eleven roof vaults, eight track and pool lanes, finite batched geometry and night lighting',()=>{
 const before=JSON.stringify(SPORTS_DATA),model=buildSportsScene({local,heightAt:()=>0,radius:600});assert.deepEqual(model.stats,{sportsStadiums:1,athleticsLanes:8,grandstandRoofVaults:11,syntheticPitches:1,swimmingPools:1,poolLanes:8,sportsLakes:1,sportsCourts:3});assert.ok(model.root.children.length<=7);let vertices=0,disposed=0,textureDisposed=0;
 for(const mesh of model.root.children){const p=mesh.geometry.attributes.position;vertices+=p.count;assert.ok([...p.array].every(Number.isFinite));assert.ok([...mesh.geometry.attributes.normal.array].every(Number.isFinite));assert.ok(mesh.geometry.index);if(mesh.material.map){assert.ok(mesh.geometry.attributes.uv);mesh.material.map.addEventListener('dispose',()=>textureDisposed++)}mesh.geometry.addEventListener('dispose',()=>disposed++);mesh.material.addEventListener('dispose',()=>disposed++)}assert.ok(vertices>10000&&vertices<250000);
 const lamps=model.root.getObjectByName('sports-lamps');model.setMood('night');assert.ok(lamps.material.emissive.getHex()>0);model.setMood('day');assert.equal(lamps.material.emissive.getHex(),0);const n=model.root.children.length;model.dispose();assert.equal(disposed,n*2);assert.equal(textureDisposed,3);assert.equal(JSON.stringify(SPORTS_DATA),before);
});
test('sports details survive zero generic building budgets and remain absent far from the campus',()=>{
 const model=buildVillageScene({type:'FeatureCollection',features:[]},anchor,{buildingLimit:0,treeLimit:0});assert.equal(model.stats.grandstandRoofVaults,11);model.dispose();assert.equal(model.root.children.length,0);const far=buildSportsScene({local:()=>[10000,10000]});assert.equal(far.root.children.length,0);far.dispose();
});
test('mapped water blocks walking while the field and surrounding pool deck remain accessible',()=>{
 const original={type:'FeatureCollection',features:[]},data=sportsWalkingData(original),world=createWalkingWorld(data),asLatLng=p=>[p[1],p[0]];assert.equal(original.features.length,0);
 for(const k of ['pool','lake'])assert.equal(world.walkable(asLatLng(site(k).centre)),false);assert.equal(world.walkable(asLatLng(STADIUM.centre)),true);assert.equal(world.walkable(asLatLng(sportsPoint(site('pool'),14,0))),true);
});
test('native sports layers are available before detailed scene loading and retain roads above campus grass',()=>{
 const sources=new Map(),layers=new Map(),moves=[],map={addSource:(id,v)=>sources.set(id,v),addLayer:v=>layers.set(v.id,v),getLayer:id=>id==='game-road-edge'||layers.get(id),setPaintProperty(){},moveLayer:(...v)=>moves.push(v)};addSportsLayers(map);paintSports(map,'night');assert.equal(sources.get('sports-campus-ground').data.features.length,11);assert.equal(layers.get('sports-campus-ground').type,'fill');assert.deepEqual(moves.at(-1),['sports-campus-ground','game-road-edge']);
});
