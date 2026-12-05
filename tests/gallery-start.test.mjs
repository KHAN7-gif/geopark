import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {GALLERY_START,shouldOpenGallery,locationCoordinates} from '../dist/gallery-start.mjs';
import {SEA_SPINE} from '../dist/sea-complex-layout.mjs';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
test('Gallery opening is a close 3D camera on the existing complex, not a player spawn',()=>{
 assert.deepEqual(GALLERY_START.centre,SEA_SPINE.centre);
 assert.equal(shouldOpenGallery({gameHome:true,journey:null,namedPreview:false}),true);
 for(const state of [{gameHome:false},{gameHome:true,journey:{}},{gameHome:true,namedPreview:true}])assert.equal(shouldOpenGallery(state),false);
 const app=read('app.js');
 assert.match(app,/if\(galleryStart\)\{mapBase='game';setStageFollow\(false\);controller.focusPlace\(GALLERY_START.centre/);
 assert.match(app,/initialView:galleryStart\?GALLERY_START:null/);
});
test('Every mission has valid coordinates, shown in the list and detail; all pins can be restored',()=>{
 const sites=JSON.parse(read('locations.json'));
 assert.equal(sites.length,25);
 assert.equal(new Set(sites.map(s=>s.id)).size,25);
 for(const site of sites)assert.match(locationCoordinates(site.lat,site.lng),/^5\.\d{6}° U · 115\.\d{6}° T$/);
 assert.equal(locationCoordinates(null,115),'');
 const app=read('app.js');
 assert.match(app,/function render\(\).*?locationCoordinates\(s.lat,s.lng\)/);
 assert.match(app,/function detail\(\).*?locationCoordinates\(s.lat,s.lng\)/);
 assert.match(app,/function showAllLocations\(\)\{resetFilters\(\).*?missions:true.*?fitAll\(\)/);
 assert.match(read('index.html'),/class="sheet-coordinate-row"><output id="viewerCoordinates"/);
 assert.match(app,/moveend',paint2DCoordinates/);
});
