import {AIRPORT_TERRAIN_BOUNDS,airportRunwayGrade} from './airport-terrain.mjs?v=publicbank-20261206';
import {SPORTS_CAMPUS_RING} from './sports-layout.mjs?v=publicbank-20261206';
// Bounded terrain correction for Victoria town and the inland sports campus.
// Each area blends back to source elevation across its surrounding 180 metres.
export const CITY_FLAT_RING=[[115.232,5.267],[115.2588,5.267],[115.2603,5.278],[115.2545,5.2895],[115.235,5.291],[115.229,5.282],[115.232,5.267]];
export const CITY_TERRAIN_PROTOCOL='labuan-city-dem';
const origin=[115.245,5.28],sx=111320*Math.cos(origin[1]*Math.PI/180),xy=p=>[(p[0]-origin[0])*sx,(p[1]-origin[1])*111320],registered=new WeakSet();
const regions=[CITY_FLAT_RING,SPORTS_CAMPUS_RING].map(points=>({ring:points.map(xy),bounds:{west:Math.min(...points.map(p=>p[0]))-180/sx,east:Math.max(...points.map(p=>p[0]))+180/sx,south:Math.min(...points.map(p=>p[1]))-180/111320,north:Math.max(...points.map(p=>p[1]))+180/111320}}));
function regionWeight(point,{ring,bounds}){
 if(point[0]<bounds.west||point[0]>bounds.east||point[1]<bounds.south||point[1]>bounds.north)return 0;
 const [x,y]=xy(point);let inside=false,distanceSq=Infinity;
 for(let i=1;i<ring.length;i++){const a=ring[i-1],b=ring[i];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));distanceSq=Math.min(distanceSq,(x-a[0]-q*dx)**2+(y-a[1]-q*dy)**2);
 }
 if(inside)return 1;if(distanceSq>=180*180)return 0;const t=Math.sqrt(distanceSq)/180;return 1-t*t*(3-2*t);
}
export function cityTerrainWeight(point){return Math.max(...regions.map(region=>regionWeight(point,region)))}
const demBounds=[...regions.map(({bounds})=>bounds),AIRPORT_TERRAIN_BOUNDS];
const latitude=y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI;
export function cityDemTile(z,x,y){const n=2**z,west=x/n*360-180,east=(x+1)/n*360-180,north=latitude(y/n),south=latitude((y+1)/n);return demBounds.some(bounds=>west<bounds.east&&east>bounds.west&&south<bounds.north&&north>bounds.south)}
export function flattenCityDem(data,width,height,{z,x,y}){
 const n=2**z;for(let py=0;py<height;py++){const lat=latitude((y+(py+.5)/height)/n);if(!demBounds.some(bounds=>lat>=bounds.south&&lat<=bounds.north))continue;for(let px=0;px<width;px++){
  const offset=(py*width+px)*4;if(data[offset+3]===0)continue;const lng=(x+(px+.5)/width)/n*360-180,weight=cityTerrainWeight([lng,lat]),runway=airportRunwayGrade(lng,lat);if(!weight&&!runway)continue;
  const sourceElevation=data[offset]*256+data[offset+1]+data[offset+2]/256-32768,cityElevation=sourceElevation*(1-weight);
  const elevation=runway?cityElevation+(runway.elevation-cityElevation)*runway.weight:cityElevation;
  const encoded=Math.max(0,Math.min(16777215,Math.round((elevation+32768)*256)));
  data[offset]=encoded>>>16;data[offset+1]=(encoded>>>8)&255;data[offset+2]=encoded&255;
 }}return data;
}
async function flattenPng(buffer,tile){
 const blob=new Blob([buffer],{type:'image/png'});let bitmap,objectURL;
 try{
  if(typeof createImageBitmap==='function')bitmap=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  else{objectURL=URL.createObjectURL(blob);bitmap=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('City elevation image could not be decoded'));img.src=objectURL})}
  let canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(bitmap.width,bitmap.height):null,context=canvas?.getContext('2d',{willReadFrequently:true});if(!context&&typeof document!=='undefined'){canvas=Object.assign(document.createElement('canvas'),{width:bitmap.width,height:bitmap.height});context=canvas.getContext('2d',{willReadFrequently:true})}if(!context)throw Error('City elevation canvas unavailable');context.drawImage(bitmap,0,0);const pixels=context.getImageData(0,0,canvas.width,canvas.height);flattenCityDem(pixels.data,canvas.width,canvas.height,tile);context.putImageData(pixels,0,0);
  const output=canvas.convertToBlob?await canvas.convertToBlob({type:'image/png'}):await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!output)throw Error('City elevation encoding unavailable');return output.arrayBuffer();
 }finally{bitmap?.close?.();if(objectURL)URL.revokeObjectURL(objectURL)}
}
export function registerCityTerrain(gl,sourceTiles){
 if(!gl.addProtocol)return sourceTiles;
 if(!registered.has(gl)){gl.addProtocol(CITY_TERRAIN_PROTOCOL,async(params,controller)=>{
  const match=params.url.match(/\/(\d+)\/(\d+)\/(\d+)\.png(?:\?.*)?$/);if(!match)throw Error('Invalid city terrain tile');const [z,x,y]=match.slice(1).map(Number),url=sourceTiles.replace('{z}',z).replace('{x}',x).replace('{y}',y),response=await fetch(url,{signal:controller?.signal});if(!response.ok)throw Error('Elevation tile unavailable');const buffer=await response.arrayBuffer();
  return {data:cityDemTile(z,x,y)?await flattenPng(buffer,{z,x,y}):buffer};
 });registered.add(gl)}
 return `${CITY_TERRAIN_PROTOCOL}://terrarium/{z}/{x}/{y}.png`;
}
