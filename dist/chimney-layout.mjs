export const CHIMNEY_DATA={"type":"FeatureCollection","license":"ODbL-1.0","attribution":"\u00a9 OpenStreetMap contributors","source":"https://api.openstreetmap.org/api/0.6/node/317159844","retrieved":"2026-12-02","features":[{"type":"Feature","properties":{"osm":"node/317159844","osmVersion":2,"osmTimestamp":"2008-12-11T00:25:14Z","tags":{"historic":"monument","name":"The Chimney","tourism":"attraction"}},"geometry":{"type":"Point","coordinates":[115.2488915,5.3806645]}}]};
export const CHIMNEY={centre:CHIMNEY_DATA.features[0].geometry.coordinates,height:32.5,baseWidth:5.6,reference:'https://www.jmm.gov.my/ms/content/muzium-chimney-0'};
export const CHIMNEY_PLACE={type:'Feature',properties:{kind:'landmark',name:'Menara Chimney',osm:'node/317159844',viewZoom:19.1,viewPitch:65,viewBearing:35,referenceModel:true,referenceDescription:'Menara bata merah dengan tapak berbukaan gerbang, jalur mendatar dan kemasan puncak, di lokasi monumen Chimney.'},geometry:{type:'Point',coordinates:CHIMNEY.centre}};
const sx=111320*Math.cos(CHIMNEY.centre[1]*Math.PI/180);
export const chimneyPoint=(x,z)=>[CHIMNEY.centre[0]+x/sx,CHIMNEY.centre[1]-z/111320];
export const chimneyRect=(x,z,w,d)=>{const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>chimneyPoint(x+a*w/2,z+b*d/2));return [...ring,ring[0]]};
export function chimneyBasic(){const features=[],add=(x,z,w,d,base,height)=>features.push({type:'Feature',properties:{base,height,colour:'#ae7051',night:'#78513d'},geometry:{type:'Polygon',coordinates:[chimneyRect(x,z,w,d)]}});
 add(0,0,6.4,6.4,0,.22);for(const x of [-1.9,1.9])for(const z of [-1.9,1.9])add(x,z,1.6,1.6,.2,7.4);add(0,-2.6,5.4,.18,.2,7.4);add(2.6,0,.18,5.4,.2,7.4);add(0,0,2.6,2.6,7.4,30.8);for(const x of [-1.4,1.4])for(const z of [-1.4,1.4])add(x,z,.3,.3,30.8,32.2);
 features.push({type:'Feature',properties:{base:32.2,height:32.5,colour:'#b57c5b',night:'#7c5844'},geometry:{type:'Polygon',coordinates:[chimneyRect(0,0,3.5,3.5),chimneyRect(0,0,2.2,2.2).reverse()]}});return {type:'FeatureCollection',features};
}
export function chimneyTreeAllowed(p){return Math.hypot((p[0]-CHIMNEY.centre[0])*sx,(p[1]-CHIMNEY.centre[1])*111320)>7}
export function chimneyWalkingData(data){return {...data,features:[...(data?.features||[]),{type:'Feature',properties:{kind:'building'},geometry:{type:'Polygon',coordinates:[chimneyRect(0,0,6.5,6.5)]}}]}}
