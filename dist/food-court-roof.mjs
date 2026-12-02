// Three pointed leaf roofs arranged at the northwest corner and on the north / west wings,
// aligned to the supplied site diagrams and aerial reference. The central courtyard stays open.
export const FOOD_LEAVES=[{x:-27,z:-27,angle:-Math.PI/4,half:22},{x:-33,z:10,angle:-Math.PI/2,half:19},{x:10,z:-33,angle:0,half:19}];
export function addFoodCourtRoof({size,wing,point,quad,box,stats}){
 const outer=size/2+.6,inner=size/2-wing-.6,ridge=(size-wing)/2;
 for(const z of [-1,1])box('#e7dfc8',0,3,z*(size-wing)/2,size,6,wing);
 for(const x of [-1,1])box('#e7dfc8',x*(size-wing)/2,3,0,wing,6,size-2*wing);
 const corners=h=>[[-h,-h],[h,-h],[h,h],[-h,h]],O=corners(outer),M=corners(ridge),I=corners(inner),p=(v,y)=>point(v[0],y,v[1]);
 for(let side=0;side<4;side++){
  const next=(side+1)%4,colour=side%2?'#377875':'#408582';
  quad('roof',colour,p(O[side],6),p(O[next],6),p(M[next],7.15),p(M[side],7.15));
  quad('roof','#367775',p(M[side],7.15),p(M[next],7.15),p(I[next],6),p(I[side],6));
  for(const ring of [O,I])quad('metal','#b2cbc6',p(ring[side],5.88),p(ring[next],5.88),p(ring[next],6.04),p(ring[side],6.04));
  const blend=(r,t)=>[r[side][0]+(r[next][0]-r[side][0])*t,r[side][1]+(r[next][1]-r[side][1])*t];
  for(let n=1;n<48;n++){const t=n/48,T=t+.0015;quad('metal','#6d9d96',p(blend(O,t),6.025),p(blend(O,T),6.025),p(blend(M,T),7.175),p(blend(M,t),7.175));quad('metal','#66968f',p(blend(M,t),7.175),p(blend(M,T),7.175),p(blend(I,T),6.025),p(blend(I,t),6.025))}
 }
 for(const leaf of FOOD_LEAVES){
  const at=(t,s,offset=0)=>{const w=8*(1-t*t),x=s*w,z=t*leaf.half,y=7.6+4.6*Math.pow(Math.max(0,1-s*s),.8)*Math.pow(Math.max(0,1-t*t),.65)+.45*t;return point(leaf.x+x*Math.cos(leaf.angle)-z*Math.sin(leaf.angle),y+offset,leaf.z+x*Math.sin(leaf.angle)+z*Math.cos(leaf.angle))};
  for(let j=0;j<40;j++)for(let k=0;k<16;k++){
   const t=-1+j/20,T=t+.05,s=-1+k/8,S=s+.125;
   quad('roof',k<8?'#386c63':'#427c70',at(t,s),at(t,S),at(T,S),at(T,s));
   quad('body','#b3bfaf',at(t,s,-.16),at(T,s,-.16),at(T,S,-.16),at(t,S,-.16));
  }
  // Pale metal rims trace the pointed ends and curved leaf perimeter.
  for(let j=0;j<40;j++){const t=-1+j/20,T=t+.05;for(const side of [-1,1])quad('metal','#b1c3b7',at(t,side,.025),at(T,side,.025),at(T,side*.975,.025),at(t,side*.975,.025))}
  // The inset glass lens ends well before the outer leaf tips.
  const glassWidth=t=>.37*Math.sqrt(Math.max(0,1-(t/.72)**2));
  for(let j=0;j<32;j++)for(let k=0;k<8;k++){
   const t=-.72+j*1.44/32,T=t+1.44/32,a=-1+k/4,b=a+.25;
   quad('glass','#285769',at(t,a*glassWidth(t),.045),at(t,b*glassWidth(t),.045),at(T,b*glassWidth(T),.045),at(T,a*glassWidth(T),.045));
  }
  for(let j=0;j<32;j++){const t=-.72+j*1.44/32,T=t+1.44/32;for(const s of [-1,0,1]){const a=s*glassWidth(t),b=s*glassWidth(T);quad('metal','#779b9a',at(t,a-.004,.07),at(t,a+.004,.07),at(T,b+.004,.07),at(T,b-.004,.07))}}
  for(const t of [-.6,-.45,-.3,-.15,0,.15,.3,.45,.6])for(let k=0;k<12;k++){const a=(-1+k/6)*glassWidth(t),b=a+glassWidth(t)/6;quad('metal','#779b9a',at(t-.002,a,.07),at(t-.002,b,.07),at(t+.002,b,.07),at(t+.002,a,.07))}
  stats.purunLeafRoofs++;
 }
}
