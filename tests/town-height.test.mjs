import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildingHeight,buildingStyle} from '../dist/building-types.mjs';
import {townTwoStoreys,TOWN_HEIGHT_EXCEPTIONS} from '../dist/town-height-policy.mjs';
import {decorateEnvironment} from '../dist/world-palette.mjs';
import {scenicDetails} from '../dist/scenery.mjs';
const data=JSON.parse(await readFile(new URL('../dist/environment/labuan.geojson',import.meta.url)));
test('town buildings show two storeys consistently in native walls and roofs without changing source data',()=>{
 const before=JSON.stringify(data),decorated=decorateEnvironment(data),roofs=scenicDetails(data).features.filter(f=>f.properties.kind==='roof'),allBuildings=data.features.filter(f=>f.properties.kind==='building'),roofById=new Map(allBuildings.map((f,i)=>[f.properties.osm,roofs[i]])),buildings=allBuildings.filter(f=>townTwoStoreys(f.properties));assert.ok(buildings.length>100);
 for(const f of buildings){const p=f.properties,h=(p.base||0)+6.4;assert.equal(buildingHeight(p),h);assert.equal(roofById.get(p.osm).properties.base,h);assert.equal(roofById.get(p.osm).properties.height,h+.55);assert.equal(buildingStyle(p).floors,2);assert.equal(buildingStyle(p).townFloors,2);assert.equal(decorated.features.find(d=>d.properties.osm===p.osm).properties.height,h)}assert.equal(JSON.stringify(data),before);assert.equal(roofs.length,allBuildings.length);
});
test('only the requested town exceptions retain their height profiles, while rural buildings retain existing heights',()=>{
 assert.equal(Object.keys(TOWN_HEIGHT_EXCEPTIONS).length,5);const expected={'way/1412136971':35.2,'way/221570853':34.1,'way/305215752':6,'way/675118230':6,'way/221227686':18};
 for(const [id,height]of Object.entries(expected)){const p=data.features.find(f=>f.properties.osm===id).properties;assert.equal(townTwoStoreys(p),false);assert.equal(buildingHeight(p),height)}assert.equal(buildingStyle(data.features.find(f=>f.properties.osm==='way/221570853').properties).floors,11);
 const rural={inTown:false,height:21,heightSource:'height',tags:{building:'office'}};assert.equal(buildingHeight(rural),21);assert.equal(townTwoStoreys(rural),false);
});
