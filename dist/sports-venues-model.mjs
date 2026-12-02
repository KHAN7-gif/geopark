// Earlier photo-based prototype retained for reference; the live campus uses sports-model.mjs.
import {PADANG_LAYOUT as padang,POOL_LAYOUT as pool,LAKE_LAYOUT as lake,VENUES,venueOffset} from './venues-layout.mjs?v=perbadanan-facades-20261202';
import {addStadium} from './stadium-model.mjs?v=perbadanan-facades-20261202';
// Builds a venue from metre offsets around its centre. Surfaces are lifted above
// the mapped road surfaces, which run through these compounds in the road data.
const LIFT=1;
function venuePoint(centre,local,heightAt,lift=LIFT){return (dx,y,dz)=>{const lon=centre[0]+dx/110850,lat=centre[1]+dz/111320,[x,z]=local([lon,lat]);return [x,(heightAt([lon,lat])||0)+lift+y,z]}}
export function addPadang({local,heightAt,triangle,quad,stats}){
 const {centre,footprint:{halfWidth:hw,halfLength:hl},colour,line}=padang,P=venuePoint(centre,local,heightAt);
 quad('#5d7a6b',P(-hw-4,-.2,-hl-4),P(hw+4,-.2,-hl-4),P(hw+4,-.2,hl+4),P(-hw-4,-.2,hl+4));
 quad(colour,P(-hw,0,-hl),P(hw,0,-hl),P(hw,0,hl),P(-hw,0,hl));stats.padangPitch=1;
 const bar=(x0,z0,x1,z1,w=.35)=>{const horizontal=Math.abs(z1-z0)<1e-9,o=w/2;if(horizontal)quad(line,P(x0,.05,z0-o),P(x1,.05,z0-o),P(x1,.05,z0+o),P(x0,.05,z0+o));else quad(line,P(x0-o,.05,z0),P(x0+o,.05,z0),P(x0+o,.05,z1),P(x0-o,.05,z1))};
 bar(-hw,-hl,hw,-hl);bar(-hw,hl,hw,hl);bar(-hw,-hl,-hw,hl);bar(hw,-hl,hw,hl);bar(0,-hl,0,hl);
 for(let n=0;n<24;n++){const a=n*Math.PI/12,b=(n+1)*Math.PI/12,r=9,w=.35;quad(line,P(Math.cos(a)*(r-w/2),.05,Math.sin(a)*(r-w/2)),P(Math.cos(b)*(r-w/2),.05,Math.sin(b)*(r-w/2)),P(Math.cos(b)*(r+w/2),.05,Math.sin(b)*(r+w/2)),P(Math.cos(a)*(r+w/2),.05,Math.sin(a)*(r+w/2)))}
 for(const side of [-1,1])for(let k=0;k<3;k++){const zA=side*(hl+2+k*2),zB=zA+side*2,y=.6*(k+1);quad('#c5cbd0',P(-hw,y,zA),P(hw,y,zA),P(hw,y,zB),P(-hw,y,zB));stats.padangStandTiers=(stats.padangStandTiers||0)+1}
}
export function addPool({local,heightAt,triangle,quad,stats}){
 const {centre,footprint:{halfWidth:hw,halfLength:hl},water,deck,lanes}=pool,P=venuePoint(centre,local,heightAt);
 quad(deck,P(-hw,0,-hl),P(hw,0,-hl),P(hw,0,hl),P(-hw,0,hl));stats.poolDeck=1;
 const iw=hw-3,il=hl-3;
 quad(water,P(-iw,.05,-il),P(iw,.05,-il),P(iw,.05,il),P(-iw,.05,il));stats.poolWater=1;
 for(let i=0;i<=lanes;i++){const x=-iw+i*2*iw/lanes,o=.15;quad('#ffffff',P(x-o,.08,-il),P(x+o,.08,-il),P(x+o,.08,il),P(x-o,.08,il));stats.poolLaneRopes=(stats.poolLaneRopes||0)+1}
}
// Lake sits at ground level: a shore ring and a flat water surface over the mapped roads.
export function addLake({local,heightAt,triangle,quad,stats}){
 const {centre,footprint:{halfWidth:hw,halfLength:hl},water,shore}=lake,P=venuePoint(centre,local,heightAt,0);
 const rx=hw-3,rz=hl-3,n=48;
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
  quad(shore,P(Math.cos(a)*rx,.3,Math.sin(a)*rz),P(Math.cos(b)*rx,.3,Math.sin(b)*rz),P(Math.cos(b)*(rx+3),.3,Math.sin(b)*(rz+3)),P(Math.cos(a)*(rx+3),.3,Math.sin(a)*(rz+3)));
  triangle(water,P(0,.4,0),P(Math.cos(a)*rx,.4,Math.sin(a)*rz),P(Math.cos(b)*rx,.4,Math.sin(b)*rz));
 }
 stats.lakeWater=1;
}
export function addSportsVenues({anchor,radius,local,heightAt,triangle,quad,stats}){
 const near=venue=>Math.hypot(...venueOffset(venue.centre,anchor))<radius;
 const args={local,heightAt,triangle,quad,stats};
 if(near(padang))addPadang(args);
 if(near(pool))addPool(args);
 if(near(VENUES.find(v=>v.name==='stadium')))addStadium(args);
 if(near(VENUES.find(v=>v.name==='lake')))addLake(args);
}
