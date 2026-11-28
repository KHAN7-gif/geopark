import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PURUN_DATA,PURUN_SITES,PURUN_PLACES,purunStructures} from '../dist/purun-layout.mjs';
import {addPurunLayers,paintPurun} from '../dist/purun-map.mjs';
import {buildPurunScene} from '../dist/purun-model.mjs';
import {buildVillageScene} from '../dist/village-model.mjs';
import {landAt} from '../dist/marine-geometry.mjs';
const inside=([x,y],ring)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit};
const anchor=PURUN_SITES.find(s=>s.key==='clock').centre,local=p=>[(p[0]-anchor[0])*110850,(anchor[1]-p[1])*111320];
test('Purun sites have auditable OSM identities and their basic buildings stay inside mapped sites on land',async()=>{
 const snapshot=JSON.parse(await readFile(new URL('../dist/environment/purun-sites.json',import.meta.url)));assert.deepEqual(PURUN_DATA,snapshot);assert.equal(PURUN_DATA.license,'ODbL-1.0');assert.deepEqual(PURUN_SITES.map(s=>s.osm),['way/602026003','node/315732778','way/28716957','way/28868696']);assert.equal(PURUN_SITES[0].tags.amenity,'food_court');assert.equal(PURUN_SITES[3].tags.sport,'bowls');assert.equal(PURUN_PLACES.length,4);
 for(const f of purunStructures().features){const s=PURUN_SITES.find(s=>s.key===f.properties.key);assert.ok(s.osmVersion>0);for(const p of f.geometry.coordinates[0]){assert.ok(landAt([p[1],p[0]])>=0);if(s.feature.geometry.type==='Polygon')assert.ok(inside(p,s.feature.geometry.coordinates[0]))}}
});
test('four basic landmarks load natively before detailed scenery or additional requests',()=>{
 const sources=new Map(),layers=new Map(),paint=[];const map={addSource:(id,s)=>sources.set(id,s),addLayer:l=>layers.set(l.id,l),getLayer:id=>layers.get(id),setPaintProperty:(...p)=>paint.push(p)};addPurunLayers(map);const keys=new Set(sources.get('purun-buildings').data.features.map(f=>f.properties.key));assert.equal(keys.size,4);assert.equal(layers.get('purun-buildings').type,'fill-extrusion');assert.ok(layers.get('purun-buildings').minzoom<16);assert.equal(layers.get('purun-grounds').type,'fill');paintPurun(map,'night');assert.ok(paint.every(p=>p[2][1]==='night'));
});
test('food court has exactly three leaf roofs and all four models include detailed night materials with bounded draw calls',()=>{
 const before=JSON.stringify(PURUN_DATA),model=buildPurunScene({local,heightAt:()=>4}),s=model.stats;assert.equal(s.purunFoodCourts,1);assert.equal(s.purunLeafRoofs,3);assert.equal(s.purunClockTowers,1);assert.equal(s.purunSeaComplexes,1);assert.equal(s.purunBowlsArenas,1);assert.equal(s.purunRinks,8);assert.ok(s.purunTables>=8);assert.ok(model.root.children.length<=7);let disposed=0,materialDisposed=0;
 for(const mesh of model.root.children){assert.ok([...mesh.geometry.attributes.position.array].every(Number.isFinite));mesh.geometry.addEventListener('dispose',()=>disposed++);mesh.material.addEventListener('dispose',()=>materialDisposed++)}
 const glass=model.root.getObjectByName('purun-glass');model.setMood('night');assert.ok(glass.material.emissive.getHex()>0);model.setMood('day');assert.equal(glass.material.emissive.getHex(),0);const n=model.root.children.length;model.dispose();assert.equal(disposed,n);assert.equal(materialDisposed,n);assert.equal(JSON.stringify(PURUN_DATA),before);
});
test('Purun landmarks survive the small-building budget and are excluded outside the local scene radius',()=>{
 const scene=buildVillageScene({type:'FeatureCollection',features:[]},anchor,{buildingLimit:0,treeLimit:0});assert.equal(scene.stats.purunFoodCourts,1);assert.equal(scene.stats.purunClockTowers,1);scene.setMood('night');scene.dispose();assert.equal(scene.root.children.length,0);const far=buildPurunScene({local:p=>[10000+(p[0]-anchor[0])*110850,10000+(anchor[1]-p[1])*111320]});assert.equal(far.root.children.length,0);far.dispose();
});
