// WebGL2 is required for MapLibre + Three.js 3D; the existing Leaflet view is the fallback.
export const WEBGL2_CONTEXT=Object.freeze({contextType:'webgl2',antialias:true,powerPreference:'high-performance'});
// Exaggerate actual DEM only at island overview. Return to geographic scale near buildings,
// runway, and walkable locations so existing landmark and avatar placement is unchanged.
export function terrainExaggeration(zoom){
 const z=Number.isFinite(zoom)?zoom:16;
 return Math.round(Math.max(1,Math.min(2.75,1+(15.5-z)*.44))*4)/4;
}
export const ISLAND_PALETTES=Object.freeze({
 day:{land:'#89b975',ocean:'#247d9b',coastal:'#3aafaf',shallow:'#77d9c5',shadow:'#283f35',highlight:'#f4efbd',accent:'#4e694a'},
 dusk:{land:'#91aa68',ocean:'#326e83',coastal:'#459aab',shallow:'#7bc7b8',shadow:'#374136',highlight:'#f4d9a0',accent:'#4e6845'},
 night:{land:'#456754',ocean:'#183d59',coastal:'#205f78',shallow:'#438f98',shadow:'#132c30',highlight:'#9ab7a3',accent:'#2d4942'}
});
