import * as THREE from './vendor/three.module.js';
import {HARRISONS_SIGNS} from './harrisons-sign-data.mjs?v=harrisons-20261209';
export {HARRISONS_IDS,HARRISONS_VIEW} from './harrisons-layout.mjs?v=harrisons-20261209';
// Photo-derived architectural illustration. Metre coordinates follow the existing OSM outline.
export function buildHarrisonsModel({ring,ground=0}){
 const root=new THREE.Group();root.name='harrisons-sabah';const stats={harrisonsBuildings:1,harrisonsFloors:2,harrisonsRoofSections:3,harrisonsColumns:4,harrisonsSignboards:5},positions=[],colours=[];
 const a=ring[0],b=ring[1],length=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/length,(b[1]-a[1])/length],v=[-u[1],u[0]],at=(x,y,z)=>[a[0]+u[0]*x+v[0]*z,ground+y,a[1]+u[1]*x+v[1]*z];
 const q=ring.map(p=>[(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],(p[0]-a[0])*v[0]+(p[1]-a[1])*v[1]]),width=Math.max(...q.map(p=>p[0])),depth=Math.max(...q.map(p=>p[1])),left=q[1][0],right=q[6][0],front=Math.min(...q.map(p=>p[1])),mid=(left+right)/2;
 function tri(c,...p){const colour=new THREE.Color(c);for(const point of p){positions.push(...at(...point));colours.push(colour.r,colour.g,colour.b)}}
 function quad(c,A,B,C,D){tri(c,A,B,C);tri(c,A,C,D)}
 function box(c,x,y,z,w,h,d){const p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>[x+a*w/2,y+b*h/2,z+c*d/2]);for(const f of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]])quad(c,...f.map(i=>p[i]))}
 const plaster='#aebbb8',trim='#dce3de',glass='#315963';
 box(plaster,width/2,3.2,depth/2,width,6.4,depth);box(plaster,mid,3.2,front/2,right-left,6.4,-front);
 // White window frames with slender vertical mullions, no shop awnings.
 function window(x,y,z,w=2,h=1.8){box(trim,x,y,z,w+.15,h+.15,.11);box(glass,x,y,z-.075,w,h,.06);for(const dx of [-w/6,w/6])box(trim,x+dx,y,z-.12,.055,h,.045);box(trim,x,y+h*.25,z-.12,w,.045,.045)}
 for(const [start,end,z]of [[0,left,0],[right,width,0],[left,right,front]])for(let floor=0;floor<2;floor++){
  const bays=Math.max(1,Math.floor((end-start)/4.5));for(let n=0;n<bays;n++){const x=start+(end-start)*(n+.5)/bays;if(z===front&&x>mid)continue;window(x,1.35+floor*3.2,z-.11,Math.min(2.4,(end-start)/bays-1),floor?1.95:1.3)}
 }
 for(const x of [width*.17,width*.38,width*.62,width*.83]){box(trim,x,4.55,depth+.05,2.1,1.9,.1);box(glass,x,4.55,depth+.12,1.95,1.75,.05)}
 // Ground-floor entrance is recessed behind the open portico.
 box('#586b6c',mid+.8,1.35,front-.08,2.1,2.65,.08);box(trim,mid+.8,1.35,front-.15,.06,2.65,.06);
 function aircon(x,y,z){box('#d7dcd4',x,y,z,.85,.55,.38);for(let i=0;i<4;i++)box('#728a89',x,y-.15+i*.1,z-.21,.65,.035,.025)}aircon(right+1,3.45,-.22);aircon(right+2.1,3.45,-.22);
 // Flat projecting entrance balcony on four square columns, open underneath.
 const pw=5.5,pd=6.7,pz=front-pd/2,slab=3.45;
 box('#b6c3be',mid,slab,pz,pw+.35,.28,pd+.3);box('#cdd4cd',mid,.12,pz,pw+.6,.24,pd+.8);
 for(const x of [mid-pw/2+.2,mid+pw/2-.2])for(const z of [front-.35,front-pd+.35])box('#d5ded8',x,slab/2,z,.38,slab,.38);
 for(const x of [mid-pw/2,mid+pw/2]){box(trim,x,4.5,pz,.06,.08,pd);box(trim,x,3.65,pz,.06,.06,pd);for(let z=front-pd;z<=front;z+=.23)box(trim,x,4.03,z,.045,.9,.045)}
 box(trim,mid,4.5,front-pd,pw,.08,.07);for(let x=mid-pw/2;x<=mid+pw/2;x+=.23)box(trim,x,4.03,front-pd,.045,.9,.045);
 function sign(text,x,y,z,w,h,background,ink){box(background,x,y,z,w,h,.12);const glyph=HARRISONS_SIGNS[text],scale=Math.min((w-.18)/glyph.width,(h-.1)/glyph.height),start=x+glyph.width*scale/2;for(const [px,py,pw]of glyph.runs)quad(ink,[start-px*scale,y-glyph.height*scale/2+py*scale,z-.075],[start-(px+pw)*scale,y-glyph.height*scale/2+py*scale,z-.075],[start-(px+pw)*scale,y-glyph.height*scale/2+(py+1)*scale,z-.075],[start-px*scale,y-glyph.height*scale/2+(py+1)*scale,z-.075])}
 sign('HARRISONS',mid,3.85,front-pd-.1,pw, .65,'#e6e6ce','#173d58');sign('SABAH SDN. BHD.',mid,3.4,front-pd-.1,pw,.34,'#e6e6ce','#173d58');
 const sx=right-2.1,sz=front-.15;sign('Tiger',sx,5.62,sz,3.45,1.05,'#244c6c','#dccb88');sign('Heineken',sx,4.52,sz,3.45,1.05,'#267056','#efead7');sign('ANCHOR',sx,3.42,sz,3.45,1.05,'#ac4e49','#f5e9d7');sign('HARRISONS',sx,2.32,sz,3.45,1.05,'#345c9d','#d6dcd5');
 // Hipped terracotta roofs with separately coloured tile rows.
 function roof(cx,cz,w,d,eave,rise){const ridge=Math.max(0,(w-d)/2),A=[cx-w/2,eave,cz-d/2],B=[cx+w/2,eave,cz-d/2],C=[cx+ridge,eave+rise,cz],D=[cx-ridge,eave+rise,cz],E=[cx-w/2,eave,cz+d/2],F=[cx+w/2,eave,cz+d/2];
  function tiles(a,b,c,d){const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rows=12,cols=Math.ceil(w/.55),palette=['#9e5845','#a75e49','#a15a46','#ac624c'];for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const s0=row/rows,s1=(row+.94)/rows,t0=col/cols,t1=(col+.96)/cols;quad(palette[(row+col*3)%4],mix(mix(a,d,s0),mix(b,c,s0),t0),mix(mix(a,d,s0),mix(b,c,s0),t1),mix(mix(a,d,s1),mix(b,c,s1),t1),mix(mix(a,d,s1),mix(b,c,s1),t0))}}
  quad('#9d513f',...[A,B,C,D].map(p=>[p[0],p[1]-.02,p[2]]));quad('#9d513f',...[F,E,D,C].map(p=>[p[0],p[1]-.02,p[2]]));tiles(A,B,C,D);tiles(F,E,D,C);tri('#a45b49',A,D,E);tri('#b46a50',B,F,C);box('#e1d9c3',cx,eave-.12,cz-d/2,w,.18,.16);box('#e1d9c3',cx,eave-.12,cz+d/2,w,.18,.16);
 }
 roof(width/2,depth/2,width+1.3,depth+1.1,6.7,1.65);roof(mid,front/2,right-left+1.1,-front+1,6.95,1.7);
 // Small central gable above the projecting wing, seen over the front roof.
 const gz=front+2.1;tri(trim,[mid-2,8.1,gz],[mid+2,8.1,gz],[mid,9.65,gz]);quad('#a35643',[mid-2.25,8.05,gz-.3],[mid,9.8,gz-.3],[mid,9.8,gz+2.3],[mid-2.25,8.05,gz+2.3]);quad('#a35643',[mid,9.8,gz-.3],[mid+2.25,8.05,gz-.3],[mid+2.25,8.05,gz+2.3],[mid,9.8,gz+2.3]);
 for(const x of [mid-pw/2+.6,mid+pw/2-.6]){box('#bfc9c4',x,5.25,front-pd+.5,.055,2.7,.055);quad('#a63c43',[x,6.35,front-pd+.5],[x+.9,6.22,front-pd+.5],[x+.9,5.65,front-pd+.5],[x,5.75,front-pd+.5]);for(let row=0;row<4;row++)box('#e4d9bf',x+.45,6.16-row*.13,front-pd+.49,.9,.055,.02);box('#254976',x+.22,6.15,front-pd+.46,.44,.34,.02)}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));geometry.computeVertexNormals();const material=new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:15}),mesh=new THREE.Mesh(geometry,material);mesh.name='harrisons-photo-facade';mesh.frustumCulled=false;root.add(mesh);root.userData={floors:2,bodyHeight:6.4,roofHeight:9.8,porticoClearance:3.31};
 return {root,stats,dispose(){geometry.dispose();material.dispose();root.clear()}};
}
