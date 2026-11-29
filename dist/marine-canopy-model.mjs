// Photo-based tension canopy, with open sides and a curved radial ceiling.
export function canopyHeight(radius,angle=0){const edge=5.1+.18*Math.cos(angle*12);return edge+(17.4-edge)*Math.pow(Math.max(0,1-radius/23),1.7)}
export function addMarineCanopy({p,at,box,round,form,quad,triangle,stats}){
 const R=23,N=96,steps=20,rad=(a,r,y)=>at(p,Math.cos(a)*r,y,Math.sin(a)*r),roof=(a,r,offset=0)=>rad(a,r*(1-.035*(1-Math.cos(a*12))/2),canopyHeight(r,a)+offset);
 stats.seaTensionCanopies=1;stats.seaCanopyMasts=1;stats.seaCanopyRibs=48;stats.seaCanopyStages=1;stats.seaCanopyFans=3;
 // Paved circular floor with alternating stone panels, kept fully open.
 for(let i=0;i<N;i++){const a=i*Math.PI*2/N,b=(i+1)*Math.PI*2/N;triangle('body',i%8<4?'#bcb295':'#c9bea1',at(p,0,.23,0),rad(a,R,.23),rad(b,R,.23));
  for(let j=0;j<steps;j++){const r=R*j/steps,s=R*(j+1)/steps;if(j){quad('roof','#e6d7ad',roof(a,r),roof(b,r),roof(b,s),roof(a,s));quad('roof','#d8c69b',roof(a,r,-.12),roof(a,s,-.12),roof(b,s,-.12),roof(b,r,-.12))}else{triangle('roof','#e6d7ad',at(p,0,17.4,0),roof(a,s),roof(b,s));triangle('roof','#d8c69b',at(p,0,17.28,0),roof(b,s,-.12),roof(a,s,-.12))}}
  quad('body','#ded0a4',roof(a,R),roof(b,R),roof(b,R,-.22),roof(a,R,-.22));
 }
 for(let rib=0;rib<48;rib++){const a=rib*Math.PI/24;for(let j=1;j<steps;j++){const r=R*j/steps,s=R*(j+1)/steps;quad('metal','#a59776',roof(a-.032/r,r,-.14),roof(a+.032/r,r,-.14),roof(a+.032/s,s,-.14),roof(a-.032/s,s,-.14))}}
 round(p,'#eee6cd',0,8.9,0,.28,17.8,'metal');round(p,'#d1c7a7',0,.35,0,.65,.7);form(p,'sphere','body','#e6dfc7',0,17.7,0,.55,.4,.55);
 // Twelve slender perimeter supports and low warm lights under the roof edge.
 for(let n=0;n<12;n++){const a=n*Math.PI/6,x=Math.cos(a)*(R-.45),z=Math.sin(a)*(R-.45),h=canopyHeight(R,a);round(p,'#ede9d7',x,h/2,z,.13,h,'metal');round(p,'#8c8166',x,.25,z,.36,.5);box(p,'#ffe4a9',x,h-.5,z,.5,.15,.45,'lamps')}
 // Four projectors on the central mast and three circular wall fans.
 for(let n=0;n<4;n++){const a=n*Math.PI/2,x=Math.cos(a)*.65,z=Math.sin(a)*.65;box(p,'#a7a895',x,9,z,.65,.16,.6);box(p,'#fff0cb',x,8.9,z,.52,.08,.45,'lamps')}
 for(let n=0;n<3;n++){const a=n*Math.PI*2/3,nx=Math.cos(a),nz=Math.sin(a),tx=-nz,tz=nx,cx=nx*.85,cz=nz*.85,cy=6.5,fp=(x,y)=>at(p,cx+tx*x,cy+y,cz+tz*x);
  quad('metal','#59634f',at(p,0,6.4,0),at(p,cx,6.4,cz),at(p,cx,6.55,cz),at(p,0,6.55,0));
  for(let j=0;j<32;j++){const u=j*Math.PI/16,v=(j+1)*Math.PI/16;quad('metal','#515c54',fp(Math.cos(u)*.47,Math.sin(u)*.47),fp(Math.cos(v)*.47,Math.sin(v)*.47),fp(Math.cos(v)*.52,Math.sin(v)*.52),fp(Math.cos(u)*.52,Math.sin(u)*.52))}
  for(let blade=0;blade<3;blade++){const b=blade*Math.PI*2/3;triangle('metal','#69725f',fp(0,0),fp(Math.cos(b)*.42,Math.sin(b)*.42),fp(Math.cos(b+.65)*.36,Math.sin(b+.65)*.36))}
 }
 // Low performance stage and a brown backdrop at the building-facing edge.
 box(p,'#9e8860',0,.5,-16,12,.7,5);box(p,'#b79b66',0,.9,-16,12.4,.1,5.3);box(p,'#75583e',0,2.1,-18.25,11.4,2.4,.25);for(const x of [-5.9,5.9])box(p,'#b69662',x,2.1,-18.3,.38,2.6,.45);
 for(let n=0;n<3;n++)box(p,'#a18e69',6.6+n*.45,.25+n*.18,-15,.5,.25+n*.36,2.5);
}
