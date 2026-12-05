import {runwayGraphic,RUNWAY_SOURCE} from './panorama-flights.mjs?v=landasan-20261205';
import {panoramaFrame} from './pl-panorama.mjs?v=pesawat-20261205';
import {PERBADANAN_TOWER,PERBADANAN_OFFICE_FLOOR,perbadananOfficeView} from './perbadanan-layout.mjs?v=mapsheet-20261202';
import {addBirdparkLayers,paintBirdpark} from './birdpark-map.mjs?v=mapsheet-20261202';
import {birdparkWalkingData} from './birdpark-layout.mjs?v=mapsheet-20261202';
import {addChimneyLayers,paintChimney} from './chimney-map.mjs?v=mapsheet-20261202';
import {chimneyWalkingData} from './chimney-layout.mjs?v=mapsheet-20261202';
import {addSportsLayers,paintSports} from './sports-map.mjs?v=mapsheet-20261202';
import {sportsWalkingData} from './sports-layout.mjs?v=mapsheet-20261202';
import {registerCityTerrain} from './city-terrain.mjs?v=landasan-20261205';
import {addPurunLayers,paintPurun} from './purun-map.mjs?v=mapsheet-20261202';
import {addMarinaLayers,setMarinaQuality} from './marina-map.mjs?v=mapsheet-20261202';
import {createAmbientMap} from './ambient-scene.mjs?v=mapsheet-20261202';
import {captureMapPhoto} from './game-camera.mjs?v=mapsheet-20261202';
import {createTownInteractions} from './town-interactions.mjs?v=mapsheet-20261202';
import {createWalkingWorld,walkingSpawn,walkStep} from './free-roam.mjs?v=mapsheet-20261202';
import {TOWN_PLACES} from './town-scene.mjs?v=sekolah-annur-20261205';
import {addGameWorld,paintGameWorld} from './game-world.mjs?v=mapsheet-20261202';
import {viewerPreferences,applyViewerLayers} from './map-viewer.mjs?v=mapsheet-20261202';
import {MARINE_DATA} from './marine-data.mjs?v=mapsheet-20261202';
import {jettyFeatures} from './jetty-scene.mjs?v=mapsheet-20261202';
import {applyWeatherScene} from './weather-scene.mjs?v=mapsheet-20261202';
import {SATELLITE_TILES,qualityProfile,applyAdvancedQuality,switchBasemap} from './advanced-map.mjs?v=mapsheet-20261202';
import {createCameraDirector} from './camera-director.mjs?v=azan-orbit-20261205';
import {SCENE_LOOKS,applySceneLook,missionBeacons,addCoastalScenery} from './scenery.mjs?v=mapsheet-20261202';
import {navigationHUD} from './navigation-hud.mjs?v=mapsheet-20261202';
import {paintDepthShadows} from './depth-scene.mjs?v=mapsheet-20261202';
import {addSurroundingLayers,setSurroundingsVisible} from './surroundings.mjs?v=mapsheet-20261202';
// All geographic data uses WGS84 coordinates. No invented coastlines or roads.
export const TERRAIN_TILES='https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png';
export const BASEMAP_TILES='https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const lngLat=point=>[point[1],point[0]];
export function routeFeature(path=[]){return {type:'Feature',properties:{},geometry:{type:'LineString',coordinates:path.map(lngLat)}}}
let library;
function loadLibrary(){
  if(window.maplibregl)return Promise.resolve(window.maplibregl);
  if(library)return library;
  library=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=new URL('vendor/maplibre-gl.js',import.meta.url).href;
    const timeout=setTimeout(()=>{script.remove();reject(Error('3D library timeout'))},20000);
    script.onload=()=>{clearTimeout(timeout);window.maplibregl?resolve(window.maplibregl):reject(Error('3D unavailable'))};
    script.onerror=()=>{clearTimeout(timeout);script.remove();reject(Error('3D library unavailable'))};document.head.append(script);
  }).catch(error=>{library=null;throw error});return library;
}
export async function createJourney3D({element,onSelect,onInteract,onPlace=()=>{},onNotice,onFailure,onEnvironment=()=>{},onViewport=()=>{},layers=null,look='dusk',cameraMode='close',basemap='satellite',quality='auto',onBasemapChange=()=>{},reducedMotion=false,flightClock=null}){
  const gl=await loadLibrary(),cityTerrainTiles=registerCityTerrain(gl,TERRAIN_TILES);const device={ratio:window.devicePixelRatio||1,memory:typeof navigator!=='undefined'?navigator.deviceMemory:0,cores:typeof navigator!=='undefined'?navigator.hardwareConcurrency:0};let graphics=qualityProfile(quality,device),basemapId=['game','street','satellite'].includes(basemap)?basemap:'game';
  const map=new gl.Map({container:element,center:[115.23,5.30],zoom:11.5,pitch:52,bearing:0,maxPitch:75,maxZoom:20,minZoom:8,
    attributionControl:{compact:true},maxBounds:[[114.85,4.95],[115.65,5.7]],canvasContextAttributes:{antialias:true},
    style:{version:8,sky:{'sky-color':'#80b4d6','horizon-color':'#e8e9c7','fog-color':'#d5dfcc','sky-horizon-blend':.55,'horizon-fog-blend':.6,'fog-ground-blend':.25},light:{anchor:'map',color:'#fff2d3',intensity:.45,position:[1.5,150,45]},sources:{
      basemap:{type:'raster',tiles:[BASEMAP_TILES],tileSize:256,maxzoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'},
      satellite:{type:'raster',tiles:[SATELLITE_TILES],tileSize:256,maxzoom:19,attribution:'Imagery © Esri, Vantor, Earthstar Geographics, and the GIS User Community'},
      elevation:{type:'raster-dem',tiles:[cityTerrainTiles],tileSize:256,maxzoom:15,encoding:'terrarium',attribution:'Terrain: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen / AWS Open Data</a>'}
    },layers:[{id:'base',type:'raster',source:'basemap',layout:{visibility:basemapId!=='satellite'?'visible':'none'}},{id:'base-satellite',type:'raster',source:'satellite',layout:{visibility:basemapId==='satellite'?'visible':'none'}},{id:'relief',type:'hillshade',source:'elevation',paint:{'hillshade-shadow-color':'#536747','hillshade-highlight-color':'#fff8df','hillshade-exaggeration':.3}}],terrain:{source:'elevation',exaggeration:1}}
  });
  let townInteractions=createTownInteractions(TOWN_PLACES);
  let ambientMap=createAmbientMap(null);
  let roaming=null,walkingWorld=createWalkingWorld(birdparkWalkingData(chimneyWalkingData(sportsWalkingData(null))));
  let townLife=null,townLifeLoading=false,townLifeEnabled=true;
  let environmentData=null,roadData=null,village=null,villageLoading=false,villageFailed=false;
  let landmarkColour='auto',weatherState=null,panorama=null,panoramaTone=null,flightScene=null,flightSceneLoading=false,flightFailure=false,visibleLayers=viewerPreferences({layers}).layers;
  function reportViewport(){if(destroyed)return;const center=map.getCenter?.()||{lat:5.30,lng:115.23};onViewport({lat:center.lat,lng:center.lng,zoom:map.getZoom?.()||11.5,bearing:map.getBearing(),pitch:map.getPitch?.()||52})}
  map.on('moveend',()=>{syncOfficeCamera();reportViewport();refreshTownLabels()});
  let lookId=SCENE_LOOKS[look]?look:'dusk',waveTimer=null,wavePhase=0;
  let loaded=false,destroyed=false,pending=null,previewRequested=false,cityRequested=false,placeRequested=null,placeZoom=17.9,placeView={},lastRoute=null,lastDone='',terrainErrors=0,tileErrors=0,satelliteErrors=0;
  let officeCamera=false;let townLabelKey='';const markers=new Map();let player=null,explorer=null,following=false,surroundings=true,environmentReady=false,heading=0;const environmentAbort=new AbortController();
  const director=createCameraDirector(map,{getState:()=>pending,isReady:()=>loaded,reducedMotion,frameRate:graphics.fps});director.setMode(cameraMode);
  const timeout=setTimeout(()=>{if(!loaded&&!destroyed)onFailure('Paparan 3D tidak dapat dimuatkan. Peta 2D dipulihkan.')},25000);
  map.addControl(new gl.NavigationControl({visualizePitch:true}),'top-right');
  // Stop the follow loop before a native control starts its own zoom animation.
  // zoomstart alone may not fire again while the follow camera is already zooming.
  function releaseCamera(){following=false;director.setFollowing(false);onInteract()}
  const container=map.getContainer?.();
  async function enableFlights(){
    if(!panorama||destroyed||!loaded||!flightClock?.frame()||flightFailure||flightSceneLoading)return;
    if(flightScene){flightScene.setVisible(true);return}
    flightSceneLoading=true;
    try{
      const {createPanoramaFlightLayer}=await import('./panorama-flights-layer.mjs?v=pesawat-20261205');
      if(!panorama||destroyed||!flightClock.frame())return;
      flightScene=createPanoramaFlightLayer(gl,{clock:flightClock,reducedMotion,onFailure:()=>{flightFailure=true;onNotice('Paparan pesawat 3D tidak tersedia pada pelayar ini.')}});
      map.addLayer(flightScene.layer);flightScene.setVisible(true);
    }catch{flightFailure=true;onNotice('Paparan pesawat 3D tidak tersedia pada pelayar ini.');}finally{flightSceneLoading=false;}
  }
  function updateFlights(){
    if(!panorama)return;
    const frame=flightClock?.frame();
    if(frame)void enableFlights();else flightScene?.setVisible(false);
    if(panorama.mode==='airport'&&!reducedMotion)renderPanorama();
  }
  function showAirportRunway(visible){
    if(!loaded||destroyed)return;
    if(visible&&!map.getSource('pl-airport-runway')){
      map.addSource('pl-airport-runway',{type:'geojson',data:runwayGraphic(),attribution:'Runway geometry: CAAM eAIP · '+RUNWAY_SOURCE});
      map.addLayer({id:'pl-airport-surface',type:'fill',source:'pl-airport-runway',filter:['==',['get','part'],'surface'],paint:{'fill-color':'#444b57','fill-outline-color':'#c8ced3'}});
      map.addLayer({id:'pl-airport-markings',type:'line',source:'pl-airport-runway',filter:['==',['get','part'],'marking'],paint:{'line-color':'#ecf0f4','line-width':['interpolate',['linear'],['zoom'],13,.6,17,1.7,20,3]}});
      map.addLayer({id:'pl-airport-centre',type:'line',source:'pl-airport-runway',filter:['==',['get','part'],'centre'],paint:{'line-color':'#e8eff5','line-width':1.35,'line-dasharray':[4,5]}});
    }
    for(const id of ['pl-airport-surface','pl-airport-centre','pl-airport-markings'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility',visible?'visible':'none');
  }
  function renderPanorama(){
    if(!loaded||!panorama||destroyed)return;
    const ground=map.queryTerrainElevation?.(PERBADANAN_TOWER.centre)||0;
    const f=panoramaFrame(panorama.mode,panorama.pose,ground,flightClock?.frame());
    if(typeof map.calculateCameraOptionsFromTo!=='function')return;
    if(map.getVerticalFieldOfView?.()!==f.fov)map.setVerticalFieldOfView?.(f.fov);
    map.jumpTo({...map.calculateCameraOptionsFromTo(f.from,f.fromAltitude,f.to,f.toAltitude),padding:{top:0,right:0,bottom:0,left:0}});
  }
  function showPanorama(mode,pose){
    if(!panorama){
      const c=map.getCenter();
      panorama={snapshot:{center:[c.lng,c.lat],elevation:map.getCameraTargetElevation?.()??0,zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing(),padding:map.getPadding()},maxPitch:map.getMaxPitch?.()??75,fov:map.getVerticalFieldOfView?.(),wasOffice:officeCamera};
      following=false;director.setFollowing(false);map.stop?.();
      placeRequested=null;cityRequested=false;previewRequested=false;
      map.setMaxPitch?.(85);map.setCenterClampedToGround?.(false);
    }
    panorama.mode=mode;panorama.pose=pose;showAirportRunway(mode==='airport');renderPanorama();
    return map.getBearing();
  }
  function exitPanorama(){
    if(!panorama)return;
    const p=panorama;panorama=null;panoramaTone=null;flightScene?.setVisible(false);showAirportRunway(false);
    map.setMaxPitch?.(p.maxPitch);if(Number.isFinite(p.fov))map.setVerticalFieldOfView?.(p.fov);
    officeCamera=p.wasOffice;map.setCenterClampedToGround?.(!officeCamera);map.jumpTo(p.snapshot);
  }
  map.on('sourcedata',e=>{if(panorama&&(e.sourceId==='elevation')&&e.isSourceLoaded){const ground=map.queryTerrainElevation?.(PERBADANAN_TOWER.centre)||0;if(ground!==panorama.ground){panorama.ground=ground;renderPanorama();}}});
  function beforeNavigation(event){if(event.target?.closest?.('.maplibregl-ctrl-zoom-in,.maplibregl-ctrl-zoom-out,.maplibregl-ctrl-compass')){releaseCamera();map.stop?.()}}
  container?.addEventListener('pointerdown',beforeNavigation,true);container?.addEventListener('click',beforeNavigation,true);
  map.on('dragstart',releaseCamera);map.on('zoomstart',e=>{if(e.originalEvent)releaseCamera()});map.on('pitchstart',e=>{if(e.originalEvent)releaseCamera()});map.on('rotatestart',e=>{if(e.originalEvent)releaseCamera()});
  map.on('error',e=>{
    if(destroyed)return;
    if(e.sourceId==='elevation'&&++terrainErrors===3){map.setTerrain(null);onNotice('Data ketinggian belum tersedia. Paparan condong diteruskan tanpa bentuk muka bumi 3D.')}
    else if(e.sourceId==='satellite'&&++satelliteErrors===3){basemapId=switchBasemap(map,'street');onBasemapChange('street');onNotice('Imejan satelit belum tersedia. Peta jalan dipulihkan.')}
    else if(e.sourceId==='basemap'&&++tileErrors===3)onNotice('Jubin peta belum tersedia. Semak sambungan internet atau kembali ke 2D.');
  });
  map.getCanvas().addEventListener('webglcontextlost',()=>{if(!destroyed)onFailure('Sokongan grafik 3D terhenti. Peta 2D dipulihkan.')});
  map.on('load',()=>{
    if(destroyed)return;loaded=true;clearTimeout(timeout);map.addSource('virtual-jetties',{type:'geojson',data:jettyFeatures()});map.addLayer({id:'virtual-jetty-decks',type:'fill-extrusion',source:'virtual-jetties',paint:{'fill-extrusion-color':['get','color'],'fill-extrusion-height':['get','height'],'fill-extrusion-base':['get','base'],'fill-extrusion-opacity':1}});
    paintWorldLook();applyAdvancedQuality(map,graphics,surroundings);switchBasemap(map,basemapId);
    map.addSource('mission-beacons',{type:'geojson',data:{type:'FeatureCollection',features:[]}});map.addLayer({id:'labuan-mission-beacons',type:'fill-extrusion',source:'mission-beacons',minzoom:15,paint:{'fill-extrusion-height':['get','height'],'fill-extrusion-base':0,'fill-extrusion-color':['get','color'],'fill-extrusion-opacity':.4}});
    for(const id of ['route','travelled'])map.addSource(id,{type:'geojson',data:{type:'FeatureCollection',features:[]}});
    map.addLayer({id:'route-halo',type:'line',source:'route',paint:{'line-color':'#fff9e8','line-width':9}});
    map.addLayer({id:'route-line',type:'line',source:'route',paint:{'line-color':'#315d3d','line-width':5,'line-dasharray':[2,1]}});
    map.addLayer({id:'travelled-line',type:'line',source:'travelled',paint:{'line-color':'#a46b32','line-width':5}});
    addMarinaLayers(map,graphics.level);addPurunLayers(map);addSportsLayers(map);addChimneyLayers(map);addBirdparkLayers(map);paintWorldLook();
    if(pending){sync(pending);if(!following&&!previewRequested&&!cityRequested&&!placeRequested)fit(pending.journey?.route.path||pending.sites.map(s=>[s.lat,s.lng]))}
    loadSurroundings();loadCoast();loadRoads();loadExplorer();reportViewport();if(roaming)paintRoaming(true);if(placeRequested)focusPlace(placeRequested,placeZoom,placeView);else if(previewRequested)previewVillage();if(cityRequested)previewCity();refreshTownLabels();if(panorama){showAirportRunway(panorama.mode==='airport');renderPanorama();}
  });
  function sync(state){
    pending=state;if(!loaded||destroyed)return;
    const {sites,records,journey,position:originalPosition,profile}=state;const position=roaming?.position||originalPosition,vehicle=roaming?'🚶':state.vehicle;
    const metrics=journey?navigationHUD(journey,{position,index:state.index||0,waiting:!!state.waiting,arrived:!!state.arrived}):null;
    if(metrics?.heading)heading=metrics.heading.degrees;
    if(!roaming)explorer?.sync({position,heading,mode:state.mode||journey?.route.mode||'walk',avatar:profile?.avatar||'rimba',journey,moving:!!journey&&journey.pausedAt===null&&!state.waiting&&!state.arrived});
    if(!roaming&&following&&position)chase(position);
    const key=sites.map(s=>`${s.id}:${!!records[s.id]?.done}:${journey?.toId===s.id}`).join('|');
    if(key!==lastDone){
      lastDone=key;map.getSource('mission-beacons').setData(missionBeacons(sites,records,journey?.toId));for(const marker of markers.values())marker.remove();markers.clear();townLabelKey='';
      for(const site of [...sites,...MARINE_DATA.jetties]){
        const button=document.createElement('button');button.type='button';button.className='geo3d-pin'+(journey?.toId===site.id?' target':'');
        button.style.setProperty('--pin-color',{G:'#b8427a',B:'#226da8',C:'#237b54'}[site.id[0]]||'#795733');
        button.textContent=(site.id.startsWith('J')?'⚓ ':'')+site.id+(records[site.id]?.done?' ✓':'');button.setAttribute('aria-label',`${site.id} · ${site.name}`);button.title=site.name;button.onclick=()=>onSelect(site);
        markers.set(site.id,new gl.Marker({element:button,anchor:'bottom',offset:site.kind==='island'?[35,0]:[0,0]}).setLngLat([site.lng,site.lat]).addTo(map));
      }refreshTownLabels();
    }
    applyViewerLayers(map,markers,visibleLayers);
    const route=journey?.route.path||null;
    if(route!==lastRoute){lastRoute=route;map.getSource('route').setData(route?routeFeature(route):{type:'FeatureCollection',features:[]})}
    const travelled=journey&&position?[...journey.route.path.slice(0,state.index+1),position]:null;
    map.getSource('travelled').setData(travelled?.length>1?routeFeature(travelled):{type:'FeatureCollection',features:[]});
    if(position){
      if(!player){const el=document.createElement('div');el.className='geo3d-player';player=new gl.Marker({element:el,anchor:'bottom'}).setLngLat(lngLat(position)).addTo(map)}
      const el=player.getElement();const identity=`${profile?.avatar}:${profile?.name}:${vehicle}`;
      if(el.dataset.identity!==identity){el.dataset.identity=identity;el.replaceChildren();if(profile){const img=document.createElement('img');img.src=new URL(`avatars/${profile.avatar}.svg`,import.meta.url).href;img.alt='';el.append(img)}const label=document.createElement('span');label.textContent=`${vehicle||'⌖'} ${profile?.name||'Penjelajah'}`;el.append(label)}
      player.setLngLat(lngLat(roaming?.position||position));
    }else if(player){player.remove();player=null}
  }
  function nearbyTown(position){const nearby=townInteractions.nearby(position),ids=new Set(nearby.map(o=>'T:'+o.place.properties.osm));for(const [id,marker]of markers)if(id.startsWith('T:')){const classes=marker.getElement()?.classList;if(ids.has(id))classes?.add('in-reach');else classes?.remove('in-reach')}return nearby}
  function paintRoaming(force=false){if(!roaming||!loaded)return;explorer?.sync({position:roaming.position,heading:roaming.heading,mode:'walk',avatar:pending?.profile?.avatar||'rimba',journey:null,moving:roaming.moving});if(player)player.setLngLat(lngLat(roaming.position));if(roaming.moving||force){const current=map.getBearing(),bearing=current+((roaming.heading-current+540)%360-180)*.12;map.jumpTo({center:lngLat(roaming.position),zoom:cameraMode==='street'?20:19.2,pitch:cameraMode==='street'?75:65,bearing,padding:{top:0,right:0,bottom:140,left:0}})}}
  function startFreeRoam(point){following=false;director.setFollowing(false);roaming={position:walkingSpawn(point,walkingWorld),heading:map.getBearing(),distance:0,moving:false,speed:0};if(pending)sync(pending);paintRoaming(true);return {...roaming}}
  function stopFreeRoam(){roaming=null;for(const [id,marker]of markers)if(id.startsWith('T:'))marker.getElement()?.classList?.remove('in-reach');if(pending)sync(pending)}
  function syncOfficeCamera(){if(!loaded||destroyed||panorama||!map.setCenterElevation)return;const c=map.getCenter(),point=[c.lng,c.lat],office=basemapId==='game'&&surroundings&&!following&&perbadananOfficeView(point,map.getZoom());if(office===officeCamera)return;officeCamera=office;map.setCenterClampedToGround?.(!office);map.setCenterElevation(office?(map.queryTerrainElevation?.(point)||0)+(PERBADANAN_OFFICE_FLOOR-1)*PERBADANAN_TOWER.storeyHeight+1.3:map.queryTerrainElevation?.(point)||0)}
  function focusPlace(point,zoom=17.9,view={}){cityRequested=false;previewRequested=false;placeView={orbit:view.orbit===true,bearing:Number.isFinite(view.bearing)?view.bearing:25,pitch:Number.isFinite(view.pitch)?Math.max(0,Math.min(75,view.pitch)):62};placeZoom=Number.isFinite(zoom)?Math.max(8,Math.min(20,zoom)):17.9;following=false;director.setFollowing(false);placeRequested=point;if(!loaded)return;placeRequested=null;if(placeView.orbit){cameraMode='orbit';director.setMode('orbit',{point,bearing:placeView.bearing});return}map.easeTo({center:point,zoom:placeZoom,pitch:placeView.pitch,bearing:placeView.bearing,padding:{top:0,right:0,bottom:100,left:0},duration:reducedMotion?0:1000})}
  function previewCity(){placeRequested=null;previewRequested=false;following=false;director.setFollowing(false);cityRequested=true;if(!loaded)return;cityRequested=false;map.easeTo({center:[115.24275,5.27724],zoom:19.6,pitch:75,bearing:110,padding:{top:0,right:0,bottom:80,left:0},duration:reducedMotion?0:1100})}
  function previewVillage(){cityRequested=false;placeRequested=null;following=false;director.setFollowing(false);previewRequested=true;if(!loaded)return;previewRequested=false;map.easeTo({center:[115.246,5.284],zoom:18.7,pitch:62,bearing:25,padding:{top:0,right:0,bottom:100,left:0},duration:reducedMotion?0:1000})}
  function fit(path){following=false;director.setFollowing(false);if(!loaded||!path?.length)return;const bounds=new gl.LngLatBounds();path.forEach(p=>bounds.extend(lngLat(p)));map.fitBounds(bounds,{padding:{top:110,right:60,bottom:window.innerWidth<760?290:200,left:60},maxZoom:14.5,pitch:52,bearing:map.getBearing(),duration:reducedMotion?0:700})}
  function refreshTownLabels(){
    if(!loaded||destroyed)return;
    const centre=map.getCenter?.()||{lng:pending?.position?.[1]||115.245,lat:pending?.position?.[0]||5.276};
    const near=!visibleLayers.places||(map.getZoom?.()||18)<15?[]:TOWN_PLACES.map(p=>({p,d:Math.hypot((p.geometry.coordinates[0]-centre.lng)*110850,(p.geometry.coordinates[1]-centre.lat)*111320)})).filter(o=>o.d<650).sort((a,b)=>({plaza:0,landmark:1,police:1,office:2,civic:3,shop:4}[a.p.properties.kind]-{plaza:0,landmark:1,police:1,office:2,civic:3,shop:4}[b.p.properties.kind])||a.d-b.d).slice(0,10);
    const key=near.map(o=>o.p.properties.osm).join('|');if(key===townLabelKey)return;townLabelKey=key;
    for(const [id,marker]of markers)if(id.startsWith('T:')){marker.remove();markers.delete(id)}
    for(const {p}of near){const button=document.createElement('button');button.type='button';button.className='town3d-label '+p.properties.kind;button.textContent=p.properties.name;button.title=p.properties.name;button.setAttribute('aria-label',p.properties.name);button.onclick=()=>onPlace(p);markers.set('T:'+p.properties.osm,new gl.Marker({element:button,anchor:'bottom',offset:[0,p.properties.kind==='landmark'?-55:-18]}).setLngLat(p.geometry.coordinates).addTo(map))}
  }
  async function loadSurroundings(){
    onEnvironment('Memuatkan bangunan dan kawasan hijau…');
    try{
      const response=await fetch(new URL('environment/labuan.geojson?v=town-20261127',import.meta.url),{signal:environmentAbort.signal});
      if(!response.ok)throw Error('Environment unavailable');const data=await response.json();if(destroyed)return;
      if(data.type!=='FeatureCollection'||!Array.isArray(data.features))throw Error('Invalid environment');
      environmentData=data;ambientMap=createAmbientMap(data);townInteractions=createTownInteractions(TOWN_PLACES,data);walkingWorld=createWalkingWorld(birdparkWalkingData(chimneyWalkingData(sportsWalkingData(data))));if(roaming&&!walkingWorld.walkable(roaming.position)){roaming.position=walkingSpawn(roaming.position,walkingWorld);paintRoaming(true)}addSurroundingLayers(map,data);environmentReady=true;setSurroundingsVisible(map,surroundings);applyAdvancedQuality(map,graphics,surroundings);paintWorldLook();ensureVillage();ensureTownLife();
      onEnvironment('Dunia game berpandukan jalan, pantai dan tapak bangunan OSM. Bumbung cerun, tingkap, warna dan pokok tepi jalan ialah ilustrasi. Liputan bangunan OSM belum lengkap; kawasan tanpa data tidak ditambah rumah rekaan.');
    }catch(error){if(!destroyed&&error.name!=='AbortError')onEnvironment('Bangunan dan tumbuhan belum dimuatkan. Peta dan perjalanan kekal tersedia.')}
  }
  async function loadRoads(){
    try{const response=await fetch(new URL('environment/game-roads.geojson',import.meta.url),{signal:environmentAbort.signal});if(!response.ok)throw Error('Road scene unavailable');const data=await response.json();if(destroyed)return;if(data.type!=='FeatureCollection')throw Error('Invalid roads');roadData=data;addGameWorld(map,data);switchBasemap(map,basemapId);paintWorldLook();ensureVillage();ensureTownLife()}
    catch(error){if(!destroyed&&error.name!=='AbortError'){if(basemapId==='game'){basemapId='street';switchBasemap(map,'street');onBasemapChange('street')}onNotice('Dunia game belum dimuatkan. Peta jalan digunakan sementara.')}}
  }
  function applyVillageState(){
    townLife?.setEnabled(townLifeEnabled&&surroundings&&basemapId==='game');
    const active=basemapId==='game'&&surroundings&&!!village&&!villageFailed;
    for(const id of ['birdpark-buildings','birdpark-mesh-basic'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility',active?'none':surroundings?'visible':'none');
    if(map.getLayer('game-building-shadows'))map.setLayoutProperty('game-building-shadows','visibility',basemapId==='game'&&surroundings?'visible':'none');
    village?.setEnabled(active);village?.setMood(lookId);village?.setNightColour(landmarkColour);
    for(const id of ['labuan-roofs','labuan-trunks','labuan-canopies','labuan-crown-tops','labuan-palm-fronds'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility',active?'none':surroundings&&(graphics.details||!['labuan-roofs','labuan-crown-tops','labuan-palm-fronds'].includes(id))?'visible':'none');
  }
  async function ensureVillage(){
    if(village){applyVillageState();return}if(villageLoading||!environmentData||!roadData||basemapId!=='game'||destroyed)return;villageLoading=true;
    try{const {createVillageLayer}=await import('./village-layer.mjs?v=sekolah-annur-20261205');if(destroyed)return;village=createVillageLayer(gl,{data:environmentData,roads:roadData,quality:graphics.level,reducedMotion,onFailure:()=>{villageFailed=true;applyVillageState();onNotice('Perincian kampung tidak tersedia. Bangunan asas dan peta dikekalkan.')}});map.addLayer(village.layer);applyVillageState()}
    catch{villageFailed=true;onNotice('Bangunan asas digunakan pada peranti ini.')}
  }
  async function ensureTownLife(){if(townLife||townLifeLoading||!roadData||destroyed)return;townLifeLoading=true;try{const {createTownLifeLayer}=await import('./town-life-layer.mjs?v=mapsheet-20261202');if(destroyed)return;townLife=createTownLifeLayer(gl,{roads:roadData,quality:graphics.level,reducedMotion,onFailure:()=>onNotice('Suasana bandar tidak tersedia pada peranti ini. Peta dan joystick kekal tersedia.')});map.addLayer(townLife.layer);townLife.setMood(lookId);applyVillageState()}catch{if(!destroyed)onNotice('Suasana bandar belum dimuatkan. Peta dan joystick kekal tersedia.')}}
  async function loadExplorer(){
    try{const {createExplorerLayer}=await import('./explorer-model.mjs?v=mapsheet-20261202');if(destroyed)return;
      explorer=createExplorerLayer(gl,{reducedMotion,onFailure:()=>{element.classList.remove('has-explorer-model');onNotice('Model penjelajah tidak tersedia. Penanda avatar digunakan.') }});
      map.addLayer(explorer.layer);explorer.setMood?.(lookId);explorer.setFrameRate?.(graphics.fps);element.classList.add('has-explorer-model');if(pending)sync(pending);if(roaming)paintRoaming(true);reportViewport();
    }catch{if(!destroyed){explorer=null;element.classList.remove('has-explorer-model');onNotice('Penanda avatar digunakan pada peranti ini.')}}
  }
  async function loadCoast(){
    try{const response=await fetch(new URL('environment/shoreline.geojson',import.meta.url),{signal:environmentAbort.signal});if(!response.ok)throw Error('Coast unavailable');const data=await response.json();if(destroyed)return;if(data.type!=='FeatureCollection')throw Error('Invalid coast');addCoastalScenery(map,data);setSurroundingsVisible(map,surroundings);applyAdvancedQuality(map,graphics,surroundings);paintWorldLook();applyVillageState();refreshWaves()}catch(error){if(!destroyed&&error.name!=='AbortError')onNotice('Kesan laut belum dimuatkan. Garis pantai peta asal dikekalkan.')}
  }
  function paintWorldLook(){paintPurun(map,lookId);paintSports(map,lookId);paintChimney(map,lookId);paintBirdpark(map,lookId);paintDepthShadows(map,environmentData,lookId,weatherState);applySceneLook(map,lookId);paintGameWorld(map,lookId);applyWeatherScene(map,lookId,weatherState);if(panoramaTone){const sky=SCENE_LOOKS[lookId];map.setSky?.({'sky-color':sky.sky,'horizon-color':sky.horizon,'fog-color':sky.fog,'sky-horizon-blend':.65,'horizon-fog-blend':.6,'fog-ground-blend':.12,...panoramaTone})}village?.setMood(lookId);village?.setNightColour(landmarkColour);townLife?.setMood(lookId)}
  function refreshWaves(){clearInterval(waveTimer);waveTimer=null;if(!surroundings||graphics.level==='eco'||reducedMotion||destroyed||!map.getLayer('labuan-waves'))return;waveTimer=setInterval(()=>{if(typeof document!=='undefined'&&document.hidden)return;wavePhase=(wavePhase+1)%64;map.setPaintProperty('labuan-waves','fill-translate',[0,-wavePhase])},weatherState?.windKmh>20?115:160)}
  function chase(position,close=false){director.follow(position,heading)}
  return {showPanorama,exitPanorama,updateFlights,setPanoramaWeather(look,weather,tone=null){lookId=look;weatherState=weather;panoramaTone=tone;if(loaded){paintWorldLook();refreshWaves()}},ambientScene(position){return ambientMap.at(position)},capturePhoto(title){return captureMapPhoto(map,{title,attribution:basemapId==='satellite'?'Imagery © Esri, Vantor, Earthstar Geographics, GIS User Community · © OpenStreetMap contributors':'© OpenStreetMap contributors · Terrain Mapzen/AWS'})},photoView(){const c=map.getCenter();return {lng:c.lng,lat:c.lat,zoom:map.getZoom(),bearing:map.getBearing(),pitch:map.getPitch()}},nearbyTown,setTownLife(value){townLifeEnabled=!!value;if(loaded)applyVillageState()},setLandmarkColour(id){landmarkColour=['auto','cyan','blue','red','green'].includes(id)?id:'auto';village?.setNightColour(landmarkColour)},sync,fit,previewVillage,previewCity,focusPlace,startFreeRoam,stopFreeRoam,getBearing(){return map.getBearing()},moveFreeRoam(input,seconds){if(!roaming)return null;roaming=walkStep(roaming,input,seconds,walkingWorld);paintRoaming();return {...roaming}},setLayers(value){visibleLayers=viewerPreferences({layers:value}).layers;if(loaded){applyViewerLayers(map,markers,visibleLayers);refreshTownLabels()}},follow(position,close=false){following=true;if(loaded)chase(position,close)},setFollowing(value){following=!!value;director.setFollowing(value)},setCameraMode(id){cameraMode=id;following=false;director.setMode(id,{preserveLocation:true})},setBasemap(id){basemapId=['game','street','satellite'].includes(id)?id:'game';satelliteErrors=0;if(loaded){switchBasemap(map,basemapId);ensureVillage();applyVillageState();syncOfficeCamera()}},setQuality(id){graphics=qualityProfile(id,device);director.setFrameRate(graphics.fps);explorer?.setFrameRate?.(graphics.fps);if(loaded){applyAdvancedQuality(map,graphics,surroundings);setMarinaQuality(map,graphics.level);village?.setQuality(graphics.level);townLife?.setQuality(graphics.level);applyVillageState()}refreshWaves()},setWeather(data){weatherState=data;if(loaded){paintWorldLook();refreshWaves()}},setLook(id){lookId=SCENE_LOOKS[id]?id:'dusk';if(loaded){paintWorldLook();explorer?.setMood?.(lookId)}},setSurroundings(value){surroundings=!!value;if(loaded){setSurroundingsVisible(map,surroundings);applyAdvancedQuality(map,graphics,surroundings);applyVillageState();syncOfficeCamera()}refreshWaves()},resize(){map.resize();if(panorama)renderPanorama()},destroy(){destroyed=true;container?.removeEventListener('pointerdown',beforeNavigation,true);container?.removeEventListener('click',beforeNavigation,true);director.destroy();clearInterval(waveTimer);environmentAbort.abort();element.classList.remove('has-explorer-model');clearTimeout(timeout);map.remove()}};
}
