import {CLOCK_LAYOUT} from './clock-layout.mjs?v=clockright-20261129';
import * as THREE from './vendor/three.module.js';
import {PURUN_SITES,purunPoint,FOOD_SIZE,FOOD_WING} from './purun-layout.mjs?v=clockright-20261129';
// Photo-based food court; other details are architectural game illustrations
// anchored inside the source OSM sites, rather than surveyed building outlines.
export function buildPurunScene({local,heightAt=()=>0,radius=420}={}){
 const root=new THREE.Group();root.name='tanjung-purun-landmarks';const stats={purunFoodCourts:0,purunLeafRoofs:0,purunClockTowers:0,purunSeaComplexes:0,purunBowlsArenas:0,purunRinks:0,purunTables:0,purunSiteIds:[]},batches=new Map(),materials=new Map(),forms={box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,16),sphere:new THREE.SphereGeometry(1,10,6)};
 const material=type=>{if(!materials.has(type))materials.set(type,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));return materials.get(type)};
 let site,ground;const point=(x,y,z)=>{const p=local(purunPoint(site,x,z));return [p[0],ground+y,p[1]]};
 function triangle(type,colour,a,b,c){if(!batches.has(type))batches.set(type,{points:[],colours:[]});const batch=batches.get(type),col=new THREE.Color(colour);batch.points.push(...a,...b,...c);for(let i=0;i<3;i++)batch.colours.push(col.r,col.g,col.b)}
 const quad=(type,c,a,b,d,e)=>{triangle(type,c,a,b,d);triangle(type,c,a,d,e)};
 function solid(form,type,c,x,y,z,w,h,d,angle=0){const geometry=forms[form],index=geometry.index,position=geometry.attributes.position,at=i=>{const v=new THREE.Vector3().fromBufferAttribute(position,index?index.getX(i):i);v.multiply(new THREE.Vector3(w,h,d));return point(x+v.x*Math.cos(angle)-v.z*Math.sin(angle),y+v.y,z+v.x*Math.sin(angle)+v.z*Math.cos(angle))};for(let i=0;i<(index?index.count:position.count);i+=3)triangle(type,c,at(i),at(i+1),at(i+2))}
 const box=(c,x,y,z,w,h,d,type='body')=>solid('box',type,c,x,y,z,w,h,d);
 function roof(x,z,w,d){box('#e7dfc8',x,3,z,w,6,d);const r=.9;quad('roof','#3a8f8c',point(x-w/2-.6,6,z-d/2-.6),point(x+w/2+.6,6,z-d/2-.6),point(x+w/2,6+r,z),point(x-w/2,6+r,z));quad('roof','#297f82',point(x-w/2,6+r,z),point(x+w/2,6+r,z),point(x+w/2+.6,6,z+d/2+.6),point(x-w/2-.6,6,z+d/2+.6))}
 function lamp(x,z,h=6){solid('cylinder','metal','#536f70',x,h/2,z,.08,h,.08);box('#f6e4b8',x,h,z,.8,.15,.5,'lamps')}
 function leaf(cx,cz,angle){const at=(t,s)=>{const width=8.4*Math.sqrt(Math.max(0,1-t*t));const x=s*width,z=t*19,y=7.2+5*(1-s*s)*Math.sqrt(Math.max(0,1-t*t))+t*.6;return point(cx+x*Math.cos(angle)-z*Math.sin(angle),y,cz+x*Math.sin(angle)+z*Math.cos(angle))};for(let j=0;j<24;j++)for(let k=0;k<12;k++){const t=-1+j/12,t2=t+1/12,s=-1+k/6,s2=s+1/6,glass=Math.abs((s+s2)/2)<.32;quad(glass?'glass':'roof',glass?'#277b92':'#326b65',at(t,s),at(t,s2),at(t2,s2),at(t2,s))}stats.purunLeafRoofs++}
 for(const current of PURUN_SITES){if(Math.hypot(...local(current.centre))>radius)continue;site=current;ground=heightAt(site.centre)||0;stats.purunSiteIds.push(site.key);
  if(site.key==='food'){
   stats.purunFoodCourts++;const s=FOOD_SIZE,a=FOOD_WING;for(const z of [-1,1])roof(0,z*(s-a)/2,s,a);for(const x of [-1,1])roof(x*(s-a)/2,0,a,s-2*a);
   solid('cylinder','body','#c6bca7',0,.07,0,13,.14,13);for(const r of [5,9,12])for(let n=0;n<64;n++){const u=n*Math.PI/32,v=(n+1)*Math.PI/32;quad('body','#e7d4b8',point(Math.cos(u)*r,.16,Math.sin(u)*r),point(Math.cos(v)*r,.16,Math.sin(v)*r),point(Math.cos(v)*(r+.24),.16,Math.sin(v)*(r+.24)),point(Math.cos(u)*(r+.24),.16,Math.sin(u)*(r+.24)))}
   leaf(0,-(s-a)/2,0);leaf(-(s-a)/2,0,Math.PI/2);leaf((s-a)/2,0,-Math.PI/2);
   // Open centre and two unobstructed access corridors; seating along the edges.
   for(const z of [-18,18])for(const x of [-18,-6,6,18]){solid('cylinder','metal','#728c83',x,.65,z,.08,1.3,.08);solid('cylinder','body','#e2bd76',x,1.35,z,1.35,.12,1.35);for(const side of [-1,1])solid('cylinder','body','#8db59b',x+side*2,.55,z,.42,.8,.42);stats.purunTables++}
   for(const side of [-1,1])for(let n=-3;n<=3;n++){box('#326e78',n*6,2.4,side*26.9,4.7,2.4,.16,'glass');box(n%2?'#e1aa68':'#5caaa5',n*6,4.5,side*27,5.2,.8,.24);box('#e6e3c9',n*6,1.5,side*25.7,4.7,.9,1.4)}
   for(const z of [-42,42])for(const x of [-39,-13,13,39])lamp(x,z,5.5);
  }else if(site.key==='clock'){
   stats.purunClockTowers++;stats.clockFrontFacesRoad=true;
   // The approach ends before the mapped road, leaving its carriageway clear.
   box('#bcb6a2',0,.045,(CLOCK_LAYOUT.pathEnd+4)/2,3.2,.09,CLOCK_LAYOUT.pathEnd-4);for(let z=6;z<CLOCK_LAYOUT.pathEnd;z+=1)box(z%2?'#aeb3a9':'#c1b7a3',0,.1,z,3.1,.035,.035);
   for(let n=0;n<5;n++)box('#bba993',0,.08*(n+1),5.2-n*.4,3.2,.16*(n+1),.65);
   // Hedges frame the base and keep the foreground grass open.
   for(const side of [-1,1]){box('#61934c',side*5,.55,0,1.2,1.1,10);for(const z of [10,25,43]){box('#485754',side*3.8,.45,z,1,.9,1);for(const dx of [-.24,0,.24])solid('cylinder','metal','#b5c6c7',side*3.8+dx,2.85,z,.055,4.8,.055);solid('cylinder','metal','#344d51',side*3.8,5.25,z,.32,.18,.32);solid('cylinder','lamps','#f6e8b9',side*3.8,5.1,z,.23,.2,.23)}}
   // Front gateway: silver uprights, cross-bars and the circular Labuan plaque.
   for(const side of [-1,1]){box('#57625c',side*3.4,.5,7,1.1,1,1.1);for(const dx of [-.22,0,.22])solid('cylinder','metal','#b9c8c7',side*3.4+dx,3.3,7,.06,5.6,.06)}for(const y of [4,5.4])box('#b5c5c5',0,y,7,6.8,.1,.12);
   for(let n=0;n<64;n++){const a=n*Math.PI/32,b=(n+1)*Math.PI/32;triangle('faces','#e7e9dc',point(0,4.7,7.08),point(Math.sin(a)*1.1,4.7+Math.cos(a)*1.1,7.08),point(Math.sin(b)*1.1,4.7+Math.cos(b)*1.1,7.08));quad('metal','#91a7ab',point(Math.sin(a)*1.12,4.7+Math.cos(a)*1.12,7.09),point(Math.sin(b)*1.12,4.7+Math.cos(b)*1.12,7.09),point(Math.sin(b)*1.2,4.7+Math.cos(b)*1.2,7.09),point(Math.sin(a)*1.2,4.7+Math.cos(a)*1.2,7.09))}
   const glyphs={L:['10000','10000','10000','10000','10000','10000','11111'],A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],U:['10001','10001','10001','10001','10001','10001','01110'],N:['10001','11001','11001','10101','10011','10011','10001']};
   [...'LABUAN'].forEach((c,n)=>glyphs[c].forEach((line,row)=>[...line].forEach((on,col)=>{if(on==='1'){const x=-.85+n*.29+col*.05,y=4.84-row*.05;quad('metal','#243e46',point(-x,y,7.1),point(-x-.043,y,7.1),point(-x-.043,y+.043,7.1),point(-x,y+.043,7.1))}})));
box('#d4c4ad',0,.4,0,8,.8,8);box('#e5ddce',0,4,0,4.8,7,4.8);box('#f3eee1',0,8.1,0,5.4,.45,5.4);box('#ddd5c3',0,10.5,0,4.2,4.5,4.2);box('#f2ecdc',0,13.4,0,5,.4,5);box('#e4dac4',0,15,0,4.6,2.8,4.6);box('#f0e8d4',0,16.5,0,5.4,.35,5.4);
   for(const [a,b]of [[[-3,-3],[3,-3]],[[3,-3],[3,3]],[[3,3],[-3,3]],[[-3,3],[-3,-3]]])triangle('roof','#6e5548',point(...[a[0],16.7,a[1]]),point(...[b[0],16.7,b[1]]),point(0,19,0));
   for(const side of [-1,1])for(let y=.9;y<7.4;y+=.6){box('#9c9f97',0,y,side*2.43,4.8,.025,.025);box('#9c9f97',side*2.43,y,0,.025,.025,4.8)}
   box('#685443',0,2.5,2.45,1.8,3.5,.035);box('#b6ac91',0,1,2.49,.055,1.7,.03);
   for(const [y,r]of [[4.25,.9],[10.6,.55]]){const z=y>5?2.135:2.455;for(let n=0;n<24;n++){const a=n*Math.PI/24,b=(n+1)*Math.PI/24;triangle('glass','#365960',point(0,y,z),point(Math.cos(a)*r,y+Math.sin(a)*r,z),point(Math.cos(b)*r,y+Math.sin(b)*r,z))}if(y>5)box('#365960',0,y-.55,z,1.1,1.1,.035,'glass')}
   const date=new Date(),minutes=date.getUTCMinutes(),hours=(date.getUTCHours()+8)%12;
   for(let face=0;face<4;face++){const angle=face*Math.PI/2,rad=[Math.sin(angle),Math.cos(angle)],tangent=[Math.cos(angle),-Math.sin(angle)],at=(x,y,offset=2.34)=>point(rad[0]*offset+tangent[0]*x,15+y,rad[1]*offset+tangent[1]*x);
    for(let n=0;n<40;n++){const a=n*Math.PI/20,b=(n+1)*Math.PI/20;triangle('faces','#fff8df',at(0,0),at(Math.sin(a),Math.cos(a)),at(Math.sin(b),Math.cos(b)))}
    for(let n=0;n<12;n++){const a=n*Math.PI/6,x=Math.sin(a)*.82,y=Math.cos(a)*.82;quad('metal','#40515a',at(x-.035,y-.06,2.36),at(x+.035,y-.06,2.36),at(x+.035,y+.06,2.36),at(x-.035,y+.06,2.36))}
    for(const [a,r]of [[minutes*Math.PI/30,.75],[(hours+minutes/60)*Math.PI/6,.52]])triangle('metal','#253b43',at(-.045,0,2.38),at(.045,0,2.38),at(Math.sin(a)*r,Math.cos(a)*r,2.38));
   }for(const x of [-3,3])lamp(x,3,2.3);
  }else if(site.key==='sea'){
   stats.purunSeaComplexes++;box('#e4dcd0',0,3.5,0,80,7,28);box('#e4dcd0',0,7.2,0,66,1.1,24);box('#438b9b',0,5.4,14.08,74,2.1,.12,'glass');box('#438b9b',0,5.4,-14.08,74,2.1,.12,'glass');
   for(const side of [-1,1])for(let n=0;n<40;n++){const x=-42+n*2.1,x2=x+2.1,y=8+5*Math.sin((x+42)/84*Math.PI),y2=8+5*Math.sin((x2+42)/84*Math.PI);quad('roof',side<0?'#4b9c9b':'#36868d',point(x,y,0),point(x2,y2,0),point(x2,y2-1.5,side*18),point(x,y-1.5,side*18))}
   // Bow tips and portholes echo the documented ship-inspired architecture.
   for(const side of [-1,1]){triangle('body','#d4d6c8',point(side*40,.3,-14),point(side*40,.3,14),point(side*49,3,0));triangle('body','#d4d6c8',point(side*40,7,-14),point(side*40,7,14),point(side*49,7,0));for(const z of [-13,13])box('#f1ede0',side*35,4,z,.5,8,.5)}
   for(const x of [-36,-24,-12,0,12,24,36]){solid('sphere','glass','#306b81',x,2.5,14.15,.85,.85,.1);lamp(x,-21,5)}
  }else{
   stats.purunBowlsArenas++;box('#2f865d',0,.1,0,44,.2,44);for(const z of [-23,23])box('#d5d9c6',0,.08,z,47,.16,1.2);for(const x of [-23,23])box('#d5d9c6',x,.08,0,1.2,.16,47);
   for(let n=0;n<8;n++){const x=-19.25+n*5.5;stats.purunRinks++;for(const z of [-21.7,21.7]){box('#f0e5bc',x,.18,z,.18,.2,.3);solid('sphere','body','#222e30',x+.55,.26,z*.55,.22,.22,.22)}solid('sphere','body','#f5f3dc',x,.21,10,.09,.09,.09)}
   box('#e8dcc9',0,1.65,-28,34,3.3,8);box('#42868a',0,3.5,-28,36,.35,10,'roof');for(const x of [-12,-4,4,12])box('#54899d',x,2,-23.95,4,1.5,.1,'glass');
   for(let n=0;n<3;n++)box('#97a6a0',0,.35+n*.3,26+n,32,.6,1.5);box('#4d9798',0,4,28,36,.3,7,'roof');for(const x of [-16,16]){box('#687f80',x,2,28,.12,4,.12);for(const z of [-24,24])lamp(x,z,9)}
  }
 }
 for(const [type,batch]of batches){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(batch.points,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(batch.colours,3));geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,material(type));mesh.name='purun-'+type;mesh.frustumCulled=false;root.add(mesh)}for(const g of Object.values(forms))g.dispose();
 return {root,stats,setMood(id){for(const [type,m]of materials){m.emissive.set(id==='night'?(type==='glass'?0x138eaf:type==='lamps'?0xffe2a2:type==='faces'?0xffebbc:0):0);m.emissiveIntensity=type==='glass'?.7:1}},dispose(){for(const mesh of root.children)mesh.geometry.dispose();for(const m of materials.values())m.dispose();root.clear()}};
}
