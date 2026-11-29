import test from 'node:test';
import assert from 'node:assert/strict';
import {STADIUM_TRACK as track,STADIUM_WINGS} from '../dist/stadium-track.mjs';
import {STADIUM,sportsOval} from '../dist/sports-layout.mjs';
import {addStadiumWings} from '../dist/stadium-details.mjs';
import {addStadiumGrandstand} from '../dist/stadium-grandstand.mjs';
test('oval geometry follows the reference lap proportions and aligns the 100m finish with the bend tangent',()=>{
 const perimeter=radius=>{const r=sportsOval(STADIUM,radius);return r.slice(1).reduce((n,p,i)=>n+Math.hypot((p[0]-r[i][0])*STADIUM.sx,(p[1]-r[i][1])*111320),0)};
 const inner=perimeter(track.radius+.3);assert.ok(Math.abs(inner-400)<.05);for(let i=1;i<8;i++)assert.ok(Math.abs(perimeter(track.radius+.3+i*track.laneWidth)-inner-2*Math.PI*i*track.laneWidth)<.02);assert.equal(track.start-track.finish,110);assert.equal(track.start100-track.finish,100);assert.equal(track.finish,-track.halfStraight);
});
test('both uncovered seating slabs join every lower-tier row and the middle circulation deck',()=>{
 const main=[],wings=[],args={edge:0,rod(){},quad(){},point:(...p)=>p};addStadiumGrandstand({...args,box:(...a)=>main.push(a)});addStadiumWings({...args,box:(...a)=>wings.push(a)});
 for(const wing of STADIUM_WINGS){const end=wing.centre<0?wing.centre+wing.length/2:wing.centre-wing.length/2;assert.ok(Math.abs(end)<52&&Math.abs(end)>51.8);const slabs=wings.filter(b=>b[0]==='#e1e1d2'&&b[3]===wing.centre);assert.equal(slabs.length,7);for(const slab of slabs){const row=main.find(b=>b[0]==='#d8d8ca'&&b[1]===slab[1]);assert.ok(row);assert.equal(slab[2],row[2]);assert.equal(slab[5],row[5])}assert.ok(wings.some(b=>b[1]===-19.7&&b[2]===1.825&&b[3]===wing.centre&&b[5]===3.65))}
});
test('sprint paint has clear numbers in all eight lanes at both ends and a clear number area beyond the bend',async()=>{
 const {outsideSprintSegments,SPRINT_LANES}=await import('../dist/stadium-track.mjs');const {addSprintDetails}=await import('../dist/stadium-details.mjs');const inner=track.radius,outer=inner+8*track.laneWidth,paint=[];
 addSprintDetails({inner,outer,point:(...p)=>p,line(){},quad:(type,c,...p)=>{if(type==='markings')paint.push(p)}});
 for(const z of [track.finish+3,track.start+track.labelOffset])for(const lane of SPRINT_LANES){const x=-inner-lane.offset;const glyph=paint.filter(p=>p.every(q=>Math.abs(q[0]-x)<=.44&&Math.abs(q[2]-z)<=1.16));assert.ok(glyph.length>5);assert.ok(glyph.flat().every(p=>p[1]>.17))}
 const segments=outsideSprintSegments([-outer-2,0],[-inner+2,0]);assert.equal(segments.length,2);assert.ok(Math.abs(segments[0][1][0]+outer)<1e-8);assert.ok(Math.abs(segments[1][0][0]+inner)<1e-8);
});

test('curved lane paint stays continuous through the junction and rear digits clear the full oval',async()=>{
 const {sprintJunctionSegments,trackLanePoints}=await import('../dist/stadium-track.mjs');const {addSprintDetails}=await import('../dist/stadium-details.mjs');const inner=track.radius,outer=inner+8*track.laneWidth,vertices=[];
 for(let lane=0;lane<=8;lane++){const ring=trackLanePoints(inner+lane*track.laneWidth);for(let i=1;i<ring.length;i++){const sections=sprintJunctionSegments(ring[i-1],ring[i]);assert.deepEqual(sections[0].a,ring[i-1]);assert.ok(Math.hypot(sections.at(-1).b[0]-ring[i][0],sections.at(-1).b[1]-ring[i][1])<1e-8);for(let j=1;j<sections.length;j++)assert.deepEqual(sections[j-1].b,sections[j].a)}}
 addSprintDetails({inner,outer,point:(...p)=>p,line(){},quad:(type,c,...points)=>{if(type==='markings')vertices.push(...points.filter(p=>p[2]>0))}});assert.ok(vertices.length>0);for(const p of vertices)assert.ok(Math.hypot(p[0],p[2]-track.halfStraight)>outer+.3,'rear number touches curved track');
});
