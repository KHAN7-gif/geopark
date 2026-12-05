export const ANNUR_OSM='way/121868067';
export const ANNUR_PLACE={type:'Feature',properties:{kind:'worship',name:'Masjid Jamek An-Nur',osm:ANNUR_OSM,viewZoom:18.5},geometry:{type:'Point',coordinates:[115.24771343,5.28350116]}};
export const ANNUR_LIGHTS={green:0x27e765,cyan:0x21dce8,blue:0x3757ff,red:0xff302b};

// Local u runs from the rounded road-facing frontage to the rear extension.
// Coordinates stay on the existing site; these photo-based offsets are illustrative.
export const ANNUR_AXIS=Object.freeze([.93,.368]);
export const ANNUR_MINARETS=Object.freeze([-28,28].map(v=>Object.freeze({u:15.5,v})));
export const ANNUR_VIEWS=Object.freeze({
 front:Object.freeze({bearing:112,pitch:57,zoom:18.55}),
 rear:Object.freeze({bearing:292,pitch:57,zoom:18.55}),
 side:Object.freeze({bearing:202,pitch:56,zoom:18.55}),
});
