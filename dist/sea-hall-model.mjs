// Architectural details interpreted from the supplied entrance photographs.
// All glazing, roof panels and planting are original geometry, not photo textures.
export function addSeaHall({s,at,box,round,form,quad,triangle,post,stats}){
 const white='#f2f1e9',blue='#4c9ab4',green=['#206b60','#267b6c','#328d7c','#287d70'];
 box(s,'#e0e3d6',0,.45,0,24,.9,60);
 // Long glazed elevations: dark mullions and white structural bands.
 for(const side of [-1,1]){
  for(let n=0;n<24;n++){const z=-30+n*2.5;for(let row=0;row<3;row++){const y=.9+row*4.1;quad('sea-glass',green[(n+row)%4],at(s,side*12.05,y,z),at(s,side*12.05,y,z+2.5),at(s,side*12.05,y+4.05,z+2.5),at(s,side*12.05,y+4.05,z));stats.seaGlassPanels++}box(s,'#28524e',side*12.12,6.7,z,.10,12,.07,'metal')}
  for(const y of [4,13.25])box(s,white,side*12.4,y,0,.75,.45,61,'metal');
  for(const z of [-27,-10,10,27])box(s,white,side*12.3,6.6,z,.5,12.8,.6);
 }
 const front=(a,y,r=12.1,depth=5.5)=>at(s,Math.sin(a)*r,y,-30-Math.cos(a)*depth);
 // Rounded green curtain wall. The facade has a broad central glazed opening.
 for(let n=0;n<48;n++){
  const a=-Math.PI/2+n*Math.PI/48,b=a+Math.PI/48;
  for(let row=0;row<3;row++){const y=.9+row*4.1;quad('sea-glass',green[(Math.floor(n/3)+row)%4],front(a,y),front(b,y),front(b,y+4.05),front(a,y+4.05));stats.seaGlassPanels++}
  const x=Math.sin(a)*12.17,z=-30-Math.cos(a)*5.56;
  box(s,'#254d49',x,6.9,z,.055,12.4,.055,'metal');
  for(const y of [3.9,8.9])quad('metal','#28554f',front(a,y,12.17,5.57),front(b,y,12.17,5.57),front(b,y+.075,12.17,5.57),front(a,y+.075,12.17,5.57));
  // White canopy/cornice projects beyond the curtain wall, including its underside.
  for(const [y,r,d]of [[3.8,13.6,7.1],[13.15,14.4,7.3]]){
   quad('body',white,front(a,y,r,d),front(b,y,r,d),front(b,y+.42,r,d),front(a,y+.42,r,d));
   quad('body','#d8e0d9',front(a,y+.42,r,d),front(b,y+.42,r,d),front(b,y+.42,12.1,5.5),front(a,y+.42,12.1,5.5));
  }
 }
 stats.seaEntranceColumns=0;
 for(const a of [-Math.PI/2,-Math.PI/6,Math.PI/6,Math.PI/2]){const x=Math.sin(a)*12.35,z=-30-Math.cos(a)*5.75;box(s,white,x,6.8,z,.52,13.6,.55);stats.seaEntranceColumns++}
 // Six short roof bays replace the uninterrupted tubes. Three cross-width
 // vaults retain the scalloped entrance silhouette seen in the street photos.
 const roofStart=-36.5,roofEnd=30,bays=6,span=(roofEnd-roofStart)/bays;
 const roofY=(x,z,rise)=>13.55+rise*Math.sqrt(Math.max(0,1-(x/4.2)**2))+.32*Math.sin(Math.PI*((z-roofStart)/span%1));
 stats.seaHallRoofPanels=0;
 for(const x of [-8,0,8]){
  stats.seaRoofVaults++;const rise=x===0?4.6:3.4,roof=(t,z,offset=0)=>at(s,x+t*4.2,roofY(t*4.2,z,rise)+offset,z);
  for(let bay=0;bay<bays;bay++){
   const z0=roofStart+bay*span,z1=z0+span;stats.seaHallRoofPanels++;
   for(let k=0;k<24;k++)for(let j=0;j<4;j++){
    const a=-1+k/12,b=a+1/12,z=z0+(z1-z0)*j/4,Z=z0+(z1-z0)*(j+1)/4;
    quad('roof',bay%2?'#e8ece6':'#f0f1e9',roof(a,z),roof(b,z),roof(b,Z),roof(a,Z));
    quad('body','#d3ded8',roof(a,z,-.16),roof(a,Z,-.16),roof(b,Z,-.16),roof(b,z,-.16));
   }
   // Narrow radial seams separate the white panel bays, rather than adding
   // tall walls or changing the building's mapped ground outline.
   for(let k=0;k<32;k++){const a=-1+k/16,b=a+1/16;quad('metal','#a5bab9',roof(a,z0,.035),roof(b,z0,.035),roof(b,z0+.12,.035),roof(a,z0+.12,.035))}
  }
  for(const z of [roofStart,roofEnd])for(let k=0;k<40;k++){
   const a=-1+k/20,b=a+.05;
   quad('metal',blue,roof(a,z,.08),roof(b,z,.08),roof(b,z,-.13),roof(a,z,-.13));
   quad('body',white,roof(a,z,-.13),roof(b,z,-.13),roof(b,z,-.3),roof(a,z,-.3));
   quad('sea-glass','#286d61',at(s,x+a*4.2,13.55,z),at(s,x+b*4.2,13.55,z),roof(b,z,-.22),roof(a,z,-.22));
  }
 }
 // Broad dark skylights and their mullions match the three patches in plan view.
 for(const z of [-14,0,14]){
  const glass=(x,Z)=>at(s,x,roofY(x,Z,4.6)+.075,Z);
  for(let n=0;n<16;n++)for(let j=0;j<8;j++){const x=-3+n*.375,X=x+.375,Z=z-4+j;quad('sea-glass','#284b4c',glass(x,Z),glass(X,Z),glass(X,Z+1),glass(x,Z+1))}
  for(const x of [-3,-1.5,0,1.5,3])for(let j=0;j<8;j++){const Z=z-4+j;quad('metal','#a0b1ae',glass(x-.035,Z),glass(x+.035,Z),glass(x+.035,Z+1),glass(x-.035,Z+1))}
  for(const Z of [z-4,z,z+4])for(let n=0;n<16;n++){const x=-3+n*.375,X=x+.375;quad('metal','#a0b1ae',glass(x,Z-.035),glass(X,Z-.035),glass(X,Z+.035),glass(x,Z+.035))}
 }stats.seaSkylights=3;
 // A glazed rear elevation and rounded low foyer join the hall to the canopy.
 for(let n=0;n<12;n++){const x=-12+n*2;for(let row=0;row<3;row++){const y=.9+row*4.1;quad('sea-glass',green[(n+row)%4],at(s,x,y,30.06),at(s,x+2,y,30.06),at(s,x+2,y+4.05,30.06),at(s,x,y+4.05,30.06));stats.seaGlassPanels++}box(s,'#28524e',x,6.8,30.12,.07,12.8,.07,'metal')}
 box(s,white,0,13.3,30.2,25,.4,.5);box(s,white,0,4,30.2,25,.4,.5);
 const foyer=(angle,y,extra=0)=>at(s,Math.sin(angle)*(9+extra),y,30+Math.cos(angle)*(7+extra));
 for(let n=0;n<48;n++){
  const a=-Math.PI/2+n*Math.PI/48,b=a+Math.PI/48;
  quad('sea-glass','#287969',foyer(a,.25),foyer(b,.25),foyer(b,4.7),foyer(a,4.7));
  quad('body',white,foyer(a,4.8,.4),foyer(b,4.8,.4),foyer(b,5.2,.4),foyer(a,5.2,.4));
  triangle('roof','#e9ece4',at(s,0,6.8,30),foyer(a,5.2,.4),foyer(b,5.2,.4));
  if(n%4===0){const x=Math.sin(a)*9.15,z=30+Math.cos(a)*7.15;round(s,white,x,2.5,z,.13,5,'metal')}
 }
 box(s,'#c5c7b7',0,.16,33.5,19,.32,9);stats.seaCanopyLinks=1;
 // Low scalloped entrance galleries connect the central hall to the wings.
 stats.seaLowerCanopies=0;
 for(const side of [-1,1])for(let bay=0;bay<2;bay++){
  const cx=side*(16.5+bay*8.5),arch=(t,z)=>at(s,cx+t*4.25,4.25+2.1*Math.sqrt(Math.max(0,1-t*t)),z),glassArch=(t,z)=>at(s,cx+t*4.05,4.25+1.85*Math.sqrt(Math.max(0,1-t*t)),z);
  for(let k=0;k<24;k++){const a=-1+k/12,b=a+1/12;quad('roof','#e7ebe2',arch(a,-39),arch(b,-39),arch(b,-31),arch(a,-31));quad('body',white,arch(a,-39.15),arch(b,-39.15),at(s,cx+b*4.25,4,-39.15),at(s,cx+a*4.25,4,-39.15));quad('sea-glass','#286c60',glassArch(a,-39.2),glassArch(b,-39.2),at(s,cx+b*4.05,4.25,-39.2),at(s,cx+a*4.05,4.25,-39.2))}
  box(s,'#c6c6b3',cx,.08,-37,8.6,.16,12);
  box(s,white,cx,3.8,-40,8.6,.3,3.2);box(s,'#4a9a89',cx,3.55,-41.58,8.6,.2,.10);
  for(const dx of [-3.8,0,3.8])round(s,white,cx+dx,1.85,-41,.14,3.7,'metal');
  box(s,'#286f61',cx,1.9,-37.5,8.1,3.4,.12,'sea-glass');stats.seaLowerCanopies++;
 }
 // Main doors and paved approach, with an unobstructed route around the planter.
 box(s,'#c3c4b1',0,.1,-40,34,.2,12);
 box(s,'#21554e',0,2.25,-35.63,4.2,3.8,.08,'sea-glass');
 for(const x of [-2.15,0,2.15])box(s,white,x,2.25,-35.72,.09,3.9,.12,'metal');
 for(const x of [-.25,.25])box(s,'#d1d8c9',x,2,-35.83,.045,.6,.07,'metal');
 for(let step=0;step<3;step++)box(s,'#d8d7c8',0,.08+step*.07,-37.4+step*.4,7,.15+step*.14,.5);
 stats.seaGardenBeds=3;
 for(const [x,z,r]of [[0,-42.3,3.7],[-10,-42.4,1.8],[10,-42.4,1.8]]){
  round(s,'#ada58d',x,.25,z,r+.25,.5);round(s,'#5b7f36',x,.57,z,r,.5);
  for(let n=0;n<12;n++){const a=n*Math.PI/6;form(s,'sphere','body',n%3?'#83a843':'#b0ad4f',x+Math.cos(a)*r*.72,.85,z+Math.sin(a)*r*.72,.45,.4,.45)}
  if(x){round(s,'#927f50',x,3,z,.14,5.8,'metal');for(let n=0;n<7;n++){const a=n*Math.PI/3.5;triangle('body','#438251',at(s,x,6,z),at(s,x+Math.cos(a)*2.6,5,z+Math.sin(a)*2.6),at(s,x+Math.cos(a+.45)*1.7,5.4,z+Math.sin(a+.45)*1.7))}}
  else for(const dx of [-.7,.7])form(s,'sphere','body','#498340',dx,1.5,z,.7,1.15,.7);
 }
 for(const x of [-6,6]){box(s,'#a89e84',x,.5,-45,3.1,.8,.7);box(s,'#d9cbb0',x,.96,-45,3.4,.12,.9);post(s,x,-42.7,3.6)}
}
