// Decorative 2D map styles using existing bundled OpenStreetMap geometry.
// Coastlines, roads and building footprints are not reconstructed by hand.
const styles={
 land:{fillColor:'#d8dfc3',fillOpacity:1,color:'#7b9d91',weight:1.3,opacity:1},
 green:{fillColor:'#9dbe91',fillOpacity:.8,color:'#8aaf80',weight:.4,opacity:.75},
 building:{fillColor:'#acb1a0',fillOpacity:.85,color:'#929a8c',weight:.35,opacity:.6},
 primary:{color:'#fff9e6',weight:2.8,opacity:1},
 secondary:{color:'#fffdf1',weight:2,opacity:.95},
 minor:{color:'#f8f6e7',weight:1.2,opacity:.9},
 detail:{color:'#f4f1e1',weight:.75,opacity:.75}
};
export function atlasStyle(feature,zoom=12){
 const kind=feature?.properties?.kind, base=styles[kind];
 if(!base)return {opacity:0,fillOpacity:0};
 if(['primary','secondary','minor','detail'].includes(kind))return {...base,weight:base.weight*(zoom>=15?1.65:1),lineCap:'round',lineJoin:'round'};
 return {...base};
}
export function atlasVisible(kind,z){return kind==='building'?z>=15:kind==='detail'?z>=15:kind==='minor'?z>=13:true}
export function initial2DMode({request='',saved='',namedPreview=false}={}){return request==='2d'||(request!=='3d'&&!namedPreview&&saved==='2d')}

// The local map works without fetching external tiles; road mode remains selectable.
export function atlasFeatures(shore,roads,environment){
 const rings=shore.features.find(f=>f.geometry.type==='Polygon'&&f.properties.kind==='sea').geometry.coordinates.slice(1);
 const land=rings.map(ring=>({type:'Feature',properties:{kind:'land'},geometry:{type:'Polygon',coordinates:[ring]}}));
 const coords=rings.flat();
 const bounds=[Math.min(...coords.map(c=>c[0])),Math.min(...coords.map(c=>c[1])),Math.max(...coords.map(c=>c[0])),Math.max(...coords.map(c=>c[1]))];
 const inIslandExtent=c=>c[0]>=bounds[0]-.001&&c[0]<=bounds[2]+.001&&c[1]>=bounds[1]-.001&&c[1]<=bounds[3]+.001;
 // The snapshot only closes Labuan island outlines; omit mainland roads outside those outlines.
 const streets=roads.features.filter(f=>f.geometry.coordinates.every(inIslandExtent)).map(f=>{
  const h=f.properties.highway,kind=h.startsWith('primary')?'primary':h.startsWith('secondary')||h.startsWith('tertiary')?'secondary':['unclassified','residential'].includes(h)?'minor':'detail';
  return {...f,properties:{kind}};
 });
 return [...land,...environment.features.filter(f=>['green','building'].includes(f.properties.kind)),...streets];
}
export async function createAtlas2D(L,map,{fetcher=fetch}={}){
 const urls=['shoreline','game-roads','labuan'].map(file=>'environment/'+file+'.geojson');
 const data=await Promise.all(urls.map(async url=>{const res=await fetcher(url);if(!res.ok)throw Error('Atlas unavailable');return res.json()}));
 const features=atlasFeatures(...data);
 const group=L.layerGroup(), layers=new Map();
 // Lower z-index pane keeps the entire base map behind routes and mission overlays.
 const pane=map.createPane('atlas-base');pane.style.zIndex='250';pane.style.pointerEvents='none';
 for(const kind of ['land','green','building','primary','secondary','minor','detail']){
  const layer=L.geoJSON({type:'FeatureCollection',features:features.filter(f=>f.properties.kind===kind)},{pane:'atlas-base',renderer:L.canvas({pane:'atlas-base',padding:.25}),interactive:false,style:f=>atlasStyle(f,map.getZoom())});
  layers.set(kind,layer);
 }
 const update=()=>{const z=map.getZoom();for(const [kind,layer] of layers){
  if(atlasVisible(kind,z)){if(!group.hasLayer(layer))group.addLayer(layer);layer.setStyle(f=>atlasStyle(f,z))}
  else if(group.hasLayer(layer))group.removeLayer(layer);
 }};
 group.on('add',()=>{map.on('zoomend',update);update()});
 group.on('remove',()=>map.off('zoomend',update));
 return group;
}
