export {BIRDPARK_PLACE} from './birdpark-layout.mjs?v=perbadanan-facades-20261202';
export {CHIMNEY_PLACE} from './chimney-layout.mjs?v=perbadanan-facades-20261202';
export {MARINE_CANOPY_PLACE} from './sea-complex-layout.mjs?v=perbadanan-facades-20261202';
export {SPORTS_VIEWS} from './sports-layout.mjs?v=perbadanan-facades-20261202';
export {PURUN_PLACES} from './purun-layout.mjs?v=perbadanan-facades-20261202';
export {ANNUR_PLACE} from './annur-layout.mjs?v=perbadanan-facades-20261202';
export {navigationCard} from './navigation-card.mjs?v=perbadanan-facades-20261202';
export {MARINA_VIEW} from './marina-layout.mjs?v=perbadanan-facades-20261202';
export {SUPERADMIN_KEY,SUPERADMIN_XP,superadminEnabled,scopedGameStorage,superadminURL,superadminInventory,superadminPreviewRecords} from './superadmin.mjs?v=perbadanan-facades-20261202';
export {ambientDemoURL,createAmbientMap,ambientPreferences,ambientMix} from './ambient-scene.mjs?v=perbadanan-facades-20261202';
export {createAmbientAudio} from './ambient-audio.mjs?v=perbadanan-facades-20261202';
export {createGameAlbum,ALBUM_LIMIT} from './game-album.mjs?v=perbadanan-facades-20261202';
export {photoLabel,photoFilename} from './game-camera.mjs?v=perbadanan-facades-20261202';
export {townInteractionCard} from './town-interactions.mjs?v=perbadanan-facades-20261202';
export {createRoamControls} from './roam-controls.mjs?v=perbadanan-facades-20261202';
export {TOWN_PLACES} from './town-scene.mjs?v=perbadanan-facades-20261202';
export {viewerPreferences,viewportLabel} from './map-viewer.mjs?v=perbadanan-facades-20261202';
import {validSeaPath,pathMetres} from './marine-geometry.mjs?v=perbadanan-facades-20261202';
export {MARINE_DATA,prepareMarineRoute} from './marine-planner.mjs?v=perbadanan-facades-20261202';
export {createWeatherClient} from './weather-client.mjs?v=perbadanan-facades-20261202';
export {weatherPresentation,labuanTimePhase} from './weather-engine.mjs?v=perbadanan-facades-20261202';
export {hudPreferences,toggleHudPart} from './hud-preferences.mjs?v=perbadanan-facades-20261202';
export {createGameSound} from './game-sound.mjs?v=perbadanan-facades-20261202';
export {travelOptions,requiresWalkingApproach,accessDescription} from './access-policy.mjs?v=perbadanan-facades-20261202';
import {travelOptions} from './access-policy.mjs?v=perbadanan-facades-20261202';
export {compassHeading,navigationHUD} from './navigation-hud.mjs?v=perbadanan-facades-20261202';
export {certificateState,certificateSVG} from './certificate-engine.mjs?v=perbadanan-facades-20261202';
export {GUIDE_TOPICS,guideAdvice} from './guide-engine.mjs?v=perbadanan-facades-20261202';
export {achievementState} from './achievements.mjs?v=perbadanan-facades-20261202';
export {challengeSpec,challengeLabel,scoreChallenge} from './challenge-engine.mjs?v=perbadanan-facades-20261202';
export {distanceTotals,defaultRewards,rewardTotals,validateRewards,creditRewards,mergeRewards,REWARD_INTERVAL_MS,REWARD_XP} from './travel-rewards.mjs?v=perbadanan-facades-20261202';
import {TRANSPORTS,modeDuration} from './transport-shop.mjs?v=perbadanan-facades-20261202';
export {TRANSPORTS,defaultShop,earnedXP,spentXP,availableXP,validateShop,purchaseTransport,mergeShop,modeDuration} from './transport-shop.mjs?v=perbadanan-facades-20261202';
export const TIME_RATIO=3;
export const ISLAND_SITES=new Set(['G6','G7','B3','B4','C6','C7','C8','C9','C10']);
const finite=(n,min=0,max=Infinity)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
export function distanceMetres(a,b){const r=x=>x*Math.PI/180;const v=Math.sin(r(b[0]-a[0])/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(r(b[1]-a[1])/2)**2;return 6371000*2*Math.atan2(Math.sqrt(v),Math.sqrt(Math.max(0,1-v)))}
export function validateRoute(r){if(r?.legs){if(!Array.isArray(r.legs)||r.legs.length<2||r.legs.length>3||r.legs.some(l=>l.legs))throw Error('Invalid access legs');const combined=combineRouteLegs(r.legs);if(r.mode!==combined.mode||Math.abs(r.durationSeconds-combined.durationSeconds)>.01||Math.abs(r.distanceMetres-combined.distanceMetres)>.01||JSON.stringify(r.path)!==JSON.stringify(combined.path))throw Error('Invalid combined route');return combined}if(!r||!finite(r.durationSeconds,.001,86400)||!finite(r.distanceMetres,0,200000)||!Array.isArray(r.path)||r.path.length<2||r.path.length>20000||!r.path.every(p=>Array.isArray(p)&&p.length===2&&finite(p[0],5.1,5.5)&&finite(p[1],115,115.45))||!Array.isArray(r.segmentSeconds)||r.segmentSeconds.length!==r.path.length-1||!r.segmentSeconds.every(n=>finite(n,0,86400))||r.segmentSeconds.reduce((a,b)=>a+b,0)<=0||!finite(r.startAccessMetres,0,1500)||!finite(r.endAccessMetres,0,1500))throw Error('Invalid route');const mode=r.mode??'car';if(!Object.hasOwn(TRANSPORTS,mode)||!TRANSPORTS[mode].available)throw Error('Unsupported transport');const sourceSeconds=r.sourceSeconds??r.durationSeconds;if(!finite(sourceSeconds,.001,86400))throw Error('Invalid source duration');if(r.mode!==undefined&&Math.abs(modeDuration(mode,r.distanceMetres,sourceSeconds)-r.durationSeconds)>.01)throw Error('Invalid mode duration');if(TRANSPORTS[mode].domain==='sea'&&(r.provider!=='GEOPARK-MARINE'||!validSeaPath(r.path)||Math.abs(pathMetres(r.path)-r.distanceMetres)>2))throw Error('Invalid sea corridor');return {mode,sourceSeconds,path:r.path.map(p=>[...p]),segmentSeconds:[...r.segmentSeconds],durationSeconds:r.durationSeconds,distanceMetres:r.distanceMetres,startAccessMetres:r.startAccessMetres,endAccessMetres:r.endAccessMetres,provider:TRANSPORTS[mode].domain==='sea'?'GEOPARK-MARINE':r.provider==='GEOPARK-ACCESS'?'GEOPARK-ACCESS':'OSRM'};}

export function combineAccessRoute(vehicle,walk){return combineRouteLegs([vehicle,walk])}
export function combineRouteLegs(input){
 if(!Array.isArray(input)||input.length<2||input.length>3||input.some(l=>l.legs))throw Error('Invalid access route');const legs=input.map(validateRoute),vehicles=legs.filter(l=>['car','bus','motor','perahu','boat','boat_vip'].includes(l.mode));
 if(vehicles.length!==1||legs.some(l=>!['walk','car','bus','motor','perahu','boat','boat_vip'].includes(l.mode))||legs.slice(1).some((l,i)=>distanceMetres(legs[i].path.at(-1),l.path[0])>25))throw Error('Invalid walking transfer');
 const distance=legs.reduce((a,l)=>a+l.distanceMetres,0),duration=legs.reduce((a,l)=>a+l.durationSeconds,0);if(distance>200000||duration>86400)throw Error('Access route too long');
 const weights=leg=>{const sum=leg.segmentSeconds.reduce((a,b)=>a+b,0),moving=leg.durationSeconds-(leg.mode==='bus'?120:0);return leg.segmentSeconds.map(s=>s/sum*moving)};
 return {mode:vehicles[0].mode,sourceSeconds:legs.reduce((a,l)=>a+l.sourceSeconds,0),path:legs.flatMap((l,i)=>i?l.path.slice(1):l.path),segmentSeconds:legs.flatMap(weights),durationSeconds:duration,distanceMetres:distance,startAccessMetres:legs[0].startAccessMetres,endAccessMetres:legs.at(-1).endAccessMetres,provider:TRANSPORTS[vehicles[0].mode].domain==='sea'?'GEOPARK-MIXED':'OSRM',legs};
}
export function routeModeAt(route,index){let offset=0;for(const leg of route.legs||[route]){offset+=leg.path.length-1;if(index<offset)return leg.mode||'car'}return route.legs?.at(-1).mode||route.mode||'car'}
function journeyAtLegs(j,now){
 const durations=j.route.legs.map(l=>Math.ceil(l.durationSeconds/TIME_RATIO*1000)),gameMs=durations.reduce((a,b)=>a+b,0),elapsed=Math.max(0,(j.pausedAt??now)-j.startedAt-j.pausedMs);let before=0,offset=0;
 for(let i=0;i<j.route.legs.length;i++){const leg=j.route.legs[i];if(elapsed<before+durations[i]||i===j.route.legs.length-1){const state=journeyAt({route:leg,startedAt:now-Math.max(0,elapsed-before),pausedMs:0,pausedAt:null},now);return {...state,legIndex:i,index:offset+state.index,gameMs,fraction:Math.min(1,elapsed/gameMs),remainingMs:Math.max(0,gameMs-elapsed),arrived:elapsed>=gameMs}}before+=durations[i];offset+=leg.path.length-1}
}
export function normaliseRoadResponse(data,mode='car'){if(data?.code!=='Ok'||!data.routes?.[0]||data.waypoints?.length!==2)throw Error('No route');const r=data.routes[0],seconds=r.legs?.flatMap(l=>l.annotation?.duration||[])||[];if(r.geometry?.type!=='LineString')throw Error('Invalid geometry');return validateRoute({path:r.geometry.coordinates.map(p=>[p[1],p[0]]),segmentSeconds:seconds,mode,sourceSeconds:r.duration,durationSeconds:modeDuration(mode,r.distance,r.duration),distanceMetres:r.distance,startAccessMetres:data.waypoints[0].distance,endAccessMetres:data.waypoints[1].distance});}
export function validateJourney(j,sites,now=Date.now()){if(!j||j.version!==1||!Number.isSafeInteger(j.startedAt)||!sites.some(s=>s.id===j.fromId)||!sites.some(s=>s.id===j.toId)||!finite(j.startedAt,1,now+60000)||!finite(j.pausedMs,0,now-j.startedAt+60000)||(j.pausedAt!==null&&!finite(j.pausedAt,j.startedAt,now+60000)))throw Error('Invalid journey');const from=sites.find(s=>s.id===j.fromId),to=sites.find(s=>s.id===j.toId);const route=validateRoute(j.route);if(!travelOptions(from,to).includes(route.mode))throw Error('Unsupported transport for access');if(distanceMetres(route.path[0],[from.lat,from.lng])>1500||distanceMetres(route.path.at(-1),[to.lat,to.lng])>1500)throw Error('Wrong route endpoints');return {version:1,fromId:j.fromId,toId:j.toId,route,startedAt:j.startedAt,pausedMs:j.pausedMs,pausedAt:j.pausedAt};}
export function journeyAt(j,now=Date.now()){if(j.route.legs)return journeyAtLegs(j,now);const gameMs=Math.ceil(j.route.durationSeconds/TIME_RATIO*1000),elapsedMs=Math.max(0,(j.pausedAt??now)-j.startedAt-j.pausedMs),fraction=Math.min(1,elapsedMs/gameMs),waitMs=j.route.mode==='bus'?120000/TIME_RATIO:0,movingFraction=Math.max(0,Math.min(1,(elapsedMs-waitMs)/Math.max(1,gameMs-waitMs))),sum=j.route.segmentSeconds.reduce((a,b)=>a+b,0),target=movingFraction*sum;if(elapsedMs<waitMs)return {mode:j.route.mode||'car',fraction,position:[...j.route.path[0]],index:0,waiting:true,remainingMs:Math.max(0,gameMs-elapsedMs),gameMs,arrived:false};let spent=0,index=0;while(index<j.route.segmentSeconds.length-1&&spent+j.route.segmentSeconds[index]<=target){spent+=j.route.segmentSeconds[index];index++}const duration=j.route.segmentSeconds[index],part=duration>0?Math.min(1,Math.max(0,(target-spent)/duration)):1,a=j.route.path[index],b=j.route.path[index+1];const position=fraction>=1?[...j.route.path.at(-1)]:[a[0]+(b[0]-a[0])*part,a[1]+(b[1]-a[1])*part];return {mode:routeModeAt(j.route,index),fraction,position,index,waiting:elapsedMs<waitMs,remainingMs:Math.max(0,gameMs-elapsedMs),gameMs,arrived:fraction>=1};}
export function formatClock(ms){const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;}
export function routeURL(a,b,mode='car'){const root=mode==='walk'?'https://routing.openstreetmap.de/routed-foot':'https://router.project-osrm.org';return `${root}/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson&annotations=true&steps=false`;}
