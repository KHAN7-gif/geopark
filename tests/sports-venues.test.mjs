import test from 'node:test';
import assert from 'node:assert/strict';
import {VENUES,PADANG_LAYOUT,POOL_LAYOUT,LAKE_LAYOUT,venueTreeAllowed,venueDistance} from '../dist/venues-layout.mjs';
import {addPadang,addPool,addLake,addSportsVenues} from '../dist/sports-venues-model.mjs';
import {STADIUM_LAYOUT} from '../dist/stadium-layout.mjs';
const identity=c=>p=>[(p[0]-c[0])*110850,(p[1]-c[1])*111320];
const collect=fn=>{const pts=[],stats={};const triangle=(c,...p)=>pts.push(...p);const quad=(c,a,b,d,e)=>{triangle(c,a,b,d);triangle(c,a,d,e)};fn({local:identity(PADANG_LAYOUT.centre),heightAt:()=>0,triangle,quad,stats,centreFor:null});return {pts,stats}};
test('venues are placed at the Google Places coordinates',()=>{
 assert.deepEqual(PADANG_LAYOUT.centre,[115.23037,5.30930]);
 assert.deepEqual(POOL_LAYOUT.centre,[115.22956,5.30720]);
 assert.deepEqual(STADIUM_LAYOUT.centre,[115.23033,5.30660]);
});
test('padang and pool geometry stays inside their footprints and above road level',()=>{
 for(const [fn,layout] of [[addPadang,PADANG_LAYOUT],[addPool,POOL_LAYOUT],[addLake,LAKE_LAYOUT]]){
  const pts=[],stats={};const triangle=(c,...p)=>pts.push(...p);const quad=(c,a,b,d,e)=>{triangle(c,a,b,d);triangle(c,a,d,e)};
  fn({local:identity(layout.centre),heightAt:()=>0,triangle,quad,stats});
  const {halfWidth,halfLength}=layout.footprint;
  for(const p of pts){assert(Math.abs(p[0])<=halfWidth+5,`x ${p[0]} outside`);assert(Math.abs(p[2])<=halfLength+10,`z ${p[2]} outside`);assert(p[1]>=-0.5&&p[1]<=10)}
 }
});
test('sports venues build when near the anchor and trees are kept clear of all venues',()=>{
 const pts=[],stats={};const triangle=(c,...p)=>pts.push(...p);const quad=(c,a,b,d,e)=>{triangle(c,a,b,d);triangle(c,a,d,e)};
 addSportsVenues({anchor:PADANG_LAYOUT.centre,radius:2000,local:identity(PADANG_LAYOUT.centre),heightAt:()=>0,triangle,quad,stats});
 assert.equal(stats.padangPitch,1);assert.equal(stats.poolDeck,1);assert.equal(stats.lakeWater,1);assert(stats.stadiumArches>0);
 for(const v of VENUES)assert.equal(venueTreeAllowed(v.centre),false,`${v.name} centre must be tree-free`);
 assert.equal(venueTreeAllowed([PADANG_LAYOUT.centre[0],PADANG_LAYOUT.centre[1]+0.002]),true);
 assert(venueDistance(POOL_LAYOUT.centre)<1);
});
