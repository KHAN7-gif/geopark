import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCameraDirector} from '../dist/camera-director.mjs';
import {TOWN_PLACES} from '../dist/town-scene.mjs';

const mosque=TOWN_PLACES.find(p=>p.properties.name==='Masjid Jamek An-Nur');
test('Orbit targets An-Nur rather than the explorer, rotates, and releases on manual control',()=>{
 assert(mosque);
 const frames=new Map(),poses=[];
 const previous=globalThis.window;
 let id=0;
 globalThis.window={innerWidth:390,requestAnimationFrame(fn){frames.set(++id,fn);return id;},cancelAnimationFrame(i){frames.delete(i);}};
 try{
  const map={getCenter:()=>({lng:115.24,lat:5.23}),getBearing:()=>25,easeTo:p=>poses.push(p),jumpTo:p=>poses.push(p)};
  const director=createCameraDirector(map,{isReady:()=>true,getState:()=>({position:[5.23,115.24]})});
  director.setMode('orbit',{point:mosque.geometry.coordinates,bearing:25});
  assert.deepEqual(poses[0].center,mosque.geometry.coordinates);
  assert.equal(poses[0].zoom,18.6);
  assert.equal(poses[0].padding.bottom,130);
  for(const t of [100,200,300]){const [key,frame]=frames.entries().next().value;frames.delete(key);frame(t);}
  assert(poses.at(-1).bearing>25);
  director.setFollowing(false);
  assert.equal(frames.size,0);
 }finally{if(previous)globalThis.window=previous;else delete globalThis.window;}
});
test('Reduced motion opens a stationary 3D view of An-Nur',()=>{
 const poses=[];
 const director=createCameraDirector({getBearing:()=>0,easeTo:p=>poses.push(p)},{reducedMotion:true,isReady:()=>true,getState:()=>null});
 director.setMode('orbit',{point:mosque.geometry.coordinates,bearing:25});
 assert.deepEqual(poses[0].center,mosque.geometry.coordinates);
 assert.equal(poses[0].duration,0);
});
