import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildAircraftVisual,AIRCRAFT_PAINT} from '../dist/aircraft-visual.mjs';
test('the three photo-based liveries have distinct paints and aircraft geometry',()=>{
 const models=['A320','B738','AT76'].map(id=>buildAircraftVisual(id,{document:null}));
 assert.deepEqual(models.map(m=>m.root.name),['A320','B738','AT76']);
 assert.equal(AIRCRAFT_PAINT.A320.base,'#d3212e');
 assert.equal(AIRCRAFT_PAINT.B738.ink,'#173d72');
 assert.equal(AIRCRAFT_PAINT.AT76.accent,'#b38542');
 assert.deepEqual(models.map(m=>m.props.length),[0,0,2]);
 for(const m of models){assert(m.gear.children.length>=6);m.root.traverse(o=>{if(o.geometry){assert(o.geometry.attributes.position.array.every(Number.isFinite));o.geometry.dispose();}o.material?.dispose();});}
});
test('keeps compact map credits and full source links in settings, without the long map overlay',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8'),page=read('index.html');
 assert.match(page,/id="mapCreditCompact"[^>]*>[^]*?openstreetmap\.org\/copyright/);
 assert.match(page,/id="gameOptions"[^>]*><details[^>]*id="mapCreditsSettings"[^>]*>[\s\S]*?CAAM eAIP/);
 assert.match(read('journey-3d.mjs'),/attributionControl:false/);
 assert.match(read('app.js'),/mapCreditsSettings[^]*?\.open=true/);
});
