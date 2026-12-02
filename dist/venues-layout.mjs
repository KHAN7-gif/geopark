// Earlier photo-based prototype retained for reference; the live campus uses sports-model.mjs.
// Sports venues around Kompleks Sukan Labuan. Centres are Google Places
// coordinates; footprints and proportions are estimates from the user's photos
// and map screenshots.
import {STADIUM_LAYOUT} from './stadium-layout.mjs?v=perbadanan-facades-20261202';
export const PADANG_LAYOUT={centre:[115.23037,5.30930],footprint:{halfWidth:50,halfLength:30},colour:'#3f9e5a',line:'#f4f4ee'};
export const POOL_LAYOUT={centre:[115.22956,5.30720],footprint:{halfWidth:25,halfLength:12},water:'#3aa0c8',deck:'#e6e3d6',lanes:5};
// Tasik beside the synthetic pitch: centre estimated from the user's map view, not a Places coordinate.
export const LAKE_LAYOUT={centre:[115.23012,5.30777],footprint:{halfWidth:38,halfLength:28},water:'#3a8fb7',shore:'#c8b98a'};
export const VENUES=[{name:'padang',...PADANG_LAYOUT},{name:'pool',...POOL_LAYOUT},{name:'lake',...LAKE_LAYOUT},{name:'stadium',centre:STADIUM_LAYOUT.centre,footprint:STADIUM_LAYOUT.footprint}];
// Metres east (dx) and north (dz) of a venue centre.
export const venueOffset=(centre,point)=>[(point[0]-centre[0])*110850,(point[1]-centre[1])*111320];
// Automatic trees stay clear of every venue footprint, with a small margin.
export const venueTreeAllowed=point=>VENUES.every(v=>{const [dx,dz]=venueOffset(v.centre,point);return Math.abs(dx)>v.footprint.halfWidth+4||Math.abs(dz)>v.footprint.halfLength+4});
export const venueDistance=point=>Math.min(...VENUES.map(v=>Math.hypot(...venueOffset(v.centre,point))));
