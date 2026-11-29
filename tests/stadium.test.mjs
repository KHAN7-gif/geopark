import test from 'node:test';
import assert from 'node:assert/strict';
import {STADIUM_LAYOUT as layout,STADIUM_PLACE,stadiumDistance,stadiumTreeAllowed} from '../dist/stadium-layout.mjs';
import {addStadium} from '../dist/stadium-model.mjs';
const toMetres=p=>[(p[0]-layout.centre[0])*110850,(p[1]-layout.centre[1])*111320];
test('Stadium Labuan is placed at the user-supplied map coordinates',()=>{
 assert.deepEqual(STADIUM_PLACE.geometry.coordinates,[115.23033,5.30660]);
 assert.equal(STADIUM_PLACE.properties.name,'Stadium Labuan');
 assert.equal(stadiumDistance(layout.centre),0);
});
test('stadium model stays inside its footprint and builds track, field, seating and arched roof',()=>{
 const points=[],stats={};
 const triangle=(c,...p)=>points.push(...p);
 const quad=(c,a,b,d,e)=>{triangle(c,a,b,d);triangle(c,a,d,e)};
 addStadium({local:p=>toMetres(p),heightAt:()=>0,triangle,quad,stats});
 const {halfWidth,halfLength}=layout.footprint;
 for(const p of points){assert(Math.abs(p[0])<=halfWidth+1,`x ${p[0]} outside footprint`);assert(Math.abs(p[2])<=halfLength+1,`z ${p[2]} outside footprint`);assert(p[1]>=0&&p[1]<=20)}
 assert(stats.stadiumTrackSegments>0);assert.equal(stats.stadiumPlinth,1);assert.equal(stats.stadiumArches,layout.grandstand.arches);assert(stats.stadiumArchRibs>0);assert(stats.stadiumSeatRows>0);
});
test('automatic trees are kept clear of the stadium but allowed well outside it',()=>{
 assert.equal(stadiumTreeAllowed(layout.centre),false);
 assert.equal(stadiumTreeAllowed([layout.centre[0],layout.centre[1]+0.0005]),false);
 assert.equal(stadiumTreeAllowed([layout.centre[0],layout.centre[1]+0.002]),true);
});
