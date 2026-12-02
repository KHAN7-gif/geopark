// Explicit building identity from OSM, with floor count and appearance supplied
// by the user. Metres per floor are an illustration, not a surveyed height.
export const PERBADANAN_TOWER={osm:'way/1412136971',name:'Menara Perbadanan Labuan',centre:[115.24094555,5.27922835],floors:11,storeyHeight:3.2,blankEdge:3,facade:'#e5e9e9',glass:'#2c405b',silver:'#cbd3d7'};
export const isPerbadanan=p=>p?.osm===PERBADANAN_TOWER.osm;
export const PERBADANAN_PLACE={type:'Feature',properties:{kind:'office',name:PERBADANAN_TOWER.name,osm:PERBADANAN_TOWER.osm,viewZoom:18.9,referenceFloors:11},geometry:{type:'Point',coordinates:PERBADANAN_TOWER.centre}};
export const PERBADANAN_FOOTPRINT=[[115.2409347,5.2793943],[115.2411121,5.2792418],[115.2409565,5.2790623],[115.2407789,5.279215],[115.2409347,5.2793943]];
export const PERBADANAN_OFFICE_FLOOR=9,PERBADANAN_OFFICE_ZOOM=19.4;
export function perbadananOfficeView(point,zoom){if(zoom<PERBADANAN_OFFICE_ZOOM||!point)return false;const r=PERBADANAN_FOOTPRINT;let inside=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
export const PERBADANAN_OFFICE_PLACE={type:'Feature',properties:{...PERBADANAN_PLACE.properties,name:'Pejabat Tingkat 9 · Menara Perbadanan Labuan',viewZoom:20,viewPitch:62,viewBearing:48},geometry:PERBADANAN_PLACE.geometry};
