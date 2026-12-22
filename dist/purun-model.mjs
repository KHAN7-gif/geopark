import {addFoodCourtRoof} from './food-court-roof.mjs?v=harrisons-20261209';
import {addSeaComplex} from './sea-complex-model.mjs?v=harrisons-20261209';
import {CLOCK_LAYOUT} from './clock-layout.mjs?v=harrisons-20261209';
import * as THREE from './vendor/three.module.js';
import {PURUN_SITES,purunPoint,FOOD_SIZE,FOOD_WING} from './purun-layout.mjs?v=harrisons-20261209';
// Photo-based food court; other details are architectural game illustrations
// anchored inside the source OSM sites, rather than surveyed building outlines.
export function buildPurunScene({local,heightAt=()=>0,radius=420}={}){
 const root=new THREE.Group();root.name='tanjung-purun-landmarks';const stats={purunFoodCourts:0,purunLeafRoofs:0,purunClockTowers:0,purunSeaComplexes:0,purunBowlsArenas:0,purunRinks:0,purunTables:0,purunSiteIds:[]},batches=new Map(),materials=new Map(),forms={box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,16),sphere:new THREE.SphereGeometry(1,10,6)};
 const material=type=>{if(!materials.has(type))materials.set(type,type==='sea-glass'?new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:85,specular:0x719b8c}):new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));return materials.get(type)};
 let site,ground;const point=(x,y,z)=>{const p=local(purunPoint(site,x,z));return [p[0],ground+y,p[1]]};
 function triangle(type,colour,a,b,c){if(!batches.has(type))batches.set(type,{points:[],colours:[]});const batch=batches.get(type),col=new THREE.Color(colour);batch.points.push(...a,...b,...c);for(let i=0;i<3;i++)batch.colours.push(col.r,col.g,col.b)}
 const quad=(type,c,a,b,d,e)=>{triangle(type,c,a,b,d);triangle(type,c,a,d,e)};
 function solid(form,type,c,x,y,z,w,h,d,angle=0){const geometry=forms[form],index=geometry.index,position=geometry.attributes.position,at=i=>{const v=new THREE.Vector3().fromBufferAttribute(position,index?index.getX(i):i);v.multiply(new THREE.Vector3(w,h,d));return point(x+v.x*Math.cos(angle)-v.z*Math.sin(angle),y+v.y,z+v.x*Math.sin(angle)+v.z*Math.cos(angle))};for(let i=0;i<(index?index.count:position.count);i+=3)triangle(type,c,at(i),at(i+1),at(i+2))}
 const box=(c,x,y,z,w,h,d,type='body')=>solid('box',type,c,x,y,z,w,h,d);
 function lamp(x,z,h=6){solid('cylinder','metal','#536f70',x,h/2,z,.08,h,.08);box('#f6e4b8',x,h,z,.8,.15,.5,'lamps')}
 for(const current of PURUN_SITES){if(Math.hypot(...local(current.centre))>radius)continue;site=current;ground=heightAt(site.centre)||0;stats.purunSiteIds.push(site.key);
  if(site.key==='food'){
   stats.purunFoodCourts++;addFoodCourtRoof({size:FOOD_SIZE,wing:FOOD_WING,point,quad,box,stats});
   solid('cylinder','body','#c6bca7',0,.07,0,13,.14,13);for(const r of [5,9,12])for(let n=0;n<64;n++){const u=n*Math.PI/32,v=(n+1)*Math.PI/32;quad('body','#e7d4b8',point(Math.cos(u)*r,.16,Math.sin(u)*r),point(Math.cos(v)*r,.16,Math.sin(v)*r),point(Math.cos(v)*(r+.24),.16,Math.sin(v)*(r+.24)),point(Math.cos(u)*(r+.24),.16,Math.sin(u)*(r+.24)))}
   // Open centre and two unobstructed access corridors; seating along the edges.
   for(const z of [-18,18])for(const x of [-18,-6,6,18]){solid('cylinder','metal','#728c83',x,.65,z,.08,1.3,.08);solid('cylinder','body','#e2bd76',x,1.35,z,1.35,.12,1.35);for(const side of [-1,1])solid('cylinder','body','#8db59b',x+side*2,.55,z,.42,.8,.42);stats.purunTables++}
   for(const side of [-1,1])for(let n=-3;n<=3;n++){box('#326e78',n*6,2.4,side*26.9,4.7,2.4,.16,'glass');box(n%2?'#e1aa68':'#5caaa5',n*6,4.5,side*27,5.2,.8,.24);box('#e6e3c9',n*6,1.5,side*25.7,4.7,.9,1.4)}
   for(const z of [-42,42])for(const x of [-39,-13,13,39])lamp(x,z,5.5);
  }else if(site.key==='clock'){
   stats.purunClockTowers++;stats.clockFrontFacesRoad=true;
   // Architectural reconstruction from the supplied front and side photographs.
   // Keep the surveyed monument pin and east-facing approach; dimensions are illustrative.
   const stone=['#b9b7ae','#c0bdb3','#b4b2aa','#c7c3b9'],joint='#777970',bronze='#9a805d',silver='#c9d4d4';
   const wall=(lo,hi,width,rows)=>{
    const step=(hi-lo)/rows;
    for(let row=0;row<rows;row++){
     const y=lo+(row+.5)*step;
     box(joint,0,y,0,width-.04,step,width-.04);
     for(let f=0;f<4;f++){
      const angle=f*Math.PI/2,rad=[Math.sin(angle),Math.cos(angle)],tan=[Math.cos(angle),-Math.sin(angle)];
      const cuts=row%2?[-width/2,-width/4,width/4,width/2]:[-width/2,0,width/2];
      for(let n=0;n<cuts.length-1;n++){
       const l=cuts[n]+.018,r=cuts[n+1]-.018,at=(u,v)=>point(rad[0]*(width/2+.012)+tan[0]*u,v,rad[1]*(width/2+.012)+tan[1]*u);
       quad('body',stone[(row+n+f)%stone.length],at(l,y-step/2+.022),at(r,y-step/2+.022),at(r,y+step/2-.022),at(l,y+step/2-.022));
      }
     }
    }
   };
   // Paved entrance: alternating muted red/grey bricks, stone edging and modest steps.
   box('#a99a84',0,.045,(CLOCK_LAYOUT.pathEnd+4)/2,3.6,.09,CLOCK_LAYOUT.pathEnd-4);
   for(let n=0;4+.48*n<CLOCK_LAYOUT.pathEnd-.18;n++){
    const z=4+.48*n,red=Math.floor(n/5)%2===0;
    for(let col=0;col<6;col++){
     const x=(col-2.5)*.56,colour=red?(col===0||col===5?'#a95f50':'#aba69b'):(col===2||col===3?'#a86b5a':'#b8b5ad');
     quad('body',colour,point(x-.27,.102,z-.23),point(x+.27,.102,z-.23),point(x+.27,.102,z+.23),point(x-.27,.102,z+.23));
    }
   }
   for(const side of [-1,1])box('#c9bca4',side*1.76,.115,(CLOCK_LAYOUT.pathEnd+4)/2,.15,.12,CLOCK_LAYOUT.pathEnd-4);
   box('#aa8e6d',0,.3,0,7.6,.6,7.8);
   for(let n=0;n<5;n++)box('#b39b80',0,.06*(n+1),5.45-n*.42,3.3,.12*(n+1),.68);
   // Broad masonry base, slightly narrower middle and the four-faced clock chamber.
   wall(.6,7.25,4.9,10);box('#595b58',0,7.4,0,5.27,.3,5.27);
   box('#65635d',0,7.72,0,4.96,.34,4.96);wall(7.91,12.64,4.28,7);
   box('#565854',0,12.82,0,4.72,.36,4.72);box('#77766d',0,13.12,0,4.47,.23,4.47);
   box('#c0bdb1',0,14.76,0,4.35,3.05,4.35);box('#d5cdb7',0,16.34,0,5.15,.25,5.15);
   // Arched stone surround, recessed dark glazing and timber door panels.
   function arch(face,y,w,h,offset,outer,inner,type='body'){
    const angle=face*Math.PI/2,rad=[Math.sin(angle),Math.cos(angle)],tan=[Math.cos(angle),-Math.sin(angle)],at=(x,v,o)=>point(rad[0]*o+tan[0]*x,v,rad[1]*o+tan[1]*x),r=w/2,cy=y+h-r;
    const shape=(radius,base,cap,o,c,t)=>{quad(t,c,at(-radius,base,o),at(radius,base,o),at(radius,cap,o),at(-radius,cap,o));for(let n=0;n<24;n++){const u=n*Math.PI/24,v=(n+1)*Math.PI/24;triangle(t,c,at(0,cap,o),at(radius*Math.cos(u),cap+radius*Math.sin(u),o),at(radius*Math.cos(v),cap+radius*Math.sin(v),o))}};
    shape(r,y,cy,offset,outer,'body');shape(r-.13,y+.13,cy,offset+.021,inner,type);
   }
   arch(0,.73,2.15,4.45,2.48,'#b2a899','#493b2c');
   // Dark brown door, square panel seams, and a teal fanlight in the stone arch.
   for(let j=0;j<3;j++)for(const x of [-.46,.46])box(j%2?'#6d4c36':'#61412e',x,1.23+j*.86,2.513,.82,.72,.035);
   box('#9c8665',0,2.15,2.54,.045,2.55,.04);
   arch(0,4.02,1.78,1.03,2.525,'#776b5c','#244d50','glass');
   for(const face of [0,1,2,3]){
    arch(face,9.1,1.34,2.25,2.173,'#a79d89','#29454a','glass');
    const angle=face*Math.PI/2,rad=[Math.sin(angle),Math.cos(angle)],tangent=[Math.cos(angle),-Math.sin(angle)],at=(x,y,o=2.205)=>point(rad[0]*o+tangent[0]*x,y,rad[1]*o+tangent[1]*x);
    for(const y of [9.8,10.26])quad('body','#9b9b90',at(-.5,y),at(.5,y),at(.5,y+.045),at(-.5,y+.045));
    quad('body','#9b9b90',at(-.022,9.24),at(.022,9.24),at(.022,10.85),at(-.022,10.85));
   }
   // Wide soffit and classical cream brackets under a shallow red-tile hip roof.
   box('#775e50',0,16.56,0,6.36,.19,6.36);box('#c2b8a0',0,16.43,0,6.15,.15,6.15);
   for(const side of [-1,1])for(let n=-3;n<=3;n++){
    box('#dacdb0',n*.63,16.15,side*2.35,.21,.55,.92);
    box('#dacdb0',side*2.35,16.15,n*.63,.92,.55,.21);
   }
   const roofHalf=3.19,roofHeight=1.14,roofY=16.65;
   for(let side=0;side<4;side++){
    const turn=(x,z)=>{const a=side*Math.PI/2;return [x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)]},at=(x,y,z)=>{const p=turn(x,z);return point(p[0],y,p[1])};
    for(let row=0;row<15;row++){
     const t=row/15,u=(row+1)/15,w=roofHalf*(1-t),v=roofHalf*(1-u);
     const y=roofY+roofHeight*t,next=roofY+roofHeight*u;
     quad('roof',row%3===0?'#ad6749':row%3===1?'#b47654':'#a8674a',at(-w,y,w),at(w,y,w),at(v,next,v),at(-v,next,v));
     // Fine roof battens, modelling clay tile courses without adding textures.
     const a=w*.995;quad('roof','#86503e',at(-a,y+.012,w-.012),at(a,y+.012,w-.012),at(a*.988,y+.024,w-.035),at(-a*.988,y+.024,w-.035));
    }
   }
   solid('cylinder','metal','#a6a19a',0,18.17,0,.035,.8,.035);
   // Four clock dials with raised grey stone rings, individual hour/minute ticks and hands.
   const date=new Date(),minutes=date.getUTCMinutes(),hours=(date.getUTCHours()+8)%12;
   for(let face=0;face<4;face++){
    const angle=face*Math.PI/2,rad=[Math.sin(angle),Math.cos(angle)],tangent=[Math.cos(angle),-Math.sin(angle)],at=(x,y,offset)=>point(rad[0]*offset+tangent[0]*x,14.78+y,rad[1]*offset+tangent[1]*x);
    for(let n=0;n<64;n++){const a=n*Math.PI/32,b=(n+1)*Math.PI/32;
     const ring=(r,v,o)=>at(Math.sin(v)*r,Math.cos(v)*r,o);
     quad('body','#96988f',ring(1.16,a,2.22),ring(1.16,b,2.22),ring(.98,b,2.34),ring(.98,a,2.34));
     quad('body','#6f7675',ring(.98,a,2.34),ring(.98,b,2.34),ring(.9,b,2.345),ring(.9,a,2.345));
     triangle('faces','#e2e7de',at(0,0,2.35),ring(.90,a,2.35),ring(.90,b,2.35));
    }
    for(let n=0;n<60;n++){const a=n*Math.PI/30,r=n%5===0?.083:.035,w=n%5===0?.032:.012,x=Math.sin(a)*.78,y=Math.cos(a)*.78,dx=Math.cos(a)*w,dy=-Math.sin(a)*w,rx=Math.sin(a)*r,ry=Math.cos(a)*r;
     quad('metal','#243c43',at(x-dx-rx,y-dy-ry,2.365),at(x+dx-rx,y+dy-ry,2.365),at(x+dx+rx,y+dy+ry,2.365),at(x-dx+rx,y-dy+ry,2.365));
    }
    for(const [a,r,w]of [[minutes*Math.PI/30,.73,.035],[(hours+minutes/60)*Math.PI/6,.49,.065]]){
     const x=Math.sin(a),y=Math.cos(a),dx=Math.cos(a)*w,dy=-Math.sin(a)*w;triangle('metal','#263c42',at(-dx,-dy,2.39),at(dx,dy,2.39),at(x*r,y*r,2.39));
    }
   }
   // Silver tubular gateway with bronze footings, double rails, circular name medallion.
   function pillar(x,z,h){
    solid('cylinder','body',bronze,x,.57,z,.64,1.14,.64);
    for(const dx of [-.24,0,.24])solid('cylinder','metal',silver,x+dx,1.14+(h-1.14)/2,z,.073,h-1.14,.073);
    solid('cylinder','metal','#8c8b78',x,h+.02,z,.23,.13,.23);
    solid('sphere','lamps','#e8d7ad',x,h+.16,z,.27,.12,.27);
   }
   for(const side of [-1,1]){
    for(const z of [7,10.2])pillar(side*3.15,z,7.1);
    for(const z of [20,36])pillar(side*4.15,z,4.35);
    for(const z of [2,5,11,16,22,28,34,40])box('#73934e',side*5.1,.37,z,1.65,.74,2.8);
   }
   for(const y of [5.15,6.55])box(silver,0,y,7.0,6.3,.095,.13);
   const plaqueY=5.85;
   for(let n=0;n<64;n++){
    const a=n*Math.PI/32,b=(n+1)*Math.PI/32,ring=(r,k,z)=>point(Math.sin(k)*r,plaqueY+Math.cos(k)*r,z);
    triangle('faces','#e0e5de',point(0,plaqueY,7.09),ring(.85,a,7.09),ring(.85,b,7.09));
    for(const r of [.86,.99,1.12])quad('metal',r===.99?'#7e969a':silver,ring(r,a,7.12),ring(r,b,7.12),ring(r+.065,b,7.12),ring(r+.065,a,7.12));
   }
   const glyphs={L:['10000','10000','10000','10000','10000','10000','11111'],A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],U:['10001','10001','10001','10001','10001','10001','01110'],N:['10001','11001','11001','10101','10011','10011','10001']};
   [...'LABUAN'].forEach((c,n)=>glyphs[c].forEach((line,row)=>[...line].forEach((on,col)=>{if(on==='1'){const x=-.72+n*.24+col*.041,y=plaqueY+.15-row*.041;quad('metal','#263f48',point(-x,y,7.14),point(-x-.036,y,7.14),point(-x-.036,y+.036,7.14),point(-x,y+.036,7.14))}})));
   // Burgundy heritage information plaque beside the approach, with an arched crown.
   box('#884735',4.35,.65,12,1.9,1.3,.75);box('#633b39',4.35,1.65,12,2.0,1.1,.28);
   for(let n=0;n<24;n++){const a=n*Math.PI/24,b=(n+1)*Math.PI/24;triangle('body','#633b39',point(4.35,2.2,12.15),point(4.35+Math.cos(a),2.2+.55*Math.sin(a),12.15),point(4.35+Math.cos(b),2.2+.55*Math.sin(b),12.15))}
   for(let n=0;n<5;n++)box('#d8c9b8',4.35,2.01-n*.12,12.16,1.4-(n%2)*.25,.028,.018);
   stats.clockFaces=4;stats.clockGatewayColumns=4;stats.clockBrickApproach=true;stats.clockHeritagePlaque=true;
  }else if(site.key==='sea'){
   stats.purunSeaComplexes++;addSeaComplex({site,point,triangle,quad,solid,stats});
  }else{
   stats.purunBowlsArenas++;box('#2f865d',0,.1,0,44,.2,44);for(const z of [-23,23])box('#d5d9c6',0,.08,z,47,.16,1.2);for(const x of [-23,23])box('#d5d9c6',x,.08,0,1.2,.16,47);
   for(let n=0;n<8;n++){const x=-19.25+n*5.5;stats.purunRinks++;for(const z of [-21.7,21.7]){box('#f0e5bc',x,.18,z,.18,.2,.3);solid('sphere','body','#222e30',x+.55,.26,z*.55,.22,.22,.22)}solid('sphere','body','#f5f3dc',x,.21,10,.09,.09,.09)}
   box('#e8dcc9',0,1.65,-28,34,3.3,8);box('#42868a',0,3.5,-28,36,.35,10,'roof');for(const x of [-12,-4,4,12])box('#54899d',x,2,-23.95,4,1.5,.1,'glass');
   for(let n=0;n<3;n++)box('#97a6a0',0,.35+n*.3,26+n,32,.6,1.5);box('#4d9798',0,4,28,36,.3,7,'roof');for(const x of [-16,16]){box('#687f80',x,2,28,.12,4,.12);for(const z of [-24,24])lamp(x,z,9)}
  }
 }
 for(const [type,batch]of batches){const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(batch.points,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(batch.colours,3));geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,material(type));mesh.name='purun-'+type;mesh.frustumCulled=false;root.add(mesh)}for(const g of Object.values(forms))g.dispose();
 return {root,stats,setMood(id){for(const [type,m]of materials){m.emissive.set(id==='night'?(type==='sea-glass'?0x12583f:type==='glass'?0x138eaf:type==='lamps'?0xffe2a2:type==='faces'?0xffebbc:0):0);m.emissiveIntensity=type==='sea-glass'?.35:type==='glass'?.7:1}},dispose(){for(const mesh of root.children)mesh.geometry.dispose();for(const m of materials.values())m.dispose();root.clear()}};
}
