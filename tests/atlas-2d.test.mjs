import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {atlasVisible,atlasStyle,initial2DMode,atlasFeatures} from '../dist/atlas-2d.mjs';
test('3D is default while explicit or saved 2D is preserved',()=>{
 assert.equal(initial2DMode(),false);assert.equal(initial2DMode({saved:'2d'}),true);assert.equal(initial2DMode({request:'3d',saved:'2d'}),false);
 assert.equal(initial2DMode({saved:'3d'}),false);
 assert.equal(initial2DMode({namedPreview:true}),false);
 assert.equal(initial2DMode({request:'2d',saved:'3d'}),true);
});
test('offline map uses six coastline polygons, mapped roads and footprints',()=>{
 const files=['shoreline','game-roads','labuan'].map(name=>JSON.parse(readFileSync(new URL('../dist/environment/'+name+'.geojson',import.meta.url))));
 const data={features:atlasFeatures(...files)};
 assert.equal(data.features.filter(f=>f.properties.kind==='land').length,6);
 for(const key of ['green','building','primary','secondary','minor','detail'])assert(data.features.some(f=>f.properties.kind===key));
 assert.equal(atlasVisible('building',12),false);
 assert.equal(atlasVisible('building',15),true);
 assert.equal(atlasVisible('minor',12),false);
 assert.equal(atlasVisible('minor',13),true);
 assert(atlasStyle({properties:{kind:'primary'}},16).weight>atlasStyle({properties:{kind:'primary'}},12).weight);
});

test('primary 2D map uses only the local Geopark atlas and retains attribution',()=>{
 const src=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8');
 const block=src.slice(src.indexOf('async function setupAtlas2D('),src.indexOf('function playerIcon()'));
 assert.match(block,/createAtlas2D\(L,target\)/);
 assert.match(block,/atlas\.addTo\(target\)/);
 assert.match(block,/setupAtlas2D\(map\)/);
 assert.match(block,/openstreetmap\.org\/copyright/);
 assert.doesNotMatch(block,/L\.tileLayer|L\.control\.layers|Peta Jalan OSM|baselayerchange/);
});
