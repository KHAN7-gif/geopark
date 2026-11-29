import * as THREE from './vendor/three.module.js';
import {SEA_PAVILIONS,SEA_SPINE,SEA_WATERFRONT,seaPoint} from './sea-complex-layout.mjs?v=stadiumcolour-20261129';
export function addSeaComplex({site,point,triangle,quad,solid,stats}){
 const xy=geo=>{const e=(geo[0]-site.centre[0])*site.sx,n=(geo[1]-site.centre[1])*111320;return [e*site.u[0]+n*site.u[1],e*site.v[0]+n*site.v[1]]};
 const atGeo=(p,y)=>{const q=xy(p);return point(q[0],y,q[1])},at=(part,x,y,z)=>atGeo(seaPoint(part,x,z),y);
 function form(part,shape,type,c,x,y,z,w,h,d){const p=xy(seaPoint(part,x,z)),u=part.u||[1,0],angle=Math.atan2(u[0]*site.v[0]+u[1]*site.v[1],u[0]*site.u[0]+u[1]*site.u[1]);solid(shape,type,c,p[0],y,p[1],w,h,d,angle)}
 const box=(p,c,x,y,z,w,h,d,type='body')=>form(p,'box',type,c,x,y,z,w,h,d);
 const round=(p,c,x,y,z,r,h,type='body')=>form(p,'cylinder',type,c,x,y,z,r,h,r);
 function disk(p,r,y,c,type='body'){for(let n=0;n<64;n++){const a=n*Math.PI/32,b=(n+1)*Math.PI/32;triangle(type,c,at(p,0,y,0),at(p,Math.cos(a)*r,y,Math.sin(a)*r),at(p,Math.cos(b)*r,y,Math.sin(b)*r))}}
 function band(p,r,w,y,c,type='body'){for(let n=0;n<64;n++){const a=n*Math.PI/32,b=(n+1)*Math.PI/32;quad(type,c,at(p,Math.cos(a)*r,y,Math.sin(a)*r),at(p,Math.cos(b)*r,y,Math.sin(b)*r),at(p,Math.cos(b)*(r+w),y,Math.sin(b)*(r+w)),at(p,Math.cos(a)*(r+w),y,Math.sin(a)*(r+w)))}}
 function post(part,x,z,height=4){round(part,'#6c9395',x,height/2,z,.065,height,'metal');box(part,'#ffe9b4',x,height,z,.5,.16,.5,'lamps')}
 function walkway(a,b,width=4.2,y=.16){const p=xy(a),q=xy(b),dx=q[0]-p[0],dz=q[1]-p[1],length=Math.hypot(dx,dz),nx=-dz/length*width/2,nz=dx/length*width/2;quad('body','#c8c1af',point(p[0]+nx,y,p[1]+nz),point(q[0]+nx,y,q[1]+nz),point(q[0]-nx,y,q[1]-nz),point(p[0]-nx,y,p[1]-nz));return {p,q,length,nx,nz}}
 stats.seaPavilions=0;stats.seaCircularPlazas=0;stats.seaRoofVaults=0;stats.seaGlassPanels=0;
 for(const p of SEA_PAVILIONS){stats.seaPavilions++;stats.seaCircularPlazas++;disk(p,p.inner-.15,.51,'#c9bfa7');band(p,p.inner-2,.3,.53,'#e7debf');band(p,4,.2,.53,'#9b9d8a');
  const n=Math.ceil(p.sweep/5),roof=(angle,t)=>{const a=angle*Math.PI/180,r=p.inner+(p.outer-p.inner)*t;return at(p,Math.cos(a)*r,6.4+2.3*Math.sin(t*Math.PI),Math.sin(a)*r)};
  for(let i=0;i<n;i++){const a=p.start+p.sweep*i/n,b=p.start+p.sweep*(i+1)/n;
   for(let j=0;j<8;j++)quad('roof',j===0||j===7?'#6ca5b6':'#e6eeee',roof(a,j/8),roof(b,j/8),roof(b,(j+1)/8),roof(a,(j+1)/8));
   for(const r of [p.inner,p.outer]){const ta=a*Math.PI/180,tb=b*Math.PI/180;quad('body','#e9e9dc',at(p,Math.cos(ta)*r,.25,Math.sin(ta)*r),at(p,Math.cos(tb)*r,.25,Math.sin(tb)*r),at(p,Math.cos(tb)*r,p.enclosed?3.1:.55,Math.sin(tb)*r),at(p,Math.cos(ta)*r,p.enclosed?3.1:.55,Math.sin(ta)*r));if(p.enclosed){quad('glass','#2f8291',at(p,Math.cos(ta)*(r+.025),3,Math.sin(ta)*(r+.025)),at(p,Math.cos(tb)*(r+.025),3,Math.sin(tb)*(r+.025)),at(p,Math.cos(tb)*(r+.025),6.35,Math.sin(tb)*(r+.025)),at(p,Math.cos(ta)*(r+.025),6.35,Math.sin(ta)*(r+.025)));stats.seaGlassPanels++}}
   if(i%3===0){const angle=a*Math.PI/180;for(const r of [p.inner+.35,p.outer-.35]){const x=Math.cos(angle)*r,z=Math.sin(angle)*r;round(p,'#f2eee2',x,3.3,z,.15,6.6,'metal')}}
  }
  for(let i=0;i<6;i++){const a=(p.start+p.sweep*(i+.5)/6)*Math.PI/180,r=p.inner-3.2,x=Math.cos(a)*r,z=Math.sin(a)*r;box(p,'#b7a58a',x,.7,z,2.2,.14,.65);for(const side of [-1,1])box(p,'#6c8681',x+side*.7,.35,z,.13,.7,.5);post(p,Math.cos(a)*(p.outer+2),Math.sin(a)*(p.outer+2),3.4)}
 }
 const s=SEA_SPINE;box(s,'#e4e9df',0,.6,0,24,1.2,60);for(const side of [-1,1]){
  for(let n=0;n<20;n++){const z=-30+n*3;quad('glass','#2c8992',at(s,side*12.04,1.2,z),at(s,side*12.04,1.2,z+3),at(s,side*12.04,11.3,z+3),at(s,side*12.04,11.3,z));box(s,'#dce5e1',side*12.1,6.3,z,.15,10.5,.13,'metal');stats.seaGlassPanels++}
  for(const y of [1.2,4.5,8,11.3])box(s,'#edf0e5',side*12.2,y,0,.25,.22,60,'metal');
 }
 // Curved front glass and wide white cornice match the visible street facade.
 for(let n=0;n<32;n++){const a=-Math.PI/2+n*Math.PI/32,b=a+Math.PI/32,p=(angle,y)=>at(s,Math.sin(angle)*12.1,y,-30-Math.cos(angle)*4.2);quad('glass','#318f95',p(a,1.2),p(b,1.2),p(b,11.3),p(a,11.3));for(const y of [1.3,11.3])quad('body','#eff0e8',p(a,y),p(b,y),p(b,y+.45),p(a,y+.45));triangle('body','#eef0e8',at(s,0,11.7,-30),p(a,11.7),p(b,11.7));if(n%3===0){const x=Math.sin(a)*12.2,z=-30-Math.cos(a)*4.3;box(s,'#e4e9e4',x,6.3,z,.18,10.5,.18,'metal')}stats.seaGlassPanels++}
 for(const y of [4.6,8.1])for(let n=0;n<32;n++){const a=-Math.PI/2+n*Math.PI/32,b=a+Math.PI/32;quad('metal','#8bb1b2',at(s,Math.sin(a)*12.15,y,-30-Math.cos(a)*4.25),at(s,Math.sin(b)*12.15,y,-30-Math.cos(b)*4.25),at(s,Math.sin(b)*12.15,y+.1,-30-Math.cos(b)*4.25),at(s,Math.sin(a)*12.15,y+.1,-30-Math.cos(a)*4.25))}
 // Three barrel roofs: highest at the centre, blue edge and white upper skin.
 for(const x of [-8,0,8]){stats.seaRoofVaults++;const rise=x===0?4.8:3.3,p=(t,z)=>at(s,x+t*4.2,11.55+rise*Math.sqrt(Math.max(0,1-t*t)),z);for(let i=0;i<24;i++){const a=-1+i/12,b=a+1/12;quad('roof',i===0||i===23?'#5296b1':'#eaf0ed',p(a,-32),p(b,-32),p(b,30),p(a,30));quad('roof','#70acc2',p(a,-32),p(b,-32),at(s,x+b*4.2,11.2,-32),at(s,x+a*4.2,11.2,-32))}}
 for(const z of [-15,0,15])for(let n=0;n<8;n++){const x=-1.4+n*.35,x2=x+.35,p=(u,v)=>at(s,u,11.59+4.8*Math.sqrt(1-(u/4.2)**2),v);quad('glass','#38777b',p(x,z-3),p(x2,z-3),p(x2,z+3),p(x,z+3))}stats.seaSkylights=3;
 box(s,'#cee0d7',0,.1,-40,34,.2,12);box(s,'#eff0e6',0,3.8,-35.7,7,.2,3.5);for(const x of [-2.5,2.5])round(s,'#e6ece5',x,1.9,-36.6,.12,3.8,'metal');box(s,'#1c616c',0,2.4,-34.26,4,3.8,.12,'glass');
 for(const x of [-6,6]){post(s,x,-39,7.5);const flag=(y,h,c)=>quad('body',c,at(s,x+.1,y,-39.08),at(s,x+2.4,y,-39.08),at(s,x+2.4,y+h,-39.08),at(s,x+.1,y+h,-39.08));if(x<0){for(let j=0;j<14;j++)flag(7.2-j*.085,.085,j%2?'#f8ead3':'#c1474a');quad('body','#294f8d',at(s,x+.1,7.285,-39.1),at(s,x+1.2,7.285,-39.1),at(s,x+1.2,6.69,-39.1),at(s,x+.1,6.69,-39.1))}else for(let j=0;j<3;j++)flag(6.1+j*.4,.4,['#315d96','#f6e8d2','#c95050'][j])}
 const promenade=[[115.25368,5.27312],[115.2543766,5.2735568],[115.2549074,5.2739598],[115.25564,5.27444]];
 stats.seaPromenadeSegments=promenade.length-1;for(let i=1;i<promenade.length;i++){const path=walkway(promenade[i-1],promenade[i]);for(let t=10;t<path.length;t+=20){const q=t/path.length,p=[path.p[0]+(path.q[0]-path.p[0])*q-path.nx,path.p[1]+(path.q[1]-path.p[1])*q-path.nz];solid('cylinder','metal','#567d82',p[0],1.15,p[1],.07,2.3,.07);solid('cylinder','lamps','#ffe1aa',p[0],2.3,p[1],.2,.12,.2)}}
 // Stored kayaks beside the sports pavilion; decorative assets, not new transport.
 const sport=SEA_PAVILIONS.find(p=>p.key==='sports');for(let n=0;n<4;n++)form(sport,'sphere','body',['#d9904d','#5297ab','#b8b26d','#cf755e'][n],-10+n*5,.6,-4,.65,.32,3.1);stats.seaStoredKayaks=4;
 // Ramsey Point uses its mapped observation-tower position.
 const ramsey={centre:SEA_WATERFRONT.features.find(f=>f.geometry.type==='Point').geometry.coordinates};round(ramsey,'#b3c9ca',0,6.1,0,4.4,.3,'metal');band(ramsey,4.3,.12,7.2,'#bdccca','metal');for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*4.2,z=Math.sin(a)*4.2;round(ramsey,'#ccd9d2',x,4,z,.08,8,'metal');{const b=(i+1)*Math.PI/6;quad('metal','#b5c5c3',at(ramsey,x,7.2,z),at(ramsey,Math.cos(b)*4.2,7.2,Math.sin(b)*4.2),at(ramsey,Math.cos(b)*4.2,7.27,Math.sin(b)*4.2),at(ramsey,x,7.27,z))}}stats.seaRamseyTowers=1;
 // Observation jetty decks are traced from their OSM polygons, including the
 // round offshore pavilion. The coastline and boat-routing graph stay intact.
 const pierFeatures=SEA_WATERFRONT.features.filter(f=>f.geometry.type==='Polygon');
 for(const f of pierFeatures){const ring=f.geometry.coordinates[0].slice(0,-1),shape=ring.map(p=>{const q=xy(p);return new THREE.Vector2(q[0],q[1])});for(const face of THREE.ShapeUtils.triangulateShape(shape,[]))triangle('body','#d4ccb5',...face.map(i=>atGeo(ring[i],1.38)));for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];quad('body','#bbc4ba',atGeo(a,.65),atGeo(b,.65),atGeo(b,1.38),atGeo(a,1.38));const p=xy(a),q=xy(b),d=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let n=0;n<Math.ceil(d/3);n++){const t=n/Math.ceil(d/3),x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;solid('cylinder','metal','#c6d5ce',x,1.95,z,.045,1.15,.045)}}}
 const roofFeature=pierFeatures.find(f=>f.properties.osm==='way/545841410'),roof=pierCentre(roofFeature),end={centre:roof},radius=Math.max(...roofFeature.geometry.coordinates[0].map(p=>Math.hypot((p[0]-roof[0])*site.sx,(p[1]-roof[1])*111320)))+.2;disk(end,radius+.25,6.45,'#f0edda');band(end,radius,.35,6.5,'#75a6ad','metal');for(let n=0;n<16;n++){const a=n*Math.PI/8,b=(n+1)*Math.PI/8,r=radius;quad('glass','#69a3aa',at(end,Math.cos(a)*r,1.5,Math.sin(a)*r),at(end,Math.cos(b)*r,1.5,Math.sin(b)*r),at(end,Math.cos(b)*r,6.3,Math.sin(b)*r),at(end,Math.cos(a)*r,6.3,Math.sin(a)*r));round(end,'#e9ece1',Math.cos(a)*(radius+.08),3.9,Math.sin(a)*(radius+.08),.11,5.2,'metal')}stats.seaObservationJetties=1;
}
function pierCentre(feature){const ring=feature.geometry.coordinates[0].slice(0,-1);return ring.reduce((a,p)=>[a[0]+p[0]/ring.length,a[1]+p[1]/ring.length],[0,0])}
