import * as THREE from './vendor/three.module.js';
import {AIRFRAME_PROFILES,LABUAN_FLIGHT_TARGET,SIM_AIRLINES,runwayElevation,visualAircraftType} from './panorama-flights.mjs?v=pesawat-20261205';

function plane(livery,type){
 const shape=AIRFRAME_PROFILES[type],propeller=shape.family==='propeller';
 const group=new THREE.Group(),paint=new THREE.MeshLambertMaterial({color:livery.paint}),
 trim=new THREE.MeshLambertMaterial({color:livery.trim,side:THREE.DoubleSide}),glass=new THREE.MeshLambertMaterial({color:0x243b52}),light=new THREE.MeshBasicMaterial({color:0xfff2d6});
 const mesh=(geometry,mat,x,y,z,rx=0)=>{const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);m.rotation.x=rx;group.add(m);return m};
 mesh(new THREE.CylinderGeometry(1.95,1.95,28,12),paint,0,0,1,Math.PI/2);
 mesh(new THREE.SphereGeometry(1.95,12,8),paint,0,0,15).scale.z=1.7;
 mesh(new THREE.ConeGeometry(1.95,7,12),paint,0,0,-16,-Math.PI/2);
 mesh(new THREE.SphereGeometry(1.25,8,5),glass,0,1,16.4).scale.set(1.1,.48,1.28);
 function surface(points,y,material){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points.flatMap(([x,z])=>[x,y,z]),3));
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();mesh(g,material,0,0,0);
 }
 for(const sign of [-1,1]){
  const wy=propeller?1.15:0;
  surface([[1.2*sign,5],[17*sign,-3.5],[17*sign,-6],[1.2*sign,-5]],wy,trim);
  surface([[.5*sign,-12],[6.3*sign,-15],[6.1*sign,-17],[.5*sign,-17]],1.3,trim);
  mesh(new THREE.CylinderGeometry(.98*shape.engines,.78*shape.engines,5,9),paint,6*sign,propeller?.87:-.78,.9,Math.PI/2);
  if(propeller){
   const hub=mesh(new THREE.SphereGeometry(.29,7,6),trim,6*sign,.87,3.6);
   hub.scale.z=1.6;
   for(let b=0;b<3;b++){const angle=b*2*Math.PI/3,m=mesh(new THREE.BoxGeometry(.12,1.6,.07),glass,6*sign-Math.sin(angle)*.82,.87+Math.cos(angle)*.82,3.6);m.rotation.z=angle;}
  }
  mesh(new THREE.SphereGeometry(.42,6,4),new THREE.MeshBasicMaterial({color:sign<0?0xff4047:0x3eff87}),17*sign,.12,-5.3);
 }
 mesh(new THREE.SphereGeometry(.43,6,4),light,0,1.92,11.2);
 const tail=new THREE.BufferGeometry();
 tail.setAttribute('position',new THREE.Float32BufferAttribute([0,1.1,-11,0,6.3,-15,0,6.1,-17.2,0,1.15,-18.8],3));
 tail.setIndex([0,1,2,0,2,3]);tail.computeVertexNormals();mesh(tail,trim,0,0,0);
 // Enlarge the silhouette modestly so it can be seen across the Panorama.
 group.scale.set(1.24*shape.span,1.24,1.24*shape.length);
 group.visible=false;
 return group;
}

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
    for(const airline of SIM_AIRLINES){const model=plane(airline,airline.demoType);planes.set(airline.name+':'+airline.demoType,model);scene.add(model);}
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
    for(const model of planes.values())model.visible=false;
    if(!type||!state.visible)return;
    let model=planes.get(key);if(!model){model=plane(state.airline,type);planes.set(key,model);scene.add(model);}
    model.visible=true;
    model.position.set((location.x-origin.x)/scale,runwayElevation(state.p)+state.height,(location.y-origin.y)/scale);
    model.rotation.set(-state.pitch,Math.PI-state.bearing*Math.PI/180,0,'YXZ');
    matrix.makeTranslation(origin.x,origin.y,origin.z).scale(new THREE.Vector3(scale,-scale,scale)).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));
    camera.projectionMatrix.fromArray(args.defaultProjectionData?.mainMatrix||args).multiply(matrix);
    renderer.resetState();renderer.setViewport(0,0,map.getCanvas().width,map.getCanvas().height);renderer.render(scene,camera);
   }catch(error){failed=true;urge();onFailure(error);}
  },
  onRemove(){
   visible=false;urge();if(typeof document!=='undefined')document.removeEventListener('visibilitychange',urge);
   const geometries=new Set(),materials=new Set();for(const model of planes.values())model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);});
   for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
   planes.clear();scene?.clear();renderer?.dispose();map=null;renderer=scene=camera=origin=null;
  }
 };
 return {layer,setVisible(value){visible=!!value;if(visible)map?.triggerRepaint();urge();}};
}
