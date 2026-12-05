// Anchor from the supplied map pin for the court at Jalan Tun Mustapha.
// Frontage follows the adjacent road; dimensions are visual estimates from photos.
export const SYARIAH_ANCHOR=Object.freeze([115.2481712,5.2842598]);
export const SYARIAH_BEARING=121;
export const SYARIAH_DIMENSIONS=Object.freeze({width:36,depth:34,height:19});
export const SYARIAH_PLACE=Object.freeze({
 type:'Feature',geometry:{type:'Point',coordinates:SYARIAH_ANCHOR},
 properties:{
  kind:'civic',osm:'reference/syariah-labuan',name:'Mahkamah Syariah WP Labuan',
  referenceModel:true,
  referenceDescription:'Bangunan Mahkamah Syariah Wilayah Persekutuan Labuan di Jalan Tun Mustapha, bersebelahan Masjid Jamek An-Nur. Fasad dan ukuran model ialah anggaran berdasarkan foto.',
  viewZoom:18.95,viewBearing:SYARIAH_BEARING,viewPitch:48,
 },
});
