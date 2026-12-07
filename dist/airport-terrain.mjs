import {LABUAN_FLIGHT_RUNWAY,runwayElevation} from './panorama-flights.mjs?v=publicbank-20261206';

// Remove DEM noise on the runway and shoulders, not the surrounding landscape.
// The published threshold elevations define one linear grade, with no lateral camber.
const [start,end]=LABUAN_FLIGHT_RUNWAY;
const sx=111320*Math.cos((start[1]+end[1])*.5*Math.PI/180),sy=111320;
const dx=(end[0]-start[0])*sx,dy=(end[1]-start[1])*sy;
const length=Math.hypot(dx,dy),inner=62,fade=110,overrun=70;
const reach=inner+fade+overrun;
export const AIRPORT_TERRAIN_BOUNDS=Object.freeze({
 west:Math.min(start[0],end[0])-reach/sx,east:Math.max(start[0],end[0])+reach/sx,
 south:Math.min(start[1],end[1])-reach/sy,north:Math.max(start[1],end[1])+reach/sy,
});
export function airportRunwayGrade(lng,lat){
 const {west,east,south,north}=AIRPORT_TERRAIN_BOUNDS;
 if(lng<west||lng>east||lat<south||lat>north)return null;
 const x=(lng-start[0])*sx,y=(lat-start[1])*sy;
 const along=(x*dx+y*dy)/length,cross=Math.abs(x*dy-y*dx)/length;
 const outside=Math.max(0,-overrun-along,along-length-overrun);
 const t=(Math.hypot(cross,outside)-inner)/fade;
 if(t>=1)return null;
 const weight=t<=0?1:1-t*t*(3-2*t);
 return {weight,elevation:runwayElevation(along/length)};
}
