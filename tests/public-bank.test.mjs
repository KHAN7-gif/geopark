import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildVillageScene} from '../dist/village-model.mjs';
import {buildingHeight,buildingStyle} from '../dist/building-types.mjs';
import {decorateEnvironment} from '../dist/world-palette.mjs';
import {scenicDetails} from '../dist/scenery.mjs';
const source=JSON.parse(await readFile(new URL('../dist/environment/labuan.geojson',import.meta.url))),bank=source.features.find(f=>f.properties.osm==='way/221227686');
test('Public Bank has five floors in native walls, detail geometry and roof without moving its source footprint',()=>{const before=JSON.stringify(bank),p=bank.properties;assert.equal(buildingHeight(p),18);assert.equal(buildingStyle(p).floors,5);assert.equal(buildingStyle(p).facade,'#e7e9e6');const d=decorateEnvironment({features:[bank]}).features[0];assert.equal(d.properties.height,18);assert.deepEqual(d.geometry,bank.geometry);assert.equal(scenicDetails({features:[bank]}).features.find(f=>f.properties.kind==='roof').properties.base,18);const m=buildVillageScene({features:[bank]},[115.24213,5.27727],{treeLimit:0});try{assert.equal(m.stats.publicBankSigns,3);assert.equal(m.stats.publicBankStoreys,5);assert.ok(m.stats.windows>=40);for(const child of m.root.children){const a=child.geometry?.attributes?.position;if(a)for(let n=0;n<a.count;n++)assert.ok(Number.isFinite(a.getY(n)))}}finally{m.dispose()}assert.equal(JSON.stringify(bank),before)});
