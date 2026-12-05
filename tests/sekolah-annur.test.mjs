import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {SEKOLAH_ANCHOR,SEKOLAH_BOUNDS} from '../dist/sekolah-annur-layout.mjs';
import {buildSekolahAnnur} from '../dist/sekolah-annur-model.mjs';
import {ANNUR_PLACE} from '../dist/annur-layout.mjs';
import {SYARIAH_ANCHOR} from '../dist/syariah-layout.mjs';
import {buildVillageScene} from '../dist/village-model.mjs';
import {TOWN_PLACES} from '../dist/town-scene.mjs';
const local=([lng,lat])=>[(lng-SEKOLAH_ANCHOR[0])*110850,(SEKOLAH_ANCHOR[1]-lat)*111195];
test('School occupies the user-supplied pin between An-Nur and the court',()=>{
 assert.deepEqual(SEKOLAH_ANCHOR,[115.2478135,5.2840732]);
 for(let i=0;i<2;i++)assert(SEKOLAH_ANCHOR[i]>ANNUR_PLACE.geometry.coordinates[i]&&SEKOLAH_ANCHOR[i]<SYARIAH_ANCHOR[i]);
 const pin=TOWN_PLACES.find(p=>p.properties.osm==='reference/sekolah-agama-annur');
 assert.deepEqual(pin.geometry.coordinates,SEKOLAH_ANCHOR);
 const model=buildSekolahAnnur({local,heightAt:()=>2});
 assert.equal(model.root.children.length,7);
 const altitudes=model.root.children.flatMap(({geometry:g})=>{const p=g.getAttribute('position');assert(p.array.every(Number.isFinite));return Array.from({length:p.count},(_,i)=>p.getY(i));});
 assert(Math.max(...altitudes)>2+SEKOLAH_BOUNDS.height&&Math.max(...altitudes)<12);
 model.dispose();assert.equal(model.root.children.length,0);
});
test('Economy graphics keep the school, court and mosque together',()=>{
 const data=JSON.parse(readFileSync(new URL('../dist/environment/labuan.geojson',import.meta.url)));
 const model=buildVillageScene(data,SEKOLAH_ANCHOR,{treeLimit:0,buildingLimit:0});
 for(const landmark of ['sekolah-agama-annur','mahkamah-syariah-labuan','masjid-annur'])assert(model.root.getObjectByName(landmark));
 model.dispose();
});
