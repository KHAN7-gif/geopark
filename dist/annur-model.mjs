import * as THREE from './vendor/three.module.js';
import {ANNUR_OSM,ANNUR_PLACE,ANNUR_LIGHTS,ANNUR_AXIS,ANNUR_MINARETS} from './annur-layout.mjs?v=annur-facades-20261205';
export {ANNUR_OSM,ANNUR_PLACE,ANNUR_LIGHTS};
// Architectural proportions are a photo-based illustration on the OSM footprint.
export function buildAnnurModel(feature,{local,heightAt=()=>0}={}){
 const root=new THREE.Group();root.name='masjid-annur';const ring=feature.geometry.coordinates[0].slice(0,-1),centre=ANNUR_PLACE.geometry.coordinates,origin=local(centre),ground=heightAt(centre)||0,axis=ANNUR_AXIS,cross=[-axis[1],axis[0]],at=(u,y,v)=>[origin[0]+axis[0]*u+cross[0]*v,ground+y,origin[1]+axis[1]*u+cross[1]*v];
 const shell=new THREE.MeshLambertMaterial({color:0xdce1e4,side:THREE.DoubleSide}),wall=new THREE.MeshLambertMaterial({color:0xc69486,side:THREE.DoubleSide}),dark=new THREE.MeshLambertMaterial({color:0x344e59,side:THREE.DoubleSide}),trim=new THREE.MeshLambertMaterial({color:0xb8c3ca,side:THREE.DoubleSide}),green=new THREE.MeshLambertMaterial({color:0xd3ddc9,side:THREE.DoubleSide}),stone=new THREE.MeshLambertMaterial({color:0xe3e5e4,side:THREE.DoubleSide}),groups=new Map();
 const triangle=(material,a,b,c)=>{if(!groups.has(material))groups.set(material,[]);groups.get(material).push(...a,...b,...c)},quad=(m,a,b,c,d)=>{triangle(m,a,b,c);triangle(m,a,c,d)};
 const points=ring.map(local),shape=points.map(p=>new THREE.Vector2(p[0],p[1]));for(const f of THREE.ShapeUtils.triangulateShape(shape,[]))triangle(stone,...f.map(i=>[points[i][0],ground+6.2,points[i][1]]));
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];quad(wall,[a[0],ground,a[1]],[b[0],ground,b[1]],[b[0],ground+6.2,b[1]],[a[0],ground+6.2,a[1]])}
 function lathe(m,cx,cz,profile,segments=32){for(let j=1;j<profile.length;j++)for(let n=0;n<segments;n++){const angle=n*Math.PI*2/segments,next=(n+1)*Math.PI*2/segments,p=(a,k)=>at(cx+Math.cos(a)*profile[k][0],profile[k][1],cz+Math.sin(a)*profile[k][0]);quad(m,p(angle,j-1),p(next,j-1),p(next,j),p(angle,j))}}
 // Eight flared concrete petals: semicircular mouths and raised central ribs.
 for(let petal=0;petal<8;petal++){
  const angle=petal*Math.PI/4,radial=[Math.cos(angle),Math.sin(angle)],tangent=[-radial[1],radial[0]],point=(t,s)=>{const radius=24-15*t,width=(1-t)*8.3+t*3.25,arch=Math.sqrt(Math.max(0,1-s*s));return at(radial[0]*radius+tangent[0]*s*width,7+17*t+(1-t)*5*arch,radial[1]*radius+tangent[1]*s*width)};
  for(let j=0;j<12;j++)for(let k=0;k<16;k++){const t=j/12,t2=(j+1)/12,s=-1+k/8,s2=s+1/8;quad(shell,point(t,s),point(t,s2),point(t2,s2),point(t2,s))}
  // A dark recessed glass screen under each open petal, with silver mullions.
  const aperture=(s,up)=>{const r=23.8,w=7.8,arch=Math.sqrt(Math.max(0,1-s*s));return at(radial[0]*r+tangent[0]*s*w,6.5+up*5*arch,radial[1]*r+tangent[1]*s*w)};
  for(let k=0;k<20;k++){const a=-1+k/10,b=a+.1;quad(dark,aperture(a,0),aperture(b,0),aperture(b,1),aperture(a,1));if(k>0)quad(trim,aperture(a-.009,0),aperture(a+.009,0),aperture(a+.009,1),aperture(a-.009,1))}
 }
 lathe(dark,0,0,[[8.8,23.3],[8.8,25.2]]);lathe(shell,0,0,[[9,24.8],[9.4,26],[9.1,28],[8.1,31],[6.6,34],[4.4,37],[1.7,39.5],[0,41]],48);
 // Thin zigzag bands follow the egg-shaped dome rather than a flat texture.
 const domeProfile=[[9,24.8],[9.4,26],[9.1,28],[8.1,31],[6.6,34],[4.4,37],[1.7,39.5],[0,41]];
 const domePoint=(a,y)=>{let r=0;for(let i=1;i<domeProfile.length;i++){const [r0,y0]=domeProfile[i-1],[r1,y1]=domeProfile[i];if(y>=y0&&y<=y1){r=r0+(r1-r0)*(y-y0)/(y1-y0);break}}return at(Math.cos(a)*(r+.065),y,Math.sin(a)*(r+.065))};
 for(let band=0;band<5;band++)for(let n=0;n<48;n++){const y=26+band*2.25,a=n*Math.PI/24,b=(n+1)*Math.PI/24,y2=y+(n%2?.75:-.75);quad(trim,domePoint(a,y),domePoint(b,y2),domePoint(b,y2+.13),domePoint(a,y+.13))}

 lathe(trim,0,0,[[.12,40.5],[.12,42],[0,43]],12);
 for(const {u,v} of ANNUR_MINARETS){
  lathe(stone,u,v,[[4.4,0],[4.35,.8],[1.55,5.5],[1.42,8],[1.12,41],[2.9,45],[3.15,46],[3.15,47.1],[1.6,47.6],[.92,52],[.43,56],[0,59]],32);
  for(const side of [-1,1])for(let y=9;y<39;y+=4){
   const radius=1.53-(y-9)*.010;
   quad(dark,at(u+side*radius,y,v-.095),at(u+side*radius,y,v+.095),at(u+side*radius,y+2.45,v+.095),at(u+side*radius,y+2.45,v-.095));
  }
  lathe(trim,u,v,[[3.2,45.8],[3.2,46.1],[3.3,47],[3.3,47.3]],32);
  for(let n=0;n<10;n++){const a=n*Math.PI/5,b=a+.16;quad(dark,at(u+Math.cos(a)*1.5,41.8,v+Math.sin(a)*1.5),at(u+Math.cos(b)*1.5,41.8,v+Math.sin(b)*1.5),at(u+Math.cos(b)*2.7,44.8,v+Math.sin(b)*2.7),at(u+Math.cos(a)*2.7,44.8,v+Math.sin(a)*2.7));quad(green,at(u+Math.cos(a)*1.75,42.1,v+Math.sin(a)*1.75),at(u+Math.cos(b)*1.75,42.1,v+Math.sin(b)*1.75),at(u+Math.cos(b)*2.1,43,v+Math.sin(b)*2.1),at(u+Math.cos(a)*2.1,43,v+Math.sin(a)*2.1))}
 }
 // Rear hall: shallow ribbed canopy above the rectangular extension, with a lower entrance awning.
 function box(material,u0,u1,v0,v1,y0,y1){
  for(const v of [v0,v1])quad(material,at(u0,y0,v),at(u1,y0,v),at(u1,y1,v),at(u0,y1,v));
  for(const u of [u0,u1])quad(material,at(u,y0,v0),at(u,y0,v1),at(u,y1,v1),at(u,y1,v0));
  quad(material,at(u0,y1,v0),at(u1,y1,v0),at(u1,y1,v1),at(u0,y1,v1));
 }
 box(stone,18,43.5,-20.5,21.5,6.15,7.5);
 for(let n=0;n<14;n++){
  const v=-17+n*2.45,point=(u,k)=>at(u,7.52+1.1*Math.sin(k*Math.PI/8),v-1.15+2.3*k/8);
  for(let k=0;k<8;k++)quad(stone,point(20,k),point(40,k),point(40,k+1),point(20,k+1));
 }
 box(stone,41.5,46.2,-11.8,11.8,3.4,3.85);
 // Keep entrance glass attached to each photographed facade, following the existing footprint.
 const facade=(a,b,f0,f1,y0,y1,material)=>{
  const p=(f,y)=>[a[0]+(b[0]-a[0])*f,ground+y,a[1]+(b[1]-a[1])*f];
  const dx=b[0]-a[0],dz=b[1]-a[1],sign=Math.sign((a[0]-origin[0])*dz-(a[1]-origin[1])*dx),len=Math.hypot(dx,dz);
  const q=(f,y)=>{const [x,h,z]=p(f,y);return [x+sign*dz*.055/len,h,z-sign*dx*.055/len]};
  quad(material,q(f0,y0),q(f1,y0),q(f1,y1),q(f0,y1));
 };
 const u=point=>(point[0]-origin[0])*axis[0]+(point[1]-origin[1])*axis[1];
 const edges=points.map((a,i)=>[a,points[(i+1)%points.length]]),flatEdges=edges.filter(([a,b])=>Math.abs(u(a)-u(b))<9);
 const front=flatEdges.reduce((best,e)=>u(e[0])+u(e[1])<u(best[0])+u(best[1])?e:best,edges[0]);
 const rear=edges.reduce((best,e)=>u(e[0])+u(e[1])>u(best[0])+u(best[1])?e:best,edges[0]);
 facade(...front,.17,.83,.28,4.68,dark);
 for(let i=0;i<6;i++)facade(...front,.21+i*.112,.227+i*.112,.32,4.61,stone);
 facade(...rear,.33,.67,.16,3.16,dark);
 for(let i=0;i<18;i++)facade(...rear,.06+i*.049,.091+i*.049,4.38,5.88,dark);
 for(const [material,vertices]of groups){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;root.add(mesh)}
 let mood='day',colour='cyan';function paint(){const night=mood==='night';shell.color.set(night?ANNUR_LIGHTS[colour]:0xdce1e4);shell.emissive.set(night?ANNUR_LIGHTS[colour]:0);shell.emissiveIntensity=night?.8:0;trim.emissive.set(night?ANNUR_LIGHTS[colour]:0);trim.emissiveIntensity=night?.32:0;green.emissive.set(night?0x29ff5c:0);green.emissiveIntensity=night?1:0}
 return {root,stats:{annurMosques:1,annurPetals:8,annurMinarets:2},setMood(id){mood=id;paint()},setNightColour(id){colour=ANNUR_LIGHTS[id]?id:'cyan';paint()},dispose(){for(const mesh of root.children)mesh.geometry.dispose();for(const m of groups.keys())m.dispose();root.clear()}};
}
