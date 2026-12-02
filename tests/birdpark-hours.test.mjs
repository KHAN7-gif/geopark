import test from 'node:test';
import assert from 'node:assert/strict';
import {birdparkOpenAt,birdparkAllowsActivity} from '../dist/birdpark-hours.mjs';
import {buildBirdparkLife,BIRDPARK_ACTORS,birdparkActorPose} from '../dist/birdpark-life.mjs';
import {buildBirdparkModel} from '../dist/birdpark-model.mjs';
import {BIRDPARK_PLACE} from '../dist/birdpark-layout.mjs';
const at=t=>Date.parse('2026-12-02T'+t+'+08:00'),c=BIRDPARK_PLACE.geometry.coordinates,local=p=>[(p[0]-c[0])*110830,(c[1]-p[1])*111320];
test('park opens at 07:00 and closes at 18:00 Labuan time, including the overnight boundary',()=>{
 for(const [time,open]of [['00:00:00',false],['06:59:59',false],['07:00:00',true],['17:59:59',true],['18:00:00',false],['23:59:59',false]])assert.equal(birdparkOpenAt(at(time)),open,time);assert.equal(birdparkOpenAt(Date.parse('2026-12-01T23:00:00Z')),true);assert.equal(birdparkOpenAt(NaN),false);
});
test('closed park hides visitors and visitor vehicles, rests every bird on a branch, and freezes ducks until reopening',()=>{
 const life=buildBirdparkLife({local});try{life.animate(10,at('17:59:59'));assert.ok(life.actors.filter(r=>r.actor.kind==='person').every(r=>r.visible));assert.equal(life.animate(20,at('18:00:00')),false);assert.equal(life.root.userData.open,false);for(const rec of life.actors){if(['person','vehicle'].includes(rec.actor.kind))assert.equal(rec.visible,false);if(rec.actor.kind==='bird'){assert.equal(rec.pose.resting,true);assert.equal(rec.pose.flap,0);assert.equal(rec.pose.y,5.9)}}const night=life.root.children.map(m=>Array.from(m.instanceMatrix.array));life.animate(999,at('06:59:59'));assert.deepEqual(life.root.children.map(m=>Array.from(m.instanceMatrix.array)),night);assert.equal(life.animate(1000,at('07:00:00')),true);assert.ok(life.actors.every(r=>r.visible));assert.notDeepEqual(life.root.children.map(m=>Array.from(m.instanceMatrix.array)),night)}finally{life.dispose()}
});
test('night animal poses are independent of animation time and resting birds use separate places on the branches',()=>{
 const resting=new Map();for(const a of BIRDPARK_ACTORS.filter(a=>a.kind==='bird'||a.kind==='duck')){const p=birdparkActorPose(a,0,false);assert.deepEqual(birdparkActorPose(a,987,false),p);assert.equal(p.resting,true);if(a.kind==='bird'){const key=a.aviary.x+','+p.x;assert.ok(!resting.has(key));resting.set(key,true)}}assert.equal(resting.size,24);
});
test('generic street actors are excluded inside the closed park while public roads outside the park remain active, and the gate follows opening hours',()=>{
 assert.equal(birdparkAllowsActivity(c,at('18:00:00')),false);assert.equal(birdparkAllowsActivity(c,at('07:00:00')),true);assert.equal(birdparkAllowsActivity([115.2488915,5.3806645],at('18:00:00')),true);const m=buildBirdparkModel({local});try{const gate=m.root.getObjectByName('birdpark-gate-left');m.animate(0,at('12:00:00'));assert.equal(gate.rotation.y,0);m.animate(0,at('18:00:00'));assert.equal(gate.rotation.y,Math.PI/2);m.animate(0,at('07:00:00'));assert.equal(gate.rotation.y,0)}finally{m.dispose()}
});
