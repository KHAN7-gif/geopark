import {STADIUM_DIGITS} from './stadium-glyphs.mjs?v=perbadanan-facades-20261202';
import {STADIUM_PAINT} from './stadium-grandstand.mjs?v=perbadanan-facades-20261202';
import {STADIUM_TRACK as track,STADIUM_WINGS,SPRINT_LANES,outsideSprintSegments} from './stadium-track.mjs?v=perbadanan-facades-20261202';
export {STADIUM_WINGS,SPRINT_LANES};
export function addSprintDetails({inner,outer,point,quad,line}){
 const at=(x,z)=>point(x,.075,z),end=track.finish-track.runout,start=track.start+track.runup;
 quad('track','#c5654a',at(-outer,end),at(-inner,end),at(-inner,start),at(-outer,start));
 for(let n=0;n<=8;n++)line(-inner-n*track.laneWidth,end,-inner-n*track.laneWidth,start,.08,.14);
 for(const z of [track.finish,track.finish-.25,track.start])line(-outer,z,-inner,z,.09,.14);
 line(-outer,track.start100,-inner,track.start100,.05,.14,'#b0d4df');
 // Bold conventional digits at BOTH ends, oriented to face approaching runners.
 // Reverse the east/west glyph axis: geographic north maps to negative scene Z.
 for(const cz of [track.finish+3,track.start+track.labelOffset])for(const lane of SPRINT_LANES){
  const cx=-inner-lane.offset,glyph=STADIUM_DIGITS[lane.number];
  for(const [x,y,X,Y]of glyph.rects){const x0=cx-(x/glyph.width-.5)*.86,x1=cx-(X/glyph.width-.5)*.86,z0=cz+(y/glyph.height-.5)*2.3,z1=cz+(Y/glyph.height-.5)*2.3;
   quad('markings','#ffffff',point(x0,.20,z0),point(x0,.20,z1),point(x1,.20,z1),point(x1,.20,z0));
  }
 }
 // Staggered lap starts follow the bend; the sprint finish remains common.
 for(const lane of SPRINT_LANES){const r=inner+lane.offset,a=Math.PI+(lane.number-1)*2*Math.PI*track.laneWidth/r;const radius=[inner+(lane.number-1)*track.laneWidth,inner+lane.number*track.laneWidth];for(const [p,q]of outsideSprintSegments([Math.cos(a)*radius[0],-track.halfStraight+Math.sin(a)*radius[0]],[Math.cos(a)*radius[1],-track.halfStraight+Math.sin(a)*radius[1]]))line(p[0],p[1],q[0],q[1],.07,.17)}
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
