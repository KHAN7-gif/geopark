// Photo-based grandstand details. Shared batches keep the eleven vaulted bays
// and their yellow lattice inexpensive to draw on phones.
export const STADIUM_PAINT={red:'#e33136',yellow:'#ffcf24',blue:'#1575d3',white:'#f7f7ef',roof:'#e0dfcf'};
export function addStadiumGrandstand({edge,box,rod,quad,point}){
 const c=STADIUM_PAINT,colours=[c.red,c.yellow,c.blue,c.yellow,c.red,c.yellow,c.blue,c.red];
 // Two seven-row seating tiers separated by a full-width circulation deck.
 for(let row=0;row<14;row++){
  const upper=row>=7,x=edge-12.5-row*.9-(upper?2.8:0),y=.4+row*.46+(upper?1:0);
  box('#d8d8ca',x,y/2,0,.94,y,104);
  for(let section=0;section<8;section++){
   const z=-45.5+section*13,col=colours[section];
   box(col,x+.47,y-.10,z,.05,.44,11.7);
   box(col,x,y+.10,z,.72,.17,11.7);
   box(col,x-.32,y+.32,z,.10,.42,11.7);
  }
  // White stair aisles divide the coloured seating blocks.
  for(let z=-52;z<=52;z+=13)box(c.white,x,y+.035,z,.9,.07,1.1);
 }
 // The white middle deck and its guardrail visibly separate upper and lower tiers.
 box(c.white,edge-19.7,1.825,0,2.8,3.65,104);
 box('#e3e3d5',edge-19.7,3.68,0,2.8,.06,104);
 for(let section=0;section<8;section++){
  const z=-45.5+section*13;
  for(const y of [4.15,4.7])rod(c.white,edge-18.3,y,z-5.85,edge-18.3,y,z+5.85,.09);
  for(const dz of [-5.85,-2.9,0,2.9,5.85])rod(c.white,edge-18.3,3.65,z+dz,edge-18.3,4.7,z+dz,.08);
 }
 // Low safety rails remain; tall roof supports are confined to the rear gallery.
 for(const y of [.65,1.35])rod(c.white,edge-11.7,y,-52,edge-11.7,y,52,.10);
 for(let z=-52;z<=52;z+=3.25)rod(c.white,edge-11.7,0,z,edge-11.7,1.35,z,.10);
 for(let z=-52;z<=52;z+=13){
  rod(c.white,edge-12,1.1,z,edge-18,4.3,z,.09);
  rod(c.white,edge-21.2,5.5,z,edge-27.3,8.5,z,.09);
  // Six shallow white steps connect both tiers across the middle walkway.
  for(let n=0;n<6;n++)box(c.white,edge-18.8-n*.4,3.72+n*.16,z,.42,.13,1.1);
  for(let row=0;row<14;row+=3){const upper=row>=7,x=edge-12.5-row*.9-(upper?2.8:0),y=.4+row*.46+(upper?1:0);rod(c.white,x,y,z,x,y+1.1,z,.08)}
 }
 // The rear concourse also carries the red/yellow/blue paint scheme.
 for(let section=0;section<8;section++){
  const z=-45.5+section*13;
  box(colours[section],edge-37.55,2.3,z,.10,4.6,12.8);
  box('#294f61',edge-37.63,3,z,.08,1.1,8.5);
  box(c.white,edge-37.72,.4,z,.12,.65,12.8);
 }
 // Shaded rear gallery gives the open stand depth beneath its canopy.
 box('#354451',edge-34,8.6,0,.18,3.5,103);
 for(let z=-50;z<=50;z+=10)rod(c.white,edge-33.7,6.8,z,edge-33.7,10.4,z,.16);
 // Central officials' box behind the seating, with blue glazing and yellow trim.
 box(c.white,edge-32,8.7,0,5,3,11);
 box(c.yellow,edge-32,10.3,0,5.5,.3,11.5);
 box('#30576b',edge-29.45,9,0,.1,1.7,9.4);
 for(const z of [-4.7,-2.35,0,2.35,4.7])rod(c.white,edge-29.35,8.1,z,edge-29.35,9.9,z,.10);
 // Eleven scalloped barrel roofs: red rims, pale metal skin, yellow structure.
 for(let vault=0;vault<11;vault++){
  const z=-52.5+vault*9.55,front=edge-11,back=edge-39;
  // Twin flood lamps sit on the crown of each curved bay.
  for(const dz of [3.2,6.35]){const y=13+Math.sin(dz*Math.PI/9.55)*3.2;rod('#636e71',front,y,z+dz,front,y+.65,z+dz,.08);box('#45555d',front+.06,y+.7,z+dz,.45,.38,.65);box('#fff4d0',front+.3,y+.7,z+dz,.04,.28,.5,'lamps')}
  for(let k=0;k<32;k++){
   const a=k*Math.PI/32,b=(k+1)*Math.PI/32,za=z+9.55*k/32,zb=z+9.55*(k+1)/32,ya=13+Math.sin(a)*3.2,yb=13+Math.sin(b)*3.2;
   const normal=angle=>{const origin=point(front,0,za),u=point(back,2,za).map((v,i)=>v-origin[i]),v=point(front,Math.cos(angle)*3.2*Math.PI/9.55,za+1).map((v,i)=>v-origin[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const length=Math.hypot(...n)*(n[1]<0?-1:1);return n.map(v=>v/length)};
   quad('roof',c.roof,point(front,ya,za),point(back,ya+2,za),point(back,yb+2,zb),point(front,yb,zb),[normal(a),normal(a),normal(b),normal(b)]);
   // A darker underside and a closed red front fascia give the roof thickness.
   quad('body','#9e9670',point(front,ya-.16,za),point(front,yb-.16,zb),point(back,yb+1.84,zb),point(back,ya+1.84,za));
   quad('body',c.red,point(front,ya,za),point(front,yb,zb),point(front,yb-.22,zb),point(front,ya-.22,za));
   rod(c.red,front,ya,za,front,yb,zb,.25);
   rod(c.red,back,ya+2,za,back,yb+2,zb,.20);
   // Curved inner ribs repeat across the full depth of the canopy.
   for(let x=front;x>=back;x-=5.6)rod(c.yellow,x,ya+(front-x)/14-.24,za,x,yb+(front-x)/14-.24,zb,.09);
  }
  rod(c.red,edge-38,0,z,edge-38,15,z,.32);
  // Triangular truss beneath each vault valley, clearly exposed from the pitch.
  rod(c.yellow,front,12.75,z,back,14.75,z,.18);
  rod(c.yellow,front,11.65,z,back,13.65,z,.16);
  for(let j=0;j<8;j++){
   const x=front-j*3.5,y=12.75+j*.25;
   rod(c.yellow,x,y,z,x-3.5,y-.85,z,.10);
   rod(c.yellow,x,y-1.1,z,x-3.5,y+.25,z,.10);
  }
  rod(c.yellow,front,12.6,z,front,12.6,z+9.55,.13);
 }
 // Rear support for the final roof edge; the entire front stays column-free.
 rod(c.red,edge-38,0,52.55,edge-38,15,52.55,.32);
 return 11;
}
