import * as THREE from './vendor/three.module.js';
import {SEKOLAH_ANCHOR,SEKOLAH_BEARING,SEKOLAH_BOUNDS} from './sekolah-annur-layout.mjs?v=sekolah-annur-20261205';

export function buildSekolahAnnur({local,heightAt=()=>0}){
 const [ox,oz]=local(SEKOLAH_ANCHOR),ground=heightAt(SEKOLAH_ANCHOR)||0;
 const heading=SEKOLAH_BEARING*Math.PI/180,d=[Math.sin(heading),-Math.cos(heading)],r=[-d[1],d[0]];
 const at=(x,y,z)=>[ox+x*r[0]+z*d[0],ground+y,oz+x*r[1]+z*d[1]];
 const {left:L,right:R,front:F,back:B,height:H}=SEKOLAH_BOUNDS;
 const C={cream:0xe3e0d1,brick:0x844c3e,roof:0x6e727b,shade:0x4f554f,glass:0x2f4a4d,steel:0xb7c0bb,slab:0xaca69b};
 const batches=new Map(),root=new THREE.Group();root.name='sekolah-agama-annur';
 const tri=(c,a,b,d)=>{if(!batches.has(c))batches.set(c,[]);batches.get(c).push(...a,...b,...d);};
 const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e);};
 const face=(c,a,b,y0,y1,z)=>quad(c,at(a,y0,z),at(b,y0,z),at(b,y1,z),at(a,y1,z));
 function box(c,a,b,z0,z1,y0,y1){
  face(c,a,b,y0,y1,z0);face(c,a,b,y0,y1,z1);
  for(const x of [a,b])quad(c,at(x,y0,z0),at(x,y0,z1),at(x,y1,z1),at(x,y1,z0));
  quad(c,at(a,y1,z0),at(b,y1,z0),at(b,y1,z1),at(a,y1,z1));
 }
 const Z=F+2.25;
 box(C.cream,L,R,Z,B,.14,H);
 box(C.slab,L-.25,R+.25,F-2.5,Z,.075,.15);
 box(C.cream,L-.15,R+.15,F-.36,Z+.33,3.36,4.18);
 box(C.brick,L-.18,R+.18,F-.39,F-.23,4.18,4.34);
 // Shallow continuous metal roof with terracotta-red fascia and short end roofs.
 const a=L-.72,b=R+.72,f=F-.73,k=B+.64,mid=(f+k)*.5;
 quad(C.roof,at(a,H,f),at(b,H,f),at(b,H+1.25,mid),at(a,H+1.25,mid));
 quad(C.roof,at(a,H+1.25,mid),at(b,H+1.25,mid),at(b,H,k),at(a,H,k));
 for(const x of [a,b])tri(C.brick,at(x,H,f),at(x,H,k),at(x,H+1.25,mid));
 box(C.brick,a,b,f,f+.18,H-.17,H);
 for(let i=0;i<125;i++){
  const u=a+(b-a)*i/125;
  quad(C.steel,at(u,H+.021,f),at(u+.032,H+.021,f),at(u+.032,H+1.27,mid),at(u,H+1.27,mid));
 }
 const bays=14,span=(R-L)/bays;
 for(let i=0;i<=bays;i++){
  const x=L+i*span;
  box(C.brick,x-.18,x+.18,F-.035,F+.34,.15,3.38);
  box(C.brick,x-.18,x+.18,F-.035,F+.34,4.32,H-.025);
  if(i===bays)break;
  const l=x+.46,h=x+span-.46,w=h-l;
  const isDoor=i===6||i===7||i%4===1;
  for(const [y0,y1] of [[isDoor?.36:1.05,3.05],[4.65,7.24]]){
   face(C.shade,l-.07,h+.07,y0-.065,y1+.065,Z-.018);
   face(C.glass,l,h,y0,y1,Z-.045);
   for(let n=1;n<7;n++){const u=l+w*n/7;face(C.brick,u-.028,u+.028,y0,y1,Z-.06);}
   const y=y0+(y1-y0)*.65;face(C.brick,l,h,y-.042,y+.042,Z-.06);
  }
  face(C.glass,l,h,5.10,7.11,B+.022);
  for(let n=1;n<4;n++){const u=l+w*n/4;face(C.brick,u-.04,u+.04,5.10,7.11,B+.041);}
 }
 // Low fence with a clear central opening for the entrance, off the mapped road.
 const fence=F-3.8;
 for(const [a,b]of [[L,-1],[8,R]]){
  box(C.steel,a,b,fence,fence+.055,.26,.315);
  box(C.steel,a,b,fence,fence+.055,1.06,1.12);
  for(let x=a;x<=b;x+=.48)box(C.steel,x,x+.034,fence,fence+.045,.15,1.13);
 }
 box(C.slab,2.25,7.75,F-.42,F-.395,3.52,4.02);
 for(const [c,list]of batches){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(list,3));g.computeVertexNormals();
  const m=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;root.add(mesh);
 }
 return {root,stats:{annurSchools:1},dispose(){for(const m of root.children){m.geometry.dispose();m.material.dispose();}root.clear();}};
}
