import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SEA_PAVILIONS,SEA_SPINE,SEA_VIEW,SEA_WATERFRONT,seaBuildings,seaDecks} from '../dist/sea-complex-layout.mjs';
import {PURUN_SITES,PURUN_PLACES} from '../dist/purun-layout.mjs';
import {buildPurunScene} from '../dist/purun-model.mjs';
import {cityTerrainWeight} from '../dist/city-terrain.mjs';
const inside=([x,y],ring)=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit};
test('two curved wings retain open courtyards and the seaward pavilion has a circular covered floor',()=>{
 const site=PURUN_SITES.find(s=>s.key==='sea'),ring=site.feature.geometry.coordinates[0],buildings=seaBuildings();assert.equal(SEA_PAVILIONS.length,3);assert.equal(buildings.length,4);
 for(const p of SEA_PAVILIONS){const f=buildings.find(f=>f.properties.part===p.key);assert.equal(inside(p.centre,f.geometry.coordinates[0]),p.kind==='tension-canopy','only the seaward canopy has a covered circular floor');assert.ok(inside(p.centre,ring));for(const q of f.geometry.coordinates[0])assert.ok(inside(q,ring));assert.equal(cityTerrainWeight(p.centre),1)}
 const canopy=SEA_PAVILIONS.find(p=>p.kind==='tension-canopy'),e=(canopy.centre[0]-SEA_SPINE.centre[0])*111320*Math.cos(SEA_SPINE.centre[1]*Math.PI/180),n=(canopy.centre[1]-SEA_SPINE.centre[1])*111320;assert.ok(Math.abs(e*SEA_SPINE.u[0]+n*SEA_SPINE.u[1])<.001,'canopy aligns with central hall');assert.ok(Math.abs(e*SEA_SPINE.v[0]+n*SEA_SPINE.v[1]-57)<.001);
 assert.equal(cityTerrainWeight(SEA_SPINE.centre),1);assert.deepEqual(PURUN_PLACES.find(p=>p.properties.osm===site.osm).geometry.coordinates,SEA_VIEW.centre);
});
test('observation jetty and Ramsey Point use attributed OSM geometry without moving the coastline',async()=>{
 const stored=JSON.parse(await readFile(new URL('../dist/environment/sea-waterfront.json',import.meta.url)));assert.deepEqual(SEA_WATERFRONT,stored);assert.equal(stored.license,'ODbL-1.0');const decks=seaDecks();assert.equal(decks.features.length,2);for(const f of decks.features){const original=stored.features.find(s=>s.properties.osm===f.properties.osm);assert.deepEqual(f.geometry,original.geometry);assert.ok(original.properties.osmVersion>0)}assert.ok(stored.features.some(f=>f.properties.osm==='node/6087072691'));
});
test('full sea-sports scene adds three roof vaults, glazing, promenade and observation facilities without growing draw calls per object',()=>{
 const before=JSON.stringify(SEA_WATERFRONT),a=SEA_VIEW.centre,model=buildPurunScene({local:p=>[(p[0]-a[0])*110850,(a[1]-p[1])*111320]});const s=model.stats;assert.equal(s.seaPavilions,3);assert.equal(s.seaCircularPlazas,3);assert.equal(s.seaRoofVaults,3);assert.ok(s.seaGlassPanels>100);assert.equal(s.seaPromenadeSegments,3);assert.equal(s.seaObservationJetties,1);assert.equal(s.seaRamseyTowers,1);assert.equal(s.seaStoredKayaks,4);assert.equal(s.seaTensionCanopies,1);assert.equal(s.seaCanopyMasts,1);assert.equal(s.seaCanopyFans,3);assert.equal(s.seaCanopyStages,1);assert.equal(s.seaHallRoofPanels,18);assert.equal(s.seaCanopyLinks,1);assert.ok(model.root.children.length<=7);
 let disposed=0;for(const mesh of model.root.children){assert.ok([...mesh.geometry.attributes.position.array].every(Number.isFinite));mesh.geometry.addEventListener('dispose',()=>disposed++)}const n=model.root.children.length,glass=model.root.getObjectByName('purun-glass');model.setMood('night');assert.ok(glass.material.emissiveIntensity>0);assert.ok(glass.material.emissive.getHex()>0);model.setMood('day');assert.equal(glass.material.emissive.getHex(),0);model.dispose();assert.equal(disposed,n);assert.equal(JSON.stringify(SEA_WATERFRONT),before);
});
