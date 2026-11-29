import {STADIUM_PAINT} from './stadium-grandstand.mjs?v=stadiumlanes-20261129';
export const STADIUM_WINGS=[{centre:-80,length:52,blocks:4,colours:['red','red','blue','yellow']},{centre:67,length:26,blocks:2,colours:['blue','blue']}];
export const SPRINT_LANES=Array.from({length:8},(_,i)=>({number:i+1,offset:(i+.5)*1.22}));
export function addSprintDetails({inner,outer,point,quad,line}){
 const at=(x,z)=>point(x,.075,z);
 quad('track','#c5654a',at(-outer,-54),at(-inner,-54),at(-inner,54),at(-outer,54));
 for(let n=0;n<=8;n++)line(-inner-n*1.22,-54,-inner-n*1.22,54,.08,.14);
 for(const z of [-50,-50.25,50])line(-outer,z,-inner,z,.09,.13);
 // Seven-segment ground glyphs stay sharp at close zoom without font downloads.
 const digits={1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg'},segments={a:[-.28,-.78,.28,-.78],b:[.28,-.78,.28,0],c:[.28,0,.28,.78],d:[-.28,.78,.28,.78],e:[-.28,0,-.28,.78],f:[-.28,-.78,-.28,0],g:[-.28,0,.28,0]};
 for(const lane of SPRINT_LANES){const cx=-inner-lane.offset,cz=-47;for(const segment of digits[lane.number]){const [x,z,X,Z]=segments[segment],w=.095;const a=x===X?[x-w/2,z,x+w/2,Z]:[x,z-w/2,X,Z+w/2];quad('markings','#fff9e8',point(cx+a[0],.17,cz+a[1]),point(cx+a[2],.17,cz+a[1]),point(cx+a[2],.17,cz+a[3]),point(cx+a[0],.17,cz+a[3]))}}
}
export function addStadiumWings({edge,box,rod}){
 const c=STADIUM_PAINT;
 for(const wing of STADIUM_WINGS){
  for(let row=0;row<8;row++){
   const x=edge-13-row*.9,y=.35+row*.42;
   box('#e1e1d2',x,y/2,wing.centre,.94,y,wing.length);
   for(let block=0;block<wing.blocks;block++){const z=wing.centre-wing.length/2+(block+.5)*13,col=c[wing.colours[block]];box(col,x,y+.08,z,.74,.16,11.8);box(col,x+.47,y-.10,z,.05,.4,11.8)}
   for(let n=0;n<=wing.blocks;n++)box(c.white,x,y+.04,wing.centre-wing.length/2+n*13,.9,.08,1.1);
  }
  const start=wing.centre-wing.length/2,end=wing.centre+wing.length/2;
  box(c.white,edge-12.5,.3,wing.centre,.18,.6,wing.length);
  for(const x of [edge-12.5,edge-20]){const base=x===edge-12.5?.6:3.35;for(const y of [base+.5,base+1])rod(c.white,x,y,start,x,y,end,.09);for(let z=start;z<=end;z+=3.25)rod(c.white,x,base,z,x,base+1,z,.08)}
  for(let n=0;n<=wing.blocks;n++){const z=start+n*13;rod(c.white,edge-12.5,1.3,z,edge-19.5,4.3,z,.09);for(const row of [0,3,7])rod(c.white,edge-13-row*.9,.35+row*.42,z,edge-13-row*.9,1.4+row*.42,z,.07)}
 }
}
