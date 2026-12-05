import assert from 'node:assert/strict';
import {test} from 'node:test';
import {airportRunwayGrade} from '../dist/airport-terrain.mjs';
import {cityDemTile,flattenCityDem} from '../dist/city-terrain.mjs';
import {runwayAt,runwayElevation,SIM_RUNWAY_BEARING} from '../dist/panorama-flights.mjs';
const tile=(lng,lat,z=15)=>({z,x:Math.floor((lng+180)/360*2**z),y:Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*2**z)});
const rad=Math.PI/180;
function edge(t,off){const [x,y]=runwayAt(t),a=(SIM_RUNWAY_BEARING+90)*rad;return [x+Math.sin(a)*off/(111320*Math.cos(y*rad)),y+Math.cos(a)*off/111320];}
test('both runway edges have a single uninterrupted grade; landscape blends outward',()=>{
 for(const t of [0,.1,.25,.5,.75,.9,1]){
  for(const off of [-45,-22.5,0,22.5,45]){
   const g=airportRunwayGrade(...edge(t,off));assert.equal(g.weight,1);
   assert(Math.abs(g.elevation-runwayElevation(t))<.002);
  }
  assert(airportRunwayGrade(...edge(t,100)).weight>0&&airportRunwayGrade(...edge(t,100)).weight<1);
  assert.equal(airportRunwayGrade(...edge(t,180)),null);
 }
 assert.equal(airportRunwayGrade(...runwayAt(0)).elevation,30.5);
 assert.equal(airportRunwayGrade(...runwayAt(1)).elevation,29);
});
test('writes smooth airport DEM heights and leaves rural pixels and alpha unchanged',()=>{
 const z=15,n=2**z,t=tile(...runwayAt(.50),z),size=256;
 assert(cityDemTile(t.z,t.x,t.y));
 const data=new Uint8ClampedArray(size*size*4);
 for(let i=0;i<data.length;i+=4){data[i]=128;data[i+1]=(i%17)*5+40;data[i+3]=255;}
 const before=data.slice(),patched=flattenCityDem(data,size,size,t);
 let centre=0,outside=0;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const index=(y*size+x)*4,lng=(t.x+(x+.5)/size)/n*360-180;
  const lat=Math.atan(Math.sinh(Math.PI*(1-2*(t.y+(y+.5)/size)/n)))/rad;
  const g=airportRunwayGrade(lng,lat);
  assert.equal(patched[index+3],before[index+3]);
  if(g?.weight===1){
   const h=patched[index]*256+patched[index+1]+patched[index+2]/256-32768;
   assert(Math.abs(h-g.elevation)<.0021);centre++;
  }else if(!g){assert.equal(patched[index+1],before[index+1]);outside++;}
 }
 assert(centre>10&&outside>10);
});
