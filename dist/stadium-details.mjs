import {STADIUM_PAINT} from './stadium-grandstand.mjs?v=stadiumoval-20261129';
import {STADIUM_TRACK as track,STADIUM_WINGS,SPRINT_LANES} from './stadium-track.mjs?v=stadiumoval-20261129';
export {STADIUM_WINGS,SPRINT_LANES};
export function addSprintDetails({inner,outer,point,quad,line}){
 const at=(x,z)=>point(x,.075,z),end=track.finish-track.runout,start=track.start+track.runup;
 quad('track','#c5654a',at(-outer,end),at(-inner,end),at(-inner,start),at(-outer,start));
 for(let n=0;n<=8;n++)line(-inner-n*track.laneWidth,end,-inner-n*track.laneWidth,start,.08,.14);
 for(const z of [track.finish,track.finish-.25,track.start])line(-outer,z,-inner,z,.09,.13);
 // Seven-segment ground glyphs stay sharp at close zoom without font downloads.
 const digits={1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg'},segments={a:[-.28,-.78,.28,-.78],b:[.28,-.78,.28,0],c:[.28,0,.28,.78],d:[-.28,.78,.28,.78],e:[-.28,0,-.28,.78],f:[-.28,-.78,-.28,0],g:[-.28,0,.28,0]};
 for(const lane of SPRINT_LANES){const cx=-inner-lane.offset,cz=track.finish+3;for(const segment of digits[lane.number]){const [x,z,X,Z]=segments[segment],w=.095;const a=x===X?[x-w/2,z,x+w/2,Z]:[x,z-w/2,X,Z+w/2];quad('markings','#fff9e8',point(cx+a[0],.17,cz+a[1]),point(cx+a[2],.17,cz+a[1]),point(cx+a[2],.17,cz+a[3]),point(cx+a[0],.17,cz+a[3]))}}
 // Staggered lap starts follow the bend; the sprint finish remains common.
 for(const lane of SPRINT_LANES){const r=inner+lane.offset,a=Math.PI+(lane.number-1)*2*Math.PI*track.laneWidth/r;const radius=[inner+(lane.number-1)*track.laneWidth,inner+lane.number*track.laneWidth];line(Math.cos(a)*radius[0],-track.halfStraight+Math.sin(a)*radius[0],Math.cos(a)*radius[1],-track.halfStraight+Math.sin(a)*radius[1],.09,.17)}
}
export function addStadiumWings({edge,box,rod}){
 const c=STADIUM_PAINT;
 for(const wing of STADIUM_WINGS){
  for(let row=0;row<7;row++){
   const x=edge-12.5-row*.9,y=.4+row*.46;
   box('#e1e1d2',x,y/2,wing.centre,.94,y,wing.length);
   for(let block=0;block<wing.blocks;block++){const z=wing.centre-wing.length/2+(block+.5)*13,col=c[wing.colours[block]];box(col,x,y+.08,z,.74,.16,11.8);box(col,x+.47,y-.10,z,.05,.4,11.8)}
   for(let n=0;n<=wing.blocks;n++)box(c.white,x,y+.04,wing.centre-wing.length/2+n*13,.9,.08,1.1);
  }
  const start=wing.centre-wing.length/2,end=wing.centre+wing.length/2;
  box(c.white,edge-19.7,1.825,wing.centre,2.8,3.65,wing.length);
  box('#e3e3d5',edge-19.7,3.68,wing.centre,2.8,.06,wing.length);
  box(c.white,edge-11.7,.3,wing.centre,.18,.6,wing.length);
  for(const x of [edge-11.7,edge-21.05]){const base=x===edge-11.7?.35:3.65;for(const y of [base+.5,base+1])rod(c.white,x,y,start,x,y,end,.09);for(let z=start;z<=end;z+=3.25)rod(c.white,x,base,z,x,base+1,z,.08)}
  for(let n=0;n<=wing.blocks;n++){const z=start+n*13;rod(c.white,edge-12,1.1,z,edge-18,4.3,z,.09);for(const row of [0,3,6])rod(c.white,edge-12.5-row*.9,.4+row*.46,z,edge-12.5-row*.9,1.5+row*.46,z,.07)}
 }
}
