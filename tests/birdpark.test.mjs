import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BIRDPARK,BIRDPARK_DATA,BIRDPARK_PLACE,BIRDPARK_TUNNELS,birdparkPoint,birdparkLocal,birdparkBasic,birdparkContains,birdparkTreeAllowed,birdparkWalkingData} from '../dist/birdpark-layout.mjs';
import {addBirdparkLayers,paintBirdpark} from '../dist/birdpark-map.mjs';
import {buildBirdparkModel} from '../dist/birdpark-model.mjs';
import {buildVillageScene} from '../dist/village-model.mjs';
import {createWalkingWorld} from '../dist/free-roam.mjs';
const centre=BIRDPARK_PLACE.geometry.coordinates,local=p=>[(p[0]-centre[0])*110830,(centre[1]-p[1])*111320];
test('bird park boundary retains attributed OSM geometry and each reference aviary fits inside it',async()=>{
 assert.deepEqual(BIRDPARK_DATA,JSON.parse(await readFile(new URL('../dist/environment/birdpark.json',import.meta.url))));assert.equal(BIRDPARK_DATA.license,'ODbL-1.0');assert.equal(BIRDPARK_PLACE.properties.osm,'way/28847516');assert.equal(BIRDPARK.aviaries.length,3);assert.equal(BIRDPARK_TUNNELS.length,4);
 for(const a of BIRDPARK.aviaries)for(let n=0;n<32;n++)assert.ok(birdparkContains(birdparkPoint(a.x+Math.cos(n*Math.PI/16)*a.r,a.z+Math.sin(n*Math.PI/16)*a.r)));const p=birdparkLocal(birdparkPoint(43,62));assert.ok(Math.abs(p[0]-43)<1e-6&&Math.abs(p[1]-62)<1e-6);
});
test('native Bird Park fallback contains three dome silhouettes, the forecourt, pond and entrance before detail imports finish',()=>{
 const sources=new Map(),layers=new Map(),moves=[],map={addSource:(id,v)=>sources.set(id,v),addLayer:v=>layers.set(v.id,v),getLayer:id=>layers.get(id),moveLayer:(...args)=>moves.push(args)};addBirdparkLayers(map);layers.set('game-road-edge',{});paintBirdpark(map,'night');assert.deepEqual(moves[0],['birdpark-grounds','game-road-edge']);assert.equal(layers.get('birdpark-mesh-basic').paint['fill-extrusion-opacity'],.17);assert.equal(sources.get('birdpark').data.features.filter(f=>f.properties.part==='mesh').length,18);assert.ok(birdparkBasic().features.some(f=>f.properties.part==='pond'));assert.ok(layers.get('birdpark-buildings').minzoom<15);
});
test('reference model has three triangulated net aviaries, connected blue tunnels, entrance towers and red roof tiers, with bounded batched geometry',()=>{
 const m=buildBirdparkModel({local,heightAt:()=>35});assert.equal(m.stats.birdParks,1);assert.equal(m.stats.birdAviaries,3);assert.equal(m.stats.birdTunnels,4);assert.equal(m.stats.birdGateTowers,2);assert.equal(m.stats.birdGazebos,3);assert.equal(m.stats.birdFigures,24);assert.ok(m.root.children.length<12);const meshes=[];m.root.traverse(o=>{if(o.isMesh)meshes.push(o)});let count=0,disposed=0;for(const o of meshes){const p=o.geometry.attributes.position.array;assert.ok([...p].every(Number.isFinite));count+=p.length/3;o.geometry.addEventListener('dispose',()=>disposed++);o.material.addEventListener('dispose',()=>disposed++)}assert.ok(count<300000);assert.ok(m.root.getObjectByName('birdpark-letters'));const net=m.root.getObjectByName('birdpark-net');assert.ok(net.material.transparent);assert.equal(net.material.depthWrite,false);const size=meshes.length;m.setMood('night');m.dispose();assert.equal(disposed,size*2);assert.equal(m.root.children.length,0);
});
test('Bird Park renders with no generic building budget, culls far away and keeps planted trees out of cages and covered connectors',()=>{
 const m=buildVillageScene({type:'FeatureCollection',features:[]},centre,{buildingLimit:0,treeLimit:0});assert.equal(m.stats.birdParks,1);m.dispose();const far=buildBirdparkModel({local:()=>[10000,10000]});assert.equal(far.stats.birdParks,0);far.dispose();for(const a of BIRDPARK.aviaries)assert.equal(birdparkTreeAllowed(birdparkPoint(a.x,a.z)),false);for(const [a,b]of BIRDPARK_TUNNELS)assert.equal(birdparkTreeAllowed(birdparkPoint((a[0]+b[0])/2,(a[1]+b[1])/2)),false);const data={type:'FeatureCollection',features:[]},world=createWalkingWorld(birdparkWalkingData(data));assert.equal(data.features.length,0);const p=birdparkPoint(15,60);assert.equal(world.walkable([p[1],p[0]]),false);const entrance=birdparkPoint(4,0);assert.equal(world.walkable([entrance[1],entrance[0]]),true);
});
