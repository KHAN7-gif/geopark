import {surfacePixels} from './surface-textures.mjs?v=harrisons-20261209';
import {TOWN_LAYERS,addTownSquare} from './town-scene.mjs?v=harrisons-20261209';
import {ISLAND_PALETTES} from './terrain-visual.mjs?v=webgl2-20261224';
import {LAND_RINGS} from './marine-coast.mjs?v=harrisons-20261209';
export const GAME_MAP_LAYERS=['game-ocean','game-coastal-water','game-shallow-water','game-land','game-relief','game-road-edge','game-roads','game-asphalt','game-road-markings',...TOWN_LAYERS];
export function addGameWorld(map,roads){
 map.addSource('game-land',{type:'geojson',data:{type:'FeatureCollection',features:LAND_RINGS.map(ring=>({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[ring]}}))},attribution:'Land & roads © OpenStreetMap contributors (ODbL)'});
 map.addLayer({id:'game-ocean',type:'background',layout:{visibility:'none'},paint:{'background-color':ISLAND_PALETTES.day.ocean}},'base');
 // Bands trace the original shoreline only: visual shading, not surveyed bathymetry.
 const before=map.getLayer('labuan-green')?'labuan-green':'route-halo';
 for(const [id,colour,width]of [['game-coastal-water',ISLAND_PALETTES.day.coastal,16],['game-shallow-water',ISLAND_PALETTES.day.shallow,7]])map.addLayer({id,type:'line',source:'game-land',layout:{visibility:'none','line-join':'round','line-cap':'round'},paint:{'line-color':colour,'line-opacity':.85,'line-width':['interpolate',['linear'],['zoom'],9,2,12,width,16,width*1.8,19,width*2.3]}},before);
 map.addLayer({id:'game-land',type:'fill',source:'game-land',layout:{visibility:'none'},paint:{'fill-color':ISLAND_PALETTES.day.land,'fill-opacity':1}},map.getLayer('labuan-green')?'labuan-green':'route-halo');
 // Lay actual DEM hillshade OVER the land paint, below roads, vegetation and markers.
 map.addLayer({id:'game-relief',type:'hillshade',source:'elevation',layout:{visibility:'none'},paint:{'hillshade-shadow-color':ISLAND_PALETTES.day.shadow,'hillshade-highlight-color':ISLAND_PALETTES.day.highlight,'hillshade-accent-color':ISLAND_PALETTES.day.accent,'hillshade-exaggeration':.62,'hillshade-illumination-direction':315,'hillshade-illumination-anchor':'map'}},before);
 map.addSource('game-roads',{type:'geojson',data:roads});
 const width=extra=>['interpolate',['exponential',2],['zoom'],10,['*',['+',['get','width'],extra],.00658],20,['*',['+',['get','width'],extra],6.58]];
 map.addLayer({id:'game-road-edge',type:'line',source:'game-roads',layout:{visibility:'none','line-join':'round','line-cap':'round'},paint:{'line-color':'#d0c3a0','line-width':width(1.4)}},'route-halo');
 map.addLayer({id:'game-roads',type:'line',source:'game-roads',layout:{visibility:'none','line-join':'round','line-cap':'round'},paint:{'line-color':['case',['get','foot'],'#bba67a','#485255'],'line-width':width(0)}},'route-halo');
 // Grain is only applied to vehicular streets; footpaths retain their palette.
 {map.addImage?.('labuan-asphalt',surfacePixels('asphalt'),{pixelRatio:2});map.addLayer({id:'game-asphalt',type:'line',source:'game-roads',minzoom:17,filter:['==',['get','foot'],false],layout:{visibility:'none','line-join':'round','line-cap':'round'},paint:{'line-pattern':'labuan-asphalt','line-width':width(0)}},'route-halo')}
 map.addLayer({id:'game-road-markings',type:'line',source:'game-roads',minzoom:16,filter:['all',['==',['get','foot'],false],['>=',['get','width'],5.5]],layout:{visibility:'none','line-join':'round'},paint:{'line-color':'#f5ebba','line-width':['interpolate',['linear'],['zoom'],16,.7,20,2],'line-dasharray':[4,6],'line-opacity':.85}},'route-halo');
 addTownSquare(map);
}
export function paintGameWorld(map,id){
 const p=ISLAND_PALETTES[id]||ISLAND_PALETTES.day;
 for(const [layer,key,value]of [['game-land','fill-color',p.land],['game-ocean','background-color',p.ocean],['game-coastal-water','line-color',p.coastal],['game-shallow-water','line-color',p.shallow],['game-relief','hillshade-shadow-color',p.shadow],['game-relief','hillshade-highlight-color',p.highlight],['game-relief','hillshade-accent-color',p.accent],['game-relief','hillshade-exaggeration',id==='night'?.36:.62]])if(map.getLayer(layer))map.setPaintProperty?.(layer,key,value);
}
