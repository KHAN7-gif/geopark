import {PERBADANAN_TOWER,isPerbadanan} from './perbadanan-layout.mjs?v=mapsheet-20261202';

import {airportCameraFrame} from './panorama-flights.mjs?v=pesawat-20261205';

export const panoramaPlace = place => isPerbadanan(place?.properties);
export const PANORAMA_CAMERAS = {rooftop:'Rooftop',drone:'Dron',orbit:'Orbit'};
export const PANORAMA_WEATHER = {auto:'Cuaca semasa',morning:'Pagi',evening:'Petang',night:'Malam',midnight:'Tengah malam',dawn:'Subuh',rain:'Hujan',storm:'Hujan + kilat'};
export const wrapBearing = n => (n%360+360)%360;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n)),rad=Math.PI/180;
const towerHeight=PERBADANAN_TOWER.floors*PERBADANAN_TOWER.storeyHeight;
const centre=PERBADANAN_TOWER.centre;
const offset = (bearing,distance) => [centre[0]+Math.sin(bearing*rad)*distance/(111320*Math.cos(centre[1]*rad)),centre[1]+Math.cos(bearing*rad)*distance/111320];
export function startPanoramaPose(mode){
 return {bearing:mode==='orbit'?156:129,tilt:mode==='orbit'?25:mode==='drone'?28:9,lens:44};
}
export function adjustPanoramaPose(mode,pose,dx=0,dy=0,dz=0){
 return {bearing:wrapBearing(pose.bearing+dx),tilt:clamp(pose.tilt+dy,mode==='orbit'?12:7,mode==='orbit'?68:75),lens:clamp(pose.lens+dz,24,64)};
}
export function panoramaFrame(mode,pose,ground=0,flight=null){
 if(mode==='airport')return airportCameraFrame(flight,{lens:pose.lens,side:pose.bearing,tilt:pose.tilt});
 const bearing=wrapBearing(pose.bearing),angle=pose.tilt*rad;
 if(mode==='orbit'){
  const radius=68+(pose.lens-24)*2.6,toAltitude=ground+towerHeight*.64;
  return {from:offset(bearing,radius*Math.cos(angle)),to:centre,fromAltitude:toAltitude+Math.sin(angle)*radius,toAltitude,fov:43};
 }
 const fromAltitude=ground+towerHeight+(mode==='drone'?124:3.4);
 return {from:centre,to:offset(bearing,(fromAltitude-ground)/Math.tan(angle)),fromAltitude,toAltitude:ground,fov:pose.lens};
}
export function panoramaWeather(mode,live){
 if(mode==='auto'||!Object.hasOwn(PANORAMA_WEATHER,mode))return {look:live.look,weather:live,tone:null};
 const wet=mode==='rain'||mode==='storm';
 const look=mode==='morning'?'day':mode==='evening'||mode==='dawn'?'dusk':mode==='night'||mode==='midnight'?'night':'day';
 const tone=mode==='dawn'?{'sky-color':'#535578','horizon-color':'#f0a8ad','fog-color':'#a490a3','fog-ground-blend':.2}:mode==='midnight'?{'sky-color':'#07142c','horizon-color':'#233958','fog-color':'#304661'}:null;
 return {look,tone,weather:{look,condition:mode==='storm'?'storm':wet?'rain':'clear',raining:wet,cloudCover:mode==='storm'?94:wet?82:10}};
}

