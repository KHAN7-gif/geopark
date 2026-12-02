import {seaGrounds,seaDecks} from './sea-complex-layout.mjs?v=perbadanan-facades-20261202';
import {CLOCK_LAYOUT} from './clock-layout.mjs?v=perbadanan-facades-20261202';
import {PURUN_SITES,purunStructures,purunRect} from './purun-layout.mjs?v=perbadanan-facades-20261202';
export const PURUN_LAYERS=['purun-grounds','purun-buildings','purun-waterfront-decks'];
export function addPurunLayers(map){
 const grounds=PURUN_SITES.flatMap(site=>site.key==='sea'?seaGrounds():({type:'Feature',properties:{key:site.key,colour:['bowls','clock'].includes(site.key)?'#438c65':'#c7c6b7',night:['bowls','clock'].includes(site.key)?'#2d6550':'#617572'},geometry:site.key==='clock'?{type:'Polygon',coordinates:[purunRect(site,0,CLOCK_LAYOUT.grassCentre,CLOCK_LAYOUT.grassWidth,CLOCK_LAYOUT.grassDepth)]}:site.feature.geometry}));
 map.addSource('purun-grounds',{type:'geojson',data:{type:'FeatureCollection',features:grounds},attribution:'© OpenStreetMap contributors (ODbL); illustrative landmark models'});
 map.addLayer({id:'purun-grounds',type:'fill',source:'purun-grounds',minzoom:13,paint:{'fill-color':['get','colour'],'fill-opacity':1}},'route-halo');
 map.addSource('purun-waterfront',{type:'geojson',data:seaDecks(),attribution:'© OpenStreetMap contributors (ODbL)'});map.addLayer({id:'purun-waterfront-decks',type:'fill-extrusion',source:'purun-waterfront',minzoom:13.5,paint:{'fill-extrusion-color':['get','colour'],'fill-extrusion-height':['get','height'],'fill-extrusion-base':['get','base'],'fill-extrusion-opacity':1}});
 map.addSource('purun-buildings',{type:'geojson',data:purunStructures()});map.addLayer({id:'purun-buildings',type:'fill-extrusion',source:'purun-buildings',minzoom:13.5,paint:{'fill-extrusion-color':['get','colour'],'fill-extrusion-height':['get','height'],'fill-extrusion-base':0,'fill-extrusion-opacity':1}});
}
export function paintPurun(map,look){if(map.getLayer('purun-grounds'))map.moveLayer?.('purun-grounds','route-halo');for(const id of PURUN_LAYERS)if(map.getLayer(id))map.setPaintProperty?.(id,id==='purun-grounds'?'fill-color':'fill-extrusion-color',['get',look==='night'?'night':'colour'])}
