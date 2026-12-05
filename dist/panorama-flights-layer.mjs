import {buildAircraftVisual} from './aircraft-visual.mjs?v=warna-pesawat-20261205';
import * as THREE from './vendor/three.module.js';
import {LABUAN_FLIGHT_TARGET,SIM_AIRLINES,runwayElevation,visualAircraftType} from './panorama-flights.mjs?v=pesawat-20261205';

export function createPanoramaFlightLayer(gl,{clock,reducedMotion=false,onFailure=()=>{}}){
 let map=null,renderer=null,scene=null,camera=null,origin=null,timer=null,visible=false,failed=false;
 const planes=new Map(),matrix=new THREE.Matrix4();
 function urge(){
  clearTimeout(timer);timer=null;
  if(!visible||failed||!map||typeof document!=='undefined'&&document.hidden)return;
  timer=setTimeout(()=>{timer=null;map?.triggerRepaint();urge();},reducedMotion?1100:125);
 }
 const layer={
  id:'pl-panorama-flight-simulation',type:'custom',renderingMode:'3d',
  onAdd(owner,context){
   map=owner;
   try{
    origin=gl.MercatorCoordinate.fromLngLat(LABUAN_FLIGHT_TARGET,0);
    scene=new THREE.Scene();camera=new THREE.Camera();
    scene.add(new THREE.AmbientLight(0xdcebff,2.1));
    const key=new THREE.DirectionalLight(0xfff4de,1.75);key.position.set(-70,95,30);scene.add(key);
    for(const airline of SIM_AIRLINES){const model=buildAircraftVisual(airline.demoType);planes.set(airline.name+':'+airline.demoType,model);scene.add(model.root);}
    renderer=new THREE.WebGLRenderer({canvas:map.getCanvas(),context,antialias:true});renderer.autoClear=false;
    if(typeof document!=='undefined')document.addEventListener('visibilitychange',urge);
    urge();
   }catch(error){failed=true;onFailure(error);}
  },
  render(_context,args){
   if(!visible||failed||!renderer)return;
   try{
    const state=clock.frame();
    if(!state)return;
    const scale=origin.meterInMercatorCoordinateUnits(),location=gl.MercatorCoordinate.fromLngLat(state.coordinates,0);
    const type=visualAircraftType(state.aircraft),key=state.airline.name+':'+type;
    for(const model of planes.values())model.root.visible=false;
    if(!type||!state.visible)return;
    let model=planes.get(key);if(!model){model=buildAircraftVisual(type);planes.set(key,model);scene.add(model.root);}
    model.root.visible=true;
    model.gear.visible=state.kind==='arrival'||state.height<34;
    for(const rotor of model.props)rotor.rotation.z=reducedMotion?0:performance.now()*.036;
    model.root.position.set((location.x-origin.x)/scale,runwayElevation(state.p)+state.height,(location.y-origin.y)/scale);
    model.root.rotation.set(-state.pitch,Math.PI-state.bearing*Math.PI/180,0,'YXZ');
    matrix.makeTranslation(origin.x,origin.y,origin.z).scale(new THREE.Vector3(scale,-scale,scale)).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));
    camera.projectionMatrix.fromArray(args.defaultProjectionData?.mainMatrix||args).multiply(matrix);
    renderer.resetState();renderer.setViewport(0,0,map.getCanvas().width,map.getCanvas().height);renderer.render(scene,camera);
   }catch(error){failed=true;urge();onFailure(error);}
  },
  onRemove(){
   visible=false;urge();if(typeof document!=='undefined')document.removeEventListener('visibilitychange',urge);
   const geometries=new Set(),materials=new Set();for(const model of planes.values())model.root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});
   for(const g of geometries)g.dispose();for(const m of materials){m.map?.dispose();m.dispose();}
   planes.clear();scene?.clear();renderer?.dispose();map=null;renderer=scene=camera=origin=null;
  }
 };
 return {layer,setVisible(value){visible=!!value;if(visible)map?.triggerRepaint();urge();}};
}
