import {STADIUM_TRACK,trackLanePoints,sprintJunctionSegments} from './stadium-track.mjs?v=perbadanan-facades-20261202';
import {addSprintDetails,addStadiumWings} from './stadium-details.mjs?v=perbadanan-facades-20261202';
import {stadiumTexture} from './stadium-materials.mjs?v=perbadanan-facades-20261202';
import {surfaceUV} from './city-materials.mjs?v=perbadanan-facades-20261202';
import {addStadiumGrandstand} from './stadium-grandstand.mjs?v=perbadanan-facades-20261202';
import * as THREE from './vendor/three.module.js';
import {SPORTS_SITES,STADIUM,STADIUM_INNER,STADIUM_OUTER,sportsPoint,sportsOval} from './sports-layout.mjs?v=perbadanan-facades-20261202';
// Architectural illustration anchored to OSM facility footprints; dimensions of
// grandstand fittings follow the reference photos rather than a building survey.
export function buildSportsScene({local,heightAt=()=>0,radius=420}={}){
 const root=new THREE.Group();root.name='labuan-sports-campus';const stats={sportsStadiums:0,athleticsLanes:0,grandstandRoofVaults:0,syntheticPitches:0,swimmingPools:0,poolLanes:0,sportsLakes:0,sportsCourts:0},batches=new Map(),materials=new Map();
 let site,ground=0;const point=(x,y,z)=>{const q=local(sportsPoint(site,x,z));return [q[0],ground+y,q[1]]};
 function face(type,colour,points,normals=null){if(!batches.has(type))batches.set(type,{p:[],c:[],n:[],indices:[]});const batch=batches.get(type),col=new THREE.Color(colour),a=points[0],ab=new THREE.Vector3(...points[1]).sub(new THREE.Vector3(...a)),ac=new THREE.Vector3(...points[2]).sub(new THREE.Vector3(...a)),normal=ab.cross(ac).normalize().toArray(),start=batch.p.length/3;for(let i=0;i<points.length;i++){batch.p.push(...points[i]);batch.c.push(col.r,col.g,col.b);batch.n.push(...(normals?.[i]||normal))}batch.indices.push(start,start+1,start+2);if(points.length===4)batch.indices.push(start,start+2,start+3)}
 const tri=(type,colour,a,b,c)=>face(type,colour,[a,b,c]);
 const quad=(type,colour,a,b,c,d,n=null)=>face(type,colour,[a,b,c,d],n);
 function beam(col,a,b,w=.1,type='body'){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),axis=end.clone().sub(start).normalize(),side=new THREE.Vector3(0,1,0).cross(axis);if(side.length()<.01)side.set(1,0,0);side.normalize().multiplyScalar(w/2);const up=axis.clone().cross(side).normalize().multiplyScalar(w/2),corners=v=>[v.clone().add(side).add(up),v.clone().sub(side).add(up),v.clone().sub(side).sub(up),v.clone().add(side).sub(up)].map(q=>q.toArray()),aa=corners(start),bb=corners(end);for(let n=0;n<4;n++)quad(type,col,aa[n],bb[n],bb[(n+1)%4],aa[(n+1)%4]);quad(type,col,...aa);quad(type,col,...bb)}
 const rod=(c,x,y,z,X,Y,Z,w=.1,type='body')=>beam(c,point(x,y,z),point(X,Y,Z),w,type);
 function box(col,x,y,z,w,h,d,type='body'){const a=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>point(x+a*w/2,y+b*h/2,z+c*d/2));for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]])quad(type,col,...f.map(n=>a[n]))}
 function line(x,z,X,Z,w=.15,y=.12,col='#f2f0dc'){rod(col,x,y,z,X,y,Z,w,'markings')}
 function rectangle(x,z,w,d,y=.12){line(x-w/2,z-d/2,x+w/2,z-d/2,.15,y);line(x+w/2,z-d/2,x+w/2,z+d/2,.15,y);line(x+w/2,z+d/2,x-w/2,z+d/2,.15,y);line(x-w/2,z+d/2,x-w/2,z-d/2,.15,y)}
 function circle(x,z,r,y=.13){for(let n=0;n<64;n++)line(x+Math.cos(n*Math.PI/32)*r,z+Math.sin(n*Math.PI/32)*r,x+Math.cos((n+1)*Math.PI/32)*r,z+Math.sin((n+1)*Math.PI/32)*r,.14,y)}
 function goal(z,side){for(const x of [-3.66,3.66]){rod('#faf9ed',x,.15,z,x,2.5,z,.12);rod('#cbd6cb',x,2.5,z,x,.15,z+side*2,.09)}rod('#faf9ed',-3.66,2.5,z,3.66,2.5,z,.12);for(let x=-3.6;x<=3.7;x+=.45)rod('#bdcfbf',x,.15,z+side*2,x,2.45,z,.025);for(let y=.4;y<2.5;y+=.4)rod('#bdcfbf',-3.66,y,z+side*(2-y*.8),3.66,y,z+side*(2-y*.8),.025)}
 function football(){const w=Math.min(68,site.width-3),d=Math.min(105,site.length-3);for(let n=0;n<14;n++)box(n%2?'#4c995f':'#418d56',0,.04,-d/2+(n+.5)*d/14,w,.05,d/14,site.key==='stadium'?'turf':'body');rectangle(0,0,w,d);line(-w/2,0,w/2,0);circle(0,0,9.15);for(const sign of [-1,1]){rectangle(0,sign*(d/2-8.25),40.32,16.5);rectangle(0,sign*(d/2-2.75),18.32,5.5);goal(sign*d/2,sign)}}
 function flood(x,z,h=28){for(let n=0;n<14;n++)box(n%2?'#c59c72':'#e8dfbd',x,(n+.5)*h/14,z,.45,h/14,.45);box('#5e757a',x,h,z,4,2.5,.35);for(let i=0;i<5;i++)for(let j=0;j<3;j++)box('#fff4cc',x-1.6+i*.8,h-.8+j*.8,z+.23,.5,.5,.18,'lamps')}
 for(const s of SPORTS_SITES){if(s.key==='campus'||Math.hypot(...local(s.centre))>radius+160)continue;site=s;ground=heightAt(s.centre)||0;
  if(s.key==='stadium'){
   stats.sportsStadiums=1;stats.athleticsLanes=8;football();
   const inner=sportsOval(s,STADIUM_INNER),outer=sportsOval(s,STADIUM_OUTER),at=q=>{const v=local(q);return [v[0],ground+.045,v[1]]};for(let i=1;i<inner.length;i++)quad('track','#c5654a',at(inner[i-1]),at(inner[i]),at(outer[i]),at(outer[i-1]));
   // Raised white kerb and corner flags; the athletics lanes stay unobstructed.
   for(let i=1;i<inner.length;i++)beam('#e6dfd0',at(inner[i-1]),at(inner[i]),.18,'markings');
   for(const x of [-33,33])for(const z of [-51,51]){rod('#f8f2d5',x,0,z,x,1.6,z,.045);quad('body','#ffd72c',point(x,1.6,z),point(x,1.25,z),point(x+.5,1.25,z),point(x+.5,1.6,z))}

   for(let n=0;n<=8;n++){const ring=trackLanePoints(STADIUM_INNER+n*STADIUM_TRACK.laneWidth);for(let i=1;i<ring.length;i++)for(const {a,b,junction}of sprintJunctionSegments(ring[i-1],ring[i]))line(a[0],a[1],b[0],b[1],junction?.045:.07,.14,junction?'#efd1c4':'#f2f0dc')}
   addSprintDetails({inner:STADIUM_INNER,outer:STADIUM_OUTER,point,quad,line});addStadiumWings({edge:-s.width/2,box,rod});
   stats.grandstandRoofVaults=addStadiumGrandstand({edge:-s.width/2,box,rod,quad,point});
   for(const x of [-1,1])for(const z of [-1,1])flood(x*(STADIUM_OUTER+12),z*(STADIUM_TRACK.halfStraight+STADIUM_OUTER*.72));
  }else if(s.key==='synthetic'){
   stats.syntheticPitches=1;football();const w=s.width/2+1,d=s.length/2+1;for(let z=-d;z<=d;z+=6)for(const x of [-w,w])rod('#627a6c',x,0,z,x,4,z,.08);for(let x=-w;x<=w;x+=6)for(const z of [-d,d])rod('#627a6c',x,0,z,x,4,z,.08);for(const y of [1,2,3,4]){for(const x of [-w,w])rod('#859d8d',x,y,-d,x,y,d,.025);for(const z of [-d,d])rod('#859d8d',-w,y,z,w,y,z,.025)}for(const x of [-w-2,w+2])for(const z of [-d+8,d-8])flood(x,z,16);
  }else if(s.key==='pool'){
   stats.swimmingPools=1;stats.poolLanes=8;box('#2bb8cf',0,.05,0,25,.08,50,'water');for(const x of [-12.8,12.8])box('#f0e5c9',x,.12,0,.6,.24,51);for(const z of [-25.3,25.3])box('#f0e5c9',0,.12,z,25,.24,.6);
   for(let n=0;n<8;n++){const x=-8.75+n*2.5;line(x,-23,x,23,.12,.10,'#226b92');box('#f0f0da',x,.55,-26, .7,.8,1);box('#3b8cb0',x,1,-26,.8,.12,1);for(const z of [-22,22])line(x-.8,z,x+.8,z,.12,.11,'#226b92')}
   for(let n=0;n<=8;n++){const x=-10+n*2.5;for(let j=0;j<50;j++)box(j%5?'#e6e6b9':'#d46a50',x,.19,-24.5+j,.09,.09,.8,'markings')}
   for(const z of [-20,20])for(const x of [-12.5,12.5]){rod('#c6d4cb',x,-.7,z,x,.9,z,.06);rod('#c6d4cb',x,-.7,z+.55,x,.9,z+.55,.06);for(let y=-.6;y<.8;y+=.3)rod('#c6d4cb',x,y,z,x,y,z+.55,.05)}
  }else if(s.key==='lake'){
   stats.sportsLakes=1;const ring=s.feature.geometry.coordinates[0].slice(0,-1),shape=ring.map(q=>new THREE.Vector2(...local(q))),faces=THREE.ShapeUtils.triangulateShape(shape,[]);for(const face of faces)tri('water','#367d89',...face.map(i=>[shape[i].x,ground+.04,shape[i].y]));
   const c=local(s.centre);for(let i=0;i<ring.length;i++){const a=local(ring[i]),b=local(ring[(i+1)%ring.length]),out=p=>{const dx=p[0]-c[0],dz=p[1]-c[1],d=Math.hypot(dx,dz)||1;return [p[0]+dx/d*3.4,ground+.06,p[1]+dz/d*3.4]};beam('#d3c6a2',out(a),out(b),1.8);if(i%6===0){const p=out(a);beam('#536e68',p,[p[0],ground+4,p[2]],.1);beam('#ffe5ae',[p[0]-.25,ground+4,p[2]],[p[0]+.25,ground+4,p[2]],.25,'lamps')}}
  }else if(s.key.startsWith('court-')){stats.sportsCourts++;rectangle(0,0,s.width-1,s.length-1);line(-s.width/2,0,s.width/2,0);circle(0,0,2)}
 }
 const textures=new Map();for(const type of ['roof','turf','track'])if(batches.has(type))textures.set(type,stadiumTexture(type));
 for(const [type,b]of batches){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));if(textures.has(type))geometry.setAttribute('uv',new THREE.Float32BufferAttribute(surfaceUV(b.p,type==='roof'?2:type==='turf'?1.5:.8),2));geometry.setIndex(b.indices);const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:textures.get(type)||null});materials.set(type,material);const mesh=new THREE.Mesh(geometry,material);mesh.name='sports-'+type;mesh.frustumCulled=false;root.add(mesh)}
 return {root,stats,setMood(id){for(const [type,m]of materials){m.emissive.set(id==='night'?(type==='lamps'?0xffe7b4:type==='water'?0x136383:0):0);m.emissiveIntensity=type==='water'?.3:1}},dispose(){for(const texture of textures.values())texture.dispose();for(const mesh of root.children){mesh.geometry.dispose();mesh.material.dispose()}root.clear()}};
}
