import test from 'node:test';
import assert from 'node:assert/strict';
import {cityTerrainWeight,cityDemTile,flattenCityDem,registerCityTerrain,CITY_TERRAIN_PROTOCOL} from '../dist/city-terrain.mjs';
import {PURUN_SITES} from '../dist/purun-layout.mjs';
import {ANNUR_PLACE} from '../dist/annur-layout.mjs';
import {PERBADANAN_PLACE} from '../dist/perbadanan-layout.mjs';
const tile=(lng,lat,z=14)=>({z,x:Math.floor((lng+180)/360*2**z),y:Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*2**z)});
const height=(data,i)=>(data[i]*256+data[i+1]+data[i+2]/256-32768);
function pixels(h,size=256){const data=new Uint8ClampedArray(size*size*4),encoded=Math.round((h+32768)*256);for(let i=0;i<data.length;i+=4){data[i]=encoded>>>16;data[i+1]=(encoded>>>8)&255;data[i+2]=encoded&255;data[i+3]=255}return data}
test('Victoria town and all central landmarks are flat with a gradual boundary and unchanged rural terrain',()=>{
 for(const p of [...PURUN_SITES.map(s=>s.centre),ANNUR_PLACE.geometry.coordinates,PERBADANAN_PLACE.geometry.coordinates,[115.245,5.276],[115.248,5.273],[115.24172,5.28311]])assert.equal(cityTerrainWeight(p),1);
 for(const p of [[115.25,5.32],[115.2556,5.3814],[115.28,5.28]])assert.equal(cityTerrainWeight(p),0);const edge=cityTerrainWeight([115.22815,5.282]);assert.ok(edge>0&&edge<1);
});
test('DEM correction changes city ground to zero metres and retains source pixels outside the city',()=>{
 const t=tile(115.245,5.28),data=pixels(90);data[3]=0;const before=new Uint8ClampedArray(data);flattenCityDem(data,256,256,t);let flat=0,unchanged=0,transition=0;
 for(let i=0;i<data.length;i+=4){assert.equal(data[i+3],before[i+3]);const h=height(data,i);assert.ok(h>=0&&h<=90);if(h===0)flat++;else if(h===90)unchanged++;else transition++}assert.ok(flat>0);assert.ok(unchanged>0);assert.ok(transition>0);assert.deepEqual([...data.slice(0,4)],[...before.slice(0,4)]);
 const rural=pixels(135),ruralBefore=new Uint8ClampedArray(rural);const r=tile(115.25,5.34);flattenCityDem(rural,256,256,r);assert.deepEqual(rural,ruralBefore);assert.equal(cityDemTile(r.z,r.x,r.y),false);
});
test('custom terrain protocol registers once and passes rural tiles through without decoding',async()=>{
 const previousFetch=globalThis.fetch,handlers=new Map(),gl={addProtocol:(id,fn)=>handlers.set(id,fn)},buffer=new Uint8Array([137,80,78,71]).buffer,controller=new AbortController();let signal,url;
 globalThis.fetch=async(u,options)=>{url=u;signal=options.signal;return {ok:true,arrayBuffer:async()=>buffer}};
 try{const source='https://example.test/{z}/{x}/{y}.png';assert.equal(registerCityTerrain(gl,source),`${CITY_TERRAIN_PROTOCOL}://terrarium/{z}/{x}/{y}.png`);registerCityTerrain(gl,source);assert.equal(handlers.size,1);const t=tile(115.25,5.34),result=await handlers.get(CITY_TERRAIN_PROTOCOL)({url:`${CITY_TERRAIN_PROTOCOL}://terrarium/${t.z}/${t.x}/${t.y}.png`},controller);assert.equal(result.data,buffer);assert.equal(signal,controller.signal);assert.equal(url,`https://example.test/${t.z}/${t.x}/${t.y}.png`)}finally{globalThis.fetch=previousFetch}
});
test('covered tile protocol decodes, patches and re-encodes a PNG and releases its bitmap',async()=>{
 const original={fetch:globalThis.fetch,createImageBitmap:globalThis.createImageBitmap,OffscreenCanvas:globalThis.OffscreenCanvas};let closed=false,written=false;const data=pixels(48);globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});globalThis.createImageBitmap=async()=>({width:256,height:256,close(){closed=true}});globalThis.OffscreenCanvas=class{constructor(w,h){this.width=w;this.height=h}getContext(){return {drawImage(){},getImageData:()=>({data}),putImageData(){written=true}}}async convertToBlob(){return new Blob([new Uint8Array([137,80,78,71])],{type:'image/png'})}};
 try{let handler;registerCityTerrain({addProtocol:(id,fn)=>handler=fn},'https://example.test/{z}/{x}/{y}.png');const t=tile(115.245,5.28),result=await handler({url:`${CITY_TERRAIN_PROTOCOL}://terrarium/${t.z}/${t.x}/${t.y}.png`},new AbortController());assert.ok(result.data instanceof ArrayBuffer);assert.equal(written,true);assert.equal(closed,true);assert.ok(data.some((v,i)=>i%4===1&&v===0))}finally{Object.assign(globalThis,original)}
});
