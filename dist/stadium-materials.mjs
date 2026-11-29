import * as THREE from './vendor/three.module.js';
// Neutral procedural detail preserves the painted colours and uses no downloads.
export function stadiumPixels(kind,size=64){
 const data=new Uint8Array(size*size*4);let seed=947;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=(seed>>>24)/255-.5;
  let value=kind==='turf'?228+noise*38:kind==='track'?232+noise*30:242+noise*6;
  if(kind==='roof')value-=x%8<1?28:x%8<2?10:0;
  const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=Math.round(value);data[i+3]=255;
 }return {data,width:size,height:size};
}
export function stadiumTexture(kind){const p=stadiumPixels(kind),t=new THREE.DataTexture(p.data,p.width,p.height);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
