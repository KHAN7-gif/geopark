import * as THREE from './vendor/three.module.js';
import {CHIMNEY} from './chimney-layout.mjs?v=perbadanan-facades-20261202';
export function chimneyBrickPixels(){const width=128,height=64,data=new Uint8Array(width*height*4);let seed=61202;for(let y=0;y<height;y++)for(let x=0;x<width;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const row=Math.floor(y/16),xx=(x+(row%2)*16)%128,joint=y%16<1||xx%32<1,brick=(Math.floor(xx/32)*37+row*19)%45,n=(seed>>>24)/255,colour=joint?[197,174,140]:[154+brick+n*25,85+brick*.6+n*22,57+brick*.5+n*18];if(!joint&&n>.91)for(let c=0;c<3;c++)colour[c]=colour[c]*.6+[211,191,154][c]*.4;const i=(y*width+x)*4;for(let c=0;c<3;c++)data[i+c]=colour[c];data[i+3]=255}return {width,height,data}}
export function buildChimneyModel({local,heightAt=()=>0,radius=420}={}){
 const root=new THREE.Group();root.name='chimney-monument';const origin=local(CHIMNEY.centre),stats={chimneyTowers:0,chimneyArches:0,chimneyBands:0};if(Math.hypot(...origin)>radius)return {root,stats,setMood(){},dispose(){root.clear()}};
 const ground=heightAt(CHIMNEY.centre)||0,at=(x,y,z)=>[origin[0]+x,ground+y,origin[1]+z],batches=new Map();
 function tri(type,c,a,b,d){if(!batches.has(type))batches.set(type,{p:[],c:[]});const q=batches.get(type),col=new THREE.Color(c);q.p.push(...a,...b,...d);for(let i=0;i<3;i++)q.c.push(col.r,col.g,col.b)}
 const quad=(t,c,a,b,d,e)=>{tri(t,c,a,b,d);tri(t,c,a,d,e)};
 function box(type,c,x,y,z,w,h,d){const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>at(x+a*w/2,y+b*h/2,z+c*d/2));for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]])quad(type,c,...f.map(i=>p[i]))}
 box('brick','#ffffff',0,.15,0,6.6,.3,6.6);
 // Open arched portals face south and west, as in the historical reference.
 const side=(face,x,y,offset=0)=>face===0?at(x,y,2.8+offset):face===1?at(-2.8-offset,y,x):face===2?at(x,y,-2.8-offset):at(2.8+offset,y,x);
 for(let face=0;face<4;face++){
  const p=(x,y,o=0)=>side(face,x,y,o);
  if(face>1){quad('brick','#ffffff',p(-2.8,.3),p(2.8,.3),p(2.8,7.4),p(-2.8,7.4));continue}
  stats.chimneyArches++;for(const sign of [-1,1]){const l=sign<0?-2.8:.95,r=sign<0?-.95:2.8;quad('brick','#ffffff',p(l,.3),p(r,.3),p(r,7.4),p(l,7.4))}
  for(let j=0;j<32;j++){const x=-.95+j*1.9/32,X=x+1.9/32,y=2.35+Math.sqrt(Math.max(0,.95*.95-x*x)),Y=2.35+Math.sqrt(Math.max(0,.95*.95-X*X));quad('brick','#ffffff',p(x,y),p(X,Y),p(X,7.4),p(x,7.4));quad('dark','#554233',p(x,y),p(x,y,-.42),p(X,Y,-.42),p(X,Y));tri('dark','#322b25',p(0,2.35,-.44),p(x,y,-.44),p(X,Y,-.44))}
  quad('dark','#322b25',p(-.95,.3,-.44),p(.95,.3,-.44),p(.95,2.35,-.44),p(-.95,2.35,-.44));
  for(let j=0;j<20;j++){const a=j*Math.PI/20,b=(j+1)*Math.PI/20;quad('brick',j%2?'#e0c3a3':'#d4b294',p(Math.cos(a)*.96,2.35+Math.sin(a)*.96,.025),p(Math.cos(b)*.96,2.35+Math.sin(b)*.96,.025),p(Math.cos(b)*1.18,2.35+Math.sin(b)*1.18,.025),p(Math.cos(a)*1.18,2.35+Math.sin(a)*1.18,.025))}
 }
 for(const y of [6.6,7.4,7.75])box('trim','#83573e',0,y,0,y===7.75?5.0:5.9,.14,y===7.75?5.0:5.9);
 // Tapered square shaft and its projecting horizontal brick courses.
 const width=y=>4.4-(y-8.0)/(30.7-8.0)*1.48;
 for(let face=0;face<4;face++){const point=(sign,y)=>{const h=width(y)/2;return face===0?at(sign*h,y,h):face===1?at(-h,y,sign*h):face===2?at(sign*h,y,-h):at(h,y,sign*h)};quad('brick','#ffffff',point(-1,7.8),point(1,7.8),point(1,30.7),point(-1,30.7))}
 box('brick','#ffffff',0,7.7,0,4.8,.6,4.8);
 for(let n=0;n<15;n++){const y=8.5+n*1.48,w=width(y)+.23;box('trim','#76533d',0,y,0,w,.12,w);box('brick','#eee6d7',0,y+.11,0,w,.10,w);stats.chimneyBands++}
 box('brick','#ffffff',0,30.9,0,3.3,.4,3.3);
 // Narrow dark crown slots and a hollow coping, rather than a flat roof block.
 for(let face=0;face<4;face++){const front=(x,y)=>face===0?at(x,y,1.61):face===1?at(-1.61,y,x):face===2?at(x,y,-1.61):at(1.61,y,x);quad('dark','#44362d',front(-1.45,31.1),front(1.45,31.1),front(1.45,32.2),front(-1.45,32.2));for(const x of [-1.4,-.7,0,.7,1.4]){const a=front(x-.09,31.1),b=front(x+.09,31.1),c=front(x+.09,32.2),d=front(x-.09,32.2);quad('brick','#ffffff',a,b,c,d)}}
 for(const z of [-1.6,1.6])box('brick','#f0e0c9',0,32.35,z,3.55,.3,.35);for(const x of [-1.6,1.6])box('brick','#f0e0c9',x,32.35,0,.35,.3,2.9);quad('dark','#312b26',at(-1.3,32.15,-1.3),at(1.3,32.15,-1.3),at(1.3,32.15,1.3),at(-1.3,32.15,1.3));
 const pixels=chimneyBrickPixels(),texture=new THREE.DataTexture(pixels.data,pixels.width,pixels.height);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;
 for(const [type,b]of batches){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geometry.computeVertexNormals();if(type==='brick'){const normals=geometry.attributes.normal.array,uv=[];for(let i=0;i<b.p.length;i+=3){const side=Math.abs(normals[i])>Math.abs(normals[i+2]);uv.push((side?b.p[i+2]-origin[1]:b.p[i]-origin[0])/.96,(Math.abs(normals[i+1])>.8?b.p[i+2]-origin[1]:b.p[i+1]-ground)/.32)}geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}const material=new THREE.MeshLambertMaterial({vertexColors:true,map:type==='brick'?texture:null,side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material);mesh.name='chimney-'+type;mesh.frustumCulled=false;root.add(mesh)}
 stats.chimneyTowers=1;return {root,stats,setMood(){},dispose(){texture.dispose();for(const o of root.children){o.geometry.dispose();o.material.dispose()}root.clear()}};
}
