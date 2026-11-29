import test from 'node:test';
import assert from 'node:assert/strict';
import {STADIUM_TRACK as track,STADIUM_WINGS} from '../dist/stadium-track.mjs';
import {STADIUM,sportsOval} from '../dist/sports-layout.mjs';
import {addStadiumWings} from '../dist/stadium-details.mjs';
import {addStadiumGrandstand} from '../dist/stadium-grandstand.mjs';
test('oval geometry follows the reference lap proportions and aligns the 100m finish with the bend tangent',()=>{
 const perimeter=radius=>{const r=sportsOval(STADIUM,radius);return r.slice(1).reduce((n,p,i)=>n+Math.hypot((p[0]-r[i][0])*STADIUM.sx,(p[1]-r[i][1])*111320),0)};
 const inner=perimeter(track.radius+.3);assert.ok(Math.abs(inner-400)<.05);for(let i=1;i<8;i++)assert.ok(Math.abs(perimeter(track.radius+.3+i*track.laneWidth)-inner-2*Math.PI*i*track.laneWidth)<.02);assert.equal(track.start-track.finish,100);assert.equal(track.finish,-track.halfStraight);
});
test('both uncovered seating slabs join every lower-tier row and the middle circulation deck',()=>{
 const main=[],wings=[],args={edge:0,rod(){},quad(){},point:(...p)=>p};addStadiumGrandstand({...args,box:(...a)=>main.push(a)});addStadiumWings({...args,box:(...a)=>wings.push(a)});
 for(const wing of STADIUM_WINGS){const end=wing.centre<0?wing.centre+wing.length/2:wing.centre-wing.length/2;assert.ok(Math.abs(end)<52&&Math.abs(end)>51.8);const slabs=wings.filter(b=>b[0]==='#e1e1d2'&&b[3]===wing.centre);assert.equal(slabs.length,7);for(const slab of slabs){const row=main.find(b=>b[0]==='#d8d8ca'&&b[1]===slab[1]);assert.ok(row);assert.equal(slab[2],row[2]);assert.equal(slab[5],row[5])}assert.ok(wings.some(b=>b[1]===-19.7&&b[2]===1.825&&b[3]===wing.centre&&b[5]===3.65))}
});
