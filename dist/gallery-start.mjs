import {SEA_SPINE} from './sea-complex-layout.mjs';

// Camera anchor on the existing complex model, not a surveyed gallery entrance.
export const GALLERY_START=Object.freeze({
 name:'Galeri Geopark Labuan',
 centre:Object.freeze([...SEA_SPINE.centre]),
 zoom:19.1,bearing:114,pitch:58,zoom2D:17,
 officialURL:'https://labuangeopark.com/contact'
});

export function shouldOpenGallery({gameHome,journey,namedPreview}){
 return Boolean(gameHome&&!journey&&!namedPreview);
}

export function locationCoordinates(lat,lng){
 if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return '';
 return `${Math.abs(lat).toFixed(6)}° ${lat<0?'S':'U'} · ${Math.abs(lng).toFixed(6)}° ${lng<0?'B':'T'}`;
}
