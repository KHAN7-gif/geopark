// User-requested visual policy. Original OSM heights/tags remain in the snapshot.
export const TOWN_STOREYS=2,TOWN_STOREY_HEIGHT=3.2;
export const TOWN_HEIGHT_EXCEPTIONS={
 'way/1412136971':'Menara Perbadanan Labuan',
 'way/305215752':'Beta Service Apartment',
 'way/675118230':'Alpha Apartment',
 'way/221570853':'Hotel AIFA',
 'way/221227686':'Public Bank / PERKESO'
};
export function isTownHeightException(p={}){return Object.hasOwn(TOWN_HEIGHT_EXCEPTIONS,p.osm)}
export function townTwoStoreys(p={}){return p.inTown===true&&!isTownHeightException(p)}
