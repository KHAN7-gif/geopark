import * as THREE from './vendor/three.module.js';
import {PERBADANAN_TOWER as tower,PERBADANAN_OFFICE_FLOOR,perbadananOfficeView} from './perbadanan-layout.mjs?v=perbadanan-office-20261202';
const LETTERS={A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10100','10010','10001'],U:['10001','10001','10001','10001','10001','10001','01110']};
export function buildPerbadananModel({ring,center,ground=0}){
 const root=new THREE.Group();root.name='menara-perbadanan';const stats={perbadananTowers:1,perbadananFloors:tower.floors,perbadananGlassBands:0,perbadananBandsByFloor:Array(tower.floors).fill(0),perbadananBlankFacades:1,perbadananOfficeFloor:9,perbadananDesks:0,perbadananMeetingSeats:6},batches=new Map();let part='lower';
 const area=ring.reduce((sum,a,i)=>{const b=ring[(i+1)%ring.length];return sum+a[0]*b[1]-b[0]*a[1]},0),sign=area>=0?1:-1,height=tower.floors*tower.storeyHeight,top=ground+height,ninth=(PERBADANAN_OFFICE_FLOOR-1)*tower.storeyHeight;
 function tri(colour,a,b,c){if(!batches.has(part))batches.set(part,{p:[],c:[]});const q=batches.get(part),col=new THREE.Color(colour);q.p.push(...a,...b,...c);for(let i=0;i<3;i++)q.c.push(col.r,col.g,col.b)}
 const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 const a0=ring[0],b0=ring[1],len=Math.hypot(b0[0]-a0[0],b0[1]-a0[1]),u=[(b0[0]-a0[0])/len,(b0[1]-a0[1])/len],v=[-u[1],u[0]],at=(x,y,z)=>[center[0]+u[0]*x+v[0]*z,ground+y,center[1]+u[1]*x+v[1]*z];
 function box(c,x,y,z,w,h,d){const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>at(x+a*w/2,y+b*h/2,z+c*d/2));for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]])quad(c,...f.map(i=>p[i]))}
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length,nx=uz*sign,nz=-ux*sign;
  const point=(t,y,offset=.08)=>[a[0]+ux*t+nx*offset,y,a[1]+uz*t+nz*offset];
  const pane=(t,w,y,h,c,offset=.08)=>quad(c,point(t-w/2,y,offset),point(t+w/2,y,offset),point(t+w/2,y+h,offset),point(t-w/2,y+h,offset));
  for(let floor=0;floor<tower.floors;floor++){part=floor<8?'lower':floor===8?'ninth-frame':'upper';const y=ground+floor*tower.storeyHeight,span=length-.5;
   if(i===tower.blankEdge){pane(length/2,length,y,tower.storeyHeight,'#b9c2c8');pane(length/2,length,y+.18,.035,'#8c9ba4',.1);continue}
   pane(length/2,length,y,.62,'#c6ced2');pane(length/2,length,y+2.67,.53,'#d7dde0');
   const basePart=part;if(floor===8)part='ninth-opaque';pane(length/2,span,y+.62,2.05,tower.glass);if(floor===8){part='ninth-glass';pane(length/2,span,y+.62,2.05,'#b7d2df',.11)}part=basePart;
   const panes=Math.max(2,Math.round(span/1.7));for(let n=1;n<panes;n++)pane(.25+span*n/panes,.045,y+.62,2.05,'#738695',.13);
   for(let n=1;n<Math.ceil(length/2);n++)pane(n*2,.018,y,.6,'#9cabb3',.13);pane(length/2,length,y+.2,.025,'#a5b2b9',.13);
   for(const end of [.12,length-.12])pane(end,.25,y,tower.storeyHeight,'#e0e5e7',.14);
   stats.perbadananGlassBands++;stats.perbadananBandsByFloor[floor]++;
  }
  if(i===2){part='lower';pane(length/2,length-.6,ground+5.65,.95,'#aab6bf',.19);const title='MENARA PERBADANAN LABUAN',step=Math.min(.77,(length-2)/title.length),pixel=step/7,total=title.length*step;for(let n=0;n<title.length;n++){const glyph=LETTERS[title[n]];if(!glyph)continue;for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(glyph[j][k]==='1')pane(length/2-sign*(n*step+k*pixel-total/2),pixel*.9,ground+5.79+(6-j)*pixel,pixel*.9,'#f0f1ed',.25)}
   for(const side of [-1,1]){const t=length/2+side*(length/2-2);const P=(x,y,z)=>point(t+x,ground+y,z);for(let n=0;n<12;n++){const a=n*Math.PI/6,b=(n+1)*Math.PI/6;quad('#c3cdd0',P(Math.cos(a)*.4,0,1.7+Math.sin(a)*.4),P(Math.cos(b)*.4,0,1.7+Math.sin(b)*.4),P(Math.cos(b)*.4,5.7,1.7+Math.sin(b)*.4),P(Math.cos(a)*.4,5.7,1.7+Math.sin(a)*.4))}}
   quad('#c8d0d4',point(.5,ground+5.65,0),point(length-.5,ground+5.65,0),point(length-.5,ground+5.65,2.4),point(.5,ground+5.65,2.4));
  }
 }
 part='upper';for(let i=1;i<ring.length-1;i++)tri('#aebbc0',[ring[0][0],top+.08,ring[0][1]],[ring[i][0],top+.08,ring[i][1]],[ring[i+1][0],top+.08,ring[i+1][1]]);box('#d8e0e1',0,height+.8,0,7,1.4,5);for(const x of [-2,2])box('#819299',x,height+2.5,0,.12,2.1,.12);
 // A photo-inspired exterior with an illustrative open-plan ninth-floor office.
 part='interior';box('#ddd4c4',0,ninth+.08,0,len-.5,.16,len-.5);for(const x of [-7,-2.4,2.4,7])for(const z of [-6,0,6]){box('#d2b088',x,ninth+.85,z,2.4,.14,1.2);for(const side of [-1,1])box('#839497',x+side*.95,ninth+.42,z,.09,.76,.9);box('#263944',x,ninth+1.25,z-.23,.7,.45,.075);box('#586f76',x,ninth+.99,z-.23,.08,.28,.09);box('#5b676c',x,ninth+.94,z+.22,.6,.04,.2);box('#4a6a79',x,ninth+.55,z+1.05,.65,.16,.62);box('#4a6a79',x,ninth+.95,z+1.35,.65,.7,.12);box('#74878c',x,ninth+.29,z+1.05,.09,.48,.09);box('#9ba9a6',x,ninth+1.03,z-.62,2.4,.65,.07);stats.perbadananDesks++}
 box('#c3a783',0,ninth+.8,-10,5,.15,1.5);for(const x of [-1.7,0,1.7])for(const z of [-11.2,-8.8]){box('#536f7e',x,ninth+.5,z,.62,.16,.6);box('#536f7e',x,ninth+.95,z+(z<-10?-.25:.25),.62,.75,.1)}
 box('#e8e9e3',-10,ninth+.8,0,1.2,1.6,3);for(const z of [-1,0,1])box('#6b848c',-10,ninth+1.3,z,.9,.06,.04);for(const x of [-10,10])for(const z of [-10,10]){box('#a39883',x,ninth+.4,z,.7,.8,.7);box('#5d9264',x,ninth+1.15,z,.85,1,.85)}
 for(const [key,b]of batches){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geometry.computeVertexNormals();const material=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:key==='ninth-glass'?90:35,transparent:key==='ninth-glass',opacity:key==='ninth-glass'?.12:1,depthWrite:key!=='ninth-glass'}),mesh=new THREE.Mesh(geometry,material);mesh.name='perbadanan-'+key;mesh.frustumCulled=false;root.add(mesh)}
 function setView(point,zoom){const office=perbadananOfficeView(point,zoom);root.userData.officeVisible=office;for(const name of ['interior','ninth-glass'])root.getObjectByName('perbadanan-'+name).visible=office;for(const name of ['upper','ninth-opaque'])root.getObjectByName('perbadanan-'+name).visible=!office}
 setView(tower.centre,18);return {root,stats,setView,dispose(){for(const o of root.children){o.geometry.dispose();o.material.dispose()}root.clear()}};
}
