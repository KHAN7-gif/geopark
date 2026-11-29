// Earlier photo-based prototype retained for reference; the live campus uses sports-model.mjs.
// Stadium Labuan reference layout. Centre is the Google Places coordinate for
// Labuan Stadium; footprint is estimated, and track and grandstand proportions
// follow the user's stadium photo.
export const STADIUM_LAYOUT={
 centre:[115.23033,5.30660],
 footprint:{halfWidth:66.5,halfLength:102},
 track:{rx:48,rz:80,width:8,colour:'#b8553a'},
 field:{rx:44,rz:76,colour:'#7fb069'},
 grandstand:{x:54,depth:12,height:22,length:140,tiers:6,arches:7,colours:['#f2c94c','#2d6cb5','#d64545','#f2c94c','#2d6cb5','#d64545']}
};
export const STADIUM_PLACE={type:'Feature',properties:{kind:'landmark',name:'Stadium Labuan',osm:'reference/stadium-labuan',source:'User map screenshot coordinates and stadium photo'},geometry:{type:'Point',coordinates:STADIUM_LAYOUT.centre}};
// Metres east (dx) and north (dz) of the stadium centre.
export const stadiumOffset=point=>[(point[0]-STADIUM_LAYOUT.centre[0])*110850,(point[1]-STADIUM_LAYOUT.centre[1])*111320];
export const stadiumDistance=point=>Math.hypot(...stadiumOffset(point));
// Trees stay clear of the stadium footprint, with a small margin.
export const stadiumTreeAllowed=point=>{const [dx,dz]=stadiumOffset(point),{halfWidth,halfLength}=STADIUM_LAYOUT.footprint;return Math.abs(dx)>halfWidth+4||Math.abs(dz)>halfLength+4};
