// CAAM eAIP WBKL AD 2.12, WGS84. Aircraft movements and airline assignments are simulations.
export const RUNWAY_SOURCE='https://aip.caam.gov.my/aip/eAIP/2026-10-29-AIRAC/html/eAIP/WM-AD-2.WBKL-en-MS.html';
const dms=(deg,min,sec)=>deg+min/60+sec/3600;
export const LABUAN_FLIGHT_RUNWAY=Object.freeze([
 Object.freeze([dms(115,14,31.20),dms(5,18,45.61)]),
 Object.freeze([dms(115,15,21.52),dms(5,17,31.85)])
]);
const lerp=(a,b,t)=>a+(b-a)*t;
export const runwayAt=t=>LABUAN_FLIGHT_RUNWAY[0].map((x,i)=>lerp(x,LABUAN_FLIGHT_RUNWAY[1][i],t));
export const LABUAN_FLIGHT_TARGET=Object.freeze(runwayAt(.5));
export const AIRFRAME_PROFILES=Object.freeze({
 A320:{family:'jet',length:1,span:1,engines:1},
 B738:{family:'jet',length:1.12,span:1.04,engines:1.12},
 AT76:{family:'propeller',length:.80,span:.83,engines:.75}
});
export function visualAircraftType(value=''){
 const key=String(value).toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(['A320','AIRBUSA320','A320200','A20N'].includes(key))return 'A320';
 if(['B738','B737800','737800','BOEING737800','B38M'].includes(key))return 'B738';
 if(['AT76','AT72','ATR72600','ATR72'].includes(key))return 'AT76';
 return null;
}
export const SIM_AIRLINES=Object.freeze([
 Object.freeze({name:'AirAsia',label:'Airbus A320',demoType:'A320',paint:'#dc2533',trim:'#fff6f4'}),
 Object.freeze({name:'Malaysia Airlines',label:'Boeing 737-800',demoType:'B738',paint:'#fafafa',trim:'#a9b5be'}),
 Object.freeze({name:'AirBorneo',label:'ATR 72-600',demoType:'AT76',paint:'#f8fbff',trim:'#2d78bf'})
]);
export const DEMO_DURATION=34;
const rad=Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const SIM_RUNWAY_BEARING=(()=>{const [a,b]=LABUAN_FLIGHT_RUNWAY,lat=LABUAN_FLIGHT_TARGET[1]*rad;return (Math.atan2((b[0]-a[0])*Math.cos(lat),b[1]-a[1])/rad+360)%360;})();
export function flightDemoPose(kind,elapsed,airline=SIM_AIRLINES[0]){
 if(!['arrival','departure'].includes(kind)||!Number.isFinite(elapsed)||elapsed<0||elapsed>=DEMO_DURATION)return null;
 let p,height,pitch,phase;
 if(kind==='arrival'){
  if(elapsed<15){const f=elapsed/15;p=lerp(-.50,.17,f);height=lerp(104,3.2,1-Math.pow(1-f,1.23));pitch=lerp(-.05,0,f);phase='Menghampiri';}
  else{const f=Math.min(1,(elapsed-15)/19);p=.17+.65*(2*f-f*f);height=3.2;pitch=0;phase='Mendarat';}
 }else{
  if(elapsed<15){const f=elapsed/15;p=.13+.49*f*f;height=3.2;pitch=f>.92?lerp(0,.075,(f-.92)/.08):0;phase='Di landasan';}
  else {const f=(elapsed-15)/19;p=lerp(.62,1.55,f);height=3.2+175*Math.pow(f,1.08);pitch=lerp(.075,.14,Math.min(1,f*2));phase='Berlepas';}
 }
 return {kind,p,height,pitch,phase,airline,aircraft:airline.demoType,coordinates:runwayAt(p),bearing:SIM_RUNWAY_BEARING,visible:true};
}
export function createFlightClock({now=Date.now}={}){
 let scenario=null;
 return {start(kind,i=0){if(!['arrival','departure'].includes(kind))return false;scenario={kind,airline:SIM_AIRLINES[i]||SIM_AIRLINES[0],started:now()};return true;},stop(){scenario=null;},frame(){return scenario?flightDemoPose(scenario.kind,(now()-scenario.started)/1000,scenario.airline):null;}};
}
// Illustrative camera along the same runway; not a pilot view or navigation guide.
export const runwayElevation=p=>lerp(30.5,29,clamp(p,0,1));
export function airportCameraFrame(state,{ground=runwayElevation(state?.p??.5),lens=38,side=0,tilt=0}={}){
 const p=state?.p??.50,focus=runwayAt(p);
 const dist=state?400:950,az=(SIM_RUNWAY_BEARING+82+side)*rad;
 const from=[focus[0]+Math.sin(az)*dist/(111320*Math.cos(focus[1]*rad)),focus[1]+Math.cos(az)*dist/111320];
 const height=state?.height??0;
 return {from,to:focus,fromAltitude:ground+height*.72+(state?134:430)+tilt*3,toAltitude:ground+height,fov:clamp(lens,24,64),bearing:(Math.atan2(-Math.sin(az),-Math.cos(az))/rad+360)%360};
}


// Cartographic overlay for the game view only, based on the published 45 m width.
export function runwayGraphic(){
 const angle=(SIM_RUNWAY_BEARING+90)*rad;
 const edge=(p,metres)=>{const [lon,lat]=runwayAt(p);return [lon+Math.sin(angle)*metres/(111320*Math.cos(lat*rad)),lat+Math.cos(angle)*metres/111320];};
 const a=edge(0,-22.5),b=edge(1,-22.5),c=edge(1,22.5),d=edge(0,22.5);
 return {type:'FeatureCollection',features:[
  {type:'Feature',properties:{part:'surface'},geometry:{type:'Polygon',coordinates:[[a,b,c,d,a]]}},
  {type:'Feature',properties:{part:'centre'},geometry:{type:'LineString',coordinates:[runwayAt(.025),runwayAt(.975)]}},
  {type:'Feature',properties:{part:'marking'},geometry:{type:'MultiLineString',coordinates:[
    [edge(.005,-20),edge(.995,-20)],[edge(.005,20),edge(.995,20)],
    ...[.012,.988].flatMap(p=>[-14,-10,-6,6,10,14].map(x=>[edge(p-.004,x),edge(p+.004,x)])),
  ]}},
 ]};
}
