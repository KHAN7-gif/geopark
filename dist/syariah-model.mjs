import * as THREE from './vendor/three.module.js';
import {SYARIAH_ANCHOR,SYARIAH_BEARING,SYARIAH_DIMENSIONS} from './syariah-layout.mjs?v=publicbank-20261206';

export function buildSyariahCourt({local,heightAt=()=>0}){
 const [ox,oz]=local(SYARIAH_ANCHOR),ground=heightAt(SYARIAH_ANCHOR)||0;
 const t=SYARIAH_BEARING*Math.PI/180,d=[Math.sin(t),-Math.cos(t)],right=[-d[1],d[0]];
 const at=(x,y,z)=>[ox+x*right[0]+z*d[0],ground+y,oz+x*right[1]+z*d[1]];
 const root=new THREE.Group();root.name='mahkamah-syariah-labuan';const batches=new Map();
 const color={wall:0xc7cbd0,pillar:0x828c94,white:0xe6e7e3,glass:0x324850,roof:0x898783,gold:0xe8ad29,ground:0xa3a4a0,rail:0x343e42};
 const tri=(m,a,b,c)=>{if(!batches.has(m))batches.set(m,[]);batches.get(m).push(...a,...b,...c);};
 const quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d);};
 const front=(m,a,b,y0,y1,z)=>quad(m,at(a,y0,z),at(b,y0,z),at(b,y1,z),at(a,y1,z));
 function box(m,a,b,z0,z1,y0,y1){
  front(m,a,b,y0,y1,z0);front(m,a,b,y0,y1,z1);
  for(const x of [a,b])quad(m,at(x,y0,z0),at(x,y0,z1),at(x,y1,z1),at(x,y1,z0));
  quad(m,at(a,y1,z0),at(b,y1,z0),at(b,y1,z1),at(a,y1,z1));
 }
 function arch(m,x,width,z,y0,spring,tip){
  front(m,x-width/2,x+width/2,y0,spring,z);
  const apex=at(x,tip,z);
  for(const side of [-1,1])for(let i=0;i<8;i++){
   const p=k=>at(x+side*width/2*Math.cos(k*Math.PI/16),spring+(tip-spring)*Math.pow(Math.sin(k*Math.PI/16),.82),z);
   tri(m,apex,p(i),p(i+1));
  }
 }
 const {width,depth,height}=SYARIAH_DIMENSIONS;
 const L=-width/2,R=width/2,F=-depth/2,B=depth/2;
 box(color.wall,L,R,F,B,.06,height);
 box(color.pillar,L-.4,R+.4,F-.4,B+.4,18.2,19);
 box(color.roof,L+.7,R-.7,F+.5,B-.5,19,19.30);
 // Low standing-seam roof within the rectangular parapet.
 const e=[at(-10,19.4,-9),at(10,19.4,-9),at(10,19.4,8),at(-10,19.4,8)],ridge=[at(-5.3,21,-1),at(5.3,21,-1)];
 quad(color.roof,e[0],e[1],ridge[1],ridge[0]);quad(color.roof,e[3],e[2],ridge[1],ridge[0]);tri(color.roof,e[0],e[3],ridge[0]);tri(color.roof,e[1],e[2],ridge[1]);
 for(const x of [-17.2,-12.1,-6.5,6.5,12.1,17.2])box(color.pillar,x-.27,x+.27,F-.31,F,0,18.3);
 for(const side of [-1,1]){
  const a=side<0?-16.65:12.55,b=a+4;
  for(const [lo,hi] of [[2.7,6.2],[7.0,11],[11.8,15.9]])front(color.white,a,b,lo,hi,F-.04);
  for(const x of [8,10.6].map(k=>k*side)){
   arch(color.white,x,1.30,F-.10,6.3,15.1,17.1);
   arch(color.glass,x,.79,F-.15,6.64,14.94,16.45);
  }
 }
 front(color.white,-5.9,5.9,8.4,17.6,F-.05);
 // Fine diamond screen suggested by the reference, without using photographs as textures.
 for(let iy=0;iy<15;iy++)for(let ix=0;ix<23;ix++){
  const x=-5.54+ix*.50+(iy%2)*.20,y=8.72+iy*.58;
  if(x>5.55)continue;
  quad(color.wall,at(x,y-.10,F-.083),at(x+.095,y,F-.083),at(x,y+.10,F-.083),at(x-.095,y,F-.083));
 }
 // Road-facing porch; the gold dome belongs here, not atop the main roof.
 arch(color.glass,0,5.4,F-.13,.22,4.0,6.35);
 for(const x of [-4.85,4.15])box(color.white,x,x+.7,-22.6,-17,0,6.2);
 box(color.pillar,-5.45,5.45,-23.15,-16.95,6.08,6.92);
 box(color.white,-4.7,4.7,-22.5,-17.25,6.93,7.25);
 const profile=[[2.0,7.2],[2.75,7.46],[3,8.14],[2.83,9.09],[2.12,9.85],[1.06,10.39],[.42,10.75],[0,11.18]];
 const dome=(a,[r,y])=>at(Math.cos(a)*r,y,-19.75+Math.sin(a)*r);
 for(let i=0;i<32;i++)for(let j=1;j<profile.length;j++){const a=i*Math.PI/16,b=a+Math.PI/16;quad(color.gold,dome(a,profile[j-1]),dome(b,profile[j-1]),dome(b,profile[j]),dome(a,profile[j]));}
 for(const side of [-1,1]){
  const x=side*(R+.035);
  for(let row=0;row<3;row++)for(let k=0;k<8;k++){
   const y=2.25+5*row,z=-13.6+k*3.58;
   quad(color.glass,at(x,y,z),at(x,y,z+1.35),at(x,y+1.95,z+1.35),at(x,y+1.95,z));
  }
 }
 // Forecourt and open entrance between two sections of the low street-facing fence.
 box(color.ground,-16.8,16.8,-28.8,-17.1,.015,.055);
 for(const [a,b]of [[-18.6,-5.4],[5.4,18.6]]){
  box(color.white,a,b,-29.4,-28.95,0,.6);
  for(let x=a;x<=b;x+=.58)box(color.rail,x,x+.055,-29.26,-29.19,.6,2.12);
  for(const y of [1,1.87])box(color.rail,a,b,-29.26,-29.19,y,y+.065);
  for(const x of [a,b])box(color.pillar,x-.19,x+.19,-29.5,-28.86,0,2.35);
 }
 for(const [m,list]of batches){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(list,3));g.computeVertexNormals();
  const material=new THREE.MeshLambertMaterial({color:m,side:THREE.DoubleSide});
  const mesh=new THREE.Mesh(g,material);mesh.frustumCulled=false;root.add(mesh);
 }
 return {root,stats:{syariahCourts:1},dispose(){for(const m of root.children){m.geometry.dispose();m.material.dispose();}root.clear();}};
}