export function mountPanorama({panel,stage,getMap,enter,leave,getWeather,getLightning}){
 const $=id=>panel.querySelector('#'+id),surface=$('plPanoramaSurface');
 let active=false,camera='rooftop',weather='auto',poses={},pointer=new Map(),drawId=null,startRequest=0;
 const controls=(parent,choices,key,onClick)=>Object.entries(choices).map(([id,label])=>{
  const b=document.createElement('button');b.type='button';b.dataset[key]=id;b.textContent=label;b.onclick=()=>onClick(id);parent.append(b);return b;
 });
 const cameras=controls($('plPanoramaCameras'),PANORAMA_CAMERAS,'camera',id=>{camera=id;syncControls();schedule()});
 const moods=controls($('plPanoramaWeather'),PANORAMA_WEATHER,'weather',id=>{weather=id;syncControls();paintWeather()});
 function syncControls(){
  for(const b of cameras)b.setAttribute('aria-pressed',String(b.dataset.camera===camera));
  for(const b of moods)b.setAttribute('aria-pressed',String(b.dataset.weather===weather));
  $('plPanoramaMode').textContent=camera==='airport'?'Lapangan Terbang · LBU':camera==='orbit'?'Orbit · Keliling menara':camera==='drone'?'Dron · Pandangan udara':'Rooftop · Tingkat 11';
 }
 function paintWeather(){
  if(!active)return;
  const live=getWeather(),{look,tone,weather:data}=panoramaWeather(weather,live);
  stage.dataset.look=look;stage.dataset.weather=data.condition;stage.dataset.raining=String(data.raining);stage.dataset.lightning=String(getLightning());
  stage.style.setProperty('--weather-cloud-cover',String(Math.min(.72,(data.cloudCover||0)/100*.65)));
  getMap()?.setPanoramaWeather?.(look,data,tone);
 }
 function draw(){
  drawId=null;if(!active)return;
  const bearing=getMap()?.showPanorama?.(camera,poses[camera]);
  const direction=camera==='airport'?(bearing??airportCameraFrame(null).bearing):wrapBearing(poses[camera].bearing+(camera==='orbit'?180:0));
  const names=['U','TL','T','TG','S','BD','B','BL'];
  $('plPanoramaCompass').textContent=String(Math.round(direction)%360).padStart(3,'0')+'° '+names[Math.round(direction/45)%8];
 }
 const schedule=()=>{if(drawId===null)drawId=requestAnimationFrame(draw)};
 const move=(x,y,z)=>{if(!active)return;const p=poses[camera];poses[camera]=camera==='airport'?{bearing:clamp(p.bearing+x,-55,55),tilt:clamp(p.tilt+y,-14,22),lens:clamp(p.lens+z,24,64)}:adjustPanoramaPose(camera,p,x,y,z);schedule()};
 const gap=()=>{const [a,b]=pointer.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
 surface.onpointerdown=e=>{if(e.button!==0)return;surface.setPointerCapture(e.pointerId);pointer.set(e.pointerId,{x:e.clientX,y:e.clientY})};
 surface.onpointermove=e=>{
  const p=pointer.get(e.pointerId);if(!p)return;
  const before=gap();pointer.set(e.pointerId,{x:e.clientX,y:e.clientY});const after=gap();
  if(before>8&&after>8)move(0,0,Math.log(before/after)*42);
  else if(pointer.size===1)move((p.x-e.clientX)*.39,(p.y-e.clientY)*.24,0);
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,e=>pointer.delete(e.pointerId));
 surface.addEventListener('wheel',e=>{e.preventDefault();move(0,0,Math.sign(e.deltaY)*4)},{passive:false});
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.target!==surface)return;
  const keys={ArrowLeft:[-8,0,0],ArrowRight:[8,0,0],ArrowUp:[0,-5,0],ArrowDown:[0,5,0],'+':[0,0,-5],'=':[0,0,-5],'-':[0,0,5]};
  if(Object.hasOwn(keys,e.key)){e.preventDefault();move(...keys[e.key]);}
 });
 $('plPanoramaPlus').onclick=()=>move(0,0,-6);$('plPanoramaMinus').onclick=()=>move(0,0,6);
 const airportPose=()=>({bearing:0,tilt:0,lens:38});
 $('plPanoramaReset').onclick=()=>{poses[camera]=camera==='airport'?airportPose():startPanoramaPose(camera);schedule()};
 $('plPanoramaClose').onclick=close;
 async function open(){
  if(active)return;
  const request=++startRequest;
  if(!await enter()||request!==startRequest)return false;
  camera='rooftop';weather='auto';poses=Object.fromEntries(Object.keys(PANORAMA_CAMERAS).map(mode=>[mode,startPanoramaPose(mode)]));
  active=true;panel.hidden=false;stage.dataset.plPanorama='true';syncControls();draw();paintWeather();surface.focus({preventScroll:true});return true;
 }
 function close(){
  startRequest++;if(!active)return;
  active=false;panel.hidden=true;delete stage.dataset.plPanorama;pointer.clear();
  if(drawId!==null){cancelAnimationFrame(drawId);drawId=null;}
  getMap()?.exitPanorama?.();leave();
 }
 return {open,close,refreshWeather:paintWeather,isOpen:()=>active,lookAtAirport(){if(!active)return;camera='airport';poses.airport=airportPose();syncControls();schedule();}};
}
