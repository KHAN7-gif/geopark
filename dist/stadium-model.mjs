// Earlier photo-based prototype retained for reference; the live campus uses sports-model.mjs.
import {STADIUM_LAYOUT as layout} from './stadium-layout.mjs?v=perbadanan-facades-20261202';
// Builds the stadium from metre offsets around its centre, following the user's
// reference photo: a straight home-straight track, a tall arched grandstand with
// gold ribs and coloured seating bands, a white front rail and floodlight masts.
// `local` maps a geographic point to scene x/z; `heightAt` gives ground height.
const LIFT=1;
export function addStadium({local,heightAt,triangle,quad,stats}){
 const [cx,cz]=layout.centre;
 const P=(dx,y,dz)=>{const lon=cx+dx/110850,lat=cz+dz/111320,[x,z]=local([lon,lat]);return [x,(heightAt([lon,lat])||0)+LIFT+y,z]};
 const {halfWidth,halfLength}=layout.footprint;
 // Squircle (exponent < 1) gives straight sides, so the track runs straight past the grandstand.
 const squircle=(rx,rz,steps,p=.4)=>Array.from({length:steps},(_,n)=>{const a=n*Math.PI*2/steps,c=Math.cos(a),s=Math.sin(a);return [rx*Math.sign(c)*Math.abs(c)**p,rz*Math.sign(s)*Math.abs(s)**p]});
 const {track,field,grandstand:g}=layout;
 const inner=squircle(track.rx-track.width/2,track.rz-track.width/2,128),outer=squircle(track.rx+track.width/2,track.rz+track.width/2,128),fieldRing=squircle(field.rx,field.rz,128);
 // Concrete plinth over the footprint, covering the mapped roads inside it.
 quad('#5d7a6b',P(-halfWidth,0,-halfLength),P(halfWidth,0,-halfLength),P(halfWidth,0,halfLength),P(-halfWidth,0,halfLength));stats.stadiumPlinth=1;
 for(let n=0;n<inner.length;n++){const a=inner[n],b=inner[(n+1)%inner.length],c=outer[(n+1)%outer.length],d=outer[n];quad(track.colour,P(a[0],.3,a[1]),P(b[0],.3,b[1]),P(c[0],.3,c[1]),P(d[0],.3,d[1]));stats.stadiumTrackSegments=(stats.stadiumTrackSegments||0)+1}
 for(let n=0;n<fieldRing.length;n++){const a=fieldRing[n],b=fieldRing[(n+1)%fieldRing.length];triangle(field.colour,P(0,.25,0),P(a[0],.25,a[1]),P(b[0],.25,b[1]))}
 // Grandstand along the east straight.
 const zs=Array.from({length:g.arches},(_,i)=>-g.length/2+i*g.length/(g.arches-1));
 const tierWidth=g.depth/g.tiers;
 for(let k=0;k<g.tiers;k++){const x0=g.x+k*tierWidth,x1=x0+tierWidth,y=.6+k*(g.height*.5/g.tiers),c=g.colours[k];
  for(let n=0;n<zs.length-1;n++){quad(c,P(x0,y,zs[n]),P(x1,y,zs[n]),P(x1,y,zs[n+1]),P(x0,y,zs[n+1]));stats.stadiumSeatRows=(stats.stadiumSeatRows||0)+1}
  quad('#dfe3e6',P(x0,0,zs[0]),P(x0,y,zs[0]),P(x0,y,zs.at(-1)),P(x0,0,zs.at(-1)))}
 // White front rail along the track side of the stand.
 quad('#f7f7f2',P(g.x-.2,1.1,zs[0]),P(g.x-.2,1.1,zs.at(-1)),P(g.x-.2,1.5,zs.at(-1)),P(g.x-.2,1.5,zs[0]));stats.stadiumRail=1;
 // Tall arched roof: high at the back, sweeping down to the front edge.
 const roofHeight=s=>g.height*(.55+.45*Math.sin(Math.PI*s*.5)**2),roofX=s=>g.x+s*g.depth;
 for(let i=0;i<zs.length;i++){const z=zs[i];
  for(let j=0;j<12;j++){const s0=j/12,s1=(j+1)/12,x0=roofX(s0),x1=roofX(s1),y0=roofHeight(s0),y1=roofHeight(s1);
   quad('#c9a24a',P(x0,y0,z-.7),P(x1,y1,z-.7),P(x1,y1,z+.7),P(x0,y0,z+.7));stats.stadiumArchRibs=(stats.stadiumArchRibs||0)+1}
 }
 for(let i=0;i<zs.length-1;i++)for(let j=0;j<12;j++){const s0=j/12,s1=(j+1)/12;
  quad('#f3f1e8',P(roofX(s0),roofHeight(s0)+.3,zs[i]),P(roofX(s1),roofHeight(s1)+.3,zs[i]),P(roofX(s1),roofHeight(s1)+.3,zs[i+1]),P(roofX(s0),roofHeight(s0)+.3,zs[i+1]))}
 // Floodlight masts on the stand roof edge, each with a light head.
 for(const z of [zs[0],zs[Math.floor(zs.length/2)],zs.at(-1)]){const x=g.x+g.depth-1,top=24;
  quad('#8c9aa0',P(x-.15,0,z),P(x+.15,0,z),P(x+.15,top,z),P(x-.15,top,z));quad('#8c9aa0',P(x,0,z-.15),P(x,0,z+.15),P(x,top,z+.15),P(x,top,z-.15));
  quad('#fff4d1',P(x-1,top,z-.8),P(x+1,top,z-.8),P(x+1,top+.8,z-.8),P(x-1,top+.8,z-.8));stats.stadiumMasts=(stats.stadiumMasts||0)+1}
 stats.stadiumArches=zs.length;
}
