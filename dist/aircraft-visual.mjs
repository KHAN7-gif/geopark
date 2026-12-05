import * as THREE from './vendor/three.module.js';

export const AIRCRAFT_PAINT={
 A320:{label:'airasia.com',base:'#d3212e',ink:'#fffafa',accent:'#ffffff',tail:'#d5182b'},
 B738:{label:'malaysia',base:'#f5f5f3',ink:'#173d72',accent:'#215184',tail:'#ffffff'},
 AT76:{label:'AirBorneo',base:'#faf9f5',ink:'#8c292c',accent:'#b38542',tail:'#f4f2ed'},
};
const TYPES={
 A320:{length:37,span:34,r:1.96,wingY:-.45,tailY:1.1,tailH:6.7,jet:true},
 B738:{length:39.5,span:35.8,r:1.88,wingY:-.58,tailY:1.12,tailH:6.5,jet:true},
 AT76:{length:27.2,span:27.1,r:1.43,wingY:1.22,tailY:4.9,tailH:5.4,jet:false},
};
function textureFor(type,document){
 const c=document?.createElement?.('canvas');if(!c)return null;c.width=1024;c.height=256;const ctx=c.getContext('2d');if(!ctx)return null;
 const W=c.width,H=c.height,paint=AIRCRAFT_PAINT[type];
 ctx.fillStyle=paint.base;ctx.fillRect(0,0,W,H);
 if(type==='A320'){
  ctx.fillStyle='#f6f4ef';ctx.fillRect(845,0,179,H);
  ctx.beginPath();ctx.moveTo(160,0);ctx.lineTo(402,0);ctx.lineTo(346,128);ctx.lineTo(402,256);ctx.lineTo(160,256);ctx.fill();
 }
 for(const sign of [-1,1]){
  const y=sign===1?64:192;
  const stripe=(offset,width,colour,curve)=>{ctx.beginPath();ctx.lineWidth=width;ctx.strokeStyle=colour;for(let x=0;x<=W;x+=8){const lift=curve(x),v=y+sign*(offset+lift);if(x===0)ctx.moveTo(x,v);else ctx.lineTo(x,v);}ctx.stroke();};
  if(type==='B738'){const lift=x=>-10*Math.pow(Math.max(0,1-x/320),2);stripe(12,8,'#d83234',lift);stripe(21,7,'#183d78',lift);}
  if(type==='AT76'){const lift=x=>-42*Math.pow(Math.max(0,1-x/410),2);stripe(17,5,'#9b2028',lift);stripe(24,5,'#d7a358',lift);stripe(31,3,'#2b2930',lift);}
  // Labels face outward on both sides while the window line follows the fuselage.
  const mirror=sign===1;
  ctx.save();if(mirror){ctx.translate(W,0);ctx.scale(-1,1);}
  ctx.font=type==='A320'?'italic 900 34px sans-serif':type==='B738'?'italic 900 28px sans-serif':'bold 28px Georgia, serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=paint.ink;
  if(sign<0){ctx.translate(0,2*(y+20));ctx.scale(1,-1);}
  ctx.fillText(paint.label,mirror?365:659,y-sign*20);
  ctx.restore();
  ctx.fillStyle='#334754';for(let x=222;x<823;x+=17)ctx.fillRect(x,y-sign*2-2,6,5);
 }
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 return tex;
}
export function buildAircraftVisual(type,{document=globalThis.document}={}){
 const spec=TYPES[type];if(!spec)throw Error('Unknown aircraft type');
 const paint=AIRCRAFT_PAINT[type],root=new THREE.Group();root.name=type;
 const tex=textureFor(type,document);
 const mat=(color,more={})=>new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide,...more});
 const fuselage=mat(tex?'#ffffff':paint.base,{map:tex}),wing=mat('#bec8cc'),dark=mat('#263743'),tyre=mat('#232526'),nose=mat('#e8ebed'),tail=mat(paint.tail),accent=mat(paint.accent);
 const stripes=[mat('#bb2631'),mat(type==='AT76'?'#d3a262':'#244879'),mat('#27282d')];
 function mesh(g,m,x=0,y=0,z=0,to=root){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);to.add(o);return o;}
 function surface(m,vertices,indices=[0,1,2,0,2,3],to=root){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));g.setIndex(indices);g.computeVertexNormals();return mesh(g,m,0,0,0,to);}
 const len=spec.length;
 const radial=[[-.5,.06],[-.46,.20],[-.39,.5],[-.30,.82],[-.23,.97],[.25,1],[.36,.98],[.415,.87],[.46,.62],[.49,.33],[.5,.06]];
 const N=24,verts=[],uv=[],idx=[];
 for(const [p,r]of radial)for(let j=0;j<=N;j++){
  const t=j/N*Math.PI*2;verts.push(Math.sin(t)*r*spec.r,Math.cos(t)*r*spec.r,p*len);uv.push(p+.5,1-j/N);
 }
 for(let i=0;i<radial.length-1;i++)for(let j=0;j<N;j++){
  const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1);
 }
 const body=new THREE.BufferGeometry();body.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));body.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));body.setIndex(idx);body.computeVertexNormals();mesh(body,fuselage).name='fuselage';
 // Two raised cockpit glazing panels and tinted cabin windows baked onto the curved body.
 for(const sign of [-1,1])surface(dark,[[.43*sign,spec.r*.60,len*.473],[1.02*sign,spec.r*.54,len*.445],[1.19*sign,spec.r*.24,len*.444],[.54*sign,spec.r*.30,len*.479]]);
 const gear=new THREE.Group(),props=[];gear.name='landing-gear';root.add(gear);
 const wheelAt=(x,y,z)=>{const leg=mesh(new THREE.CylinderGeometry(.055,.065,.9,7),wing,x,y+.47,z,gear);leg.rotation.z=x*.11;
  const wheel=mesh(new THREE.CylinderGeometry(.31,.31,.23,12),tyre,x,y,z,gear);wheel.rotation.z=Math.PI/2;};
 wheelAt(0,-2.22,len*.35);
 for(const sign of [-1,1]){
  const span=spec.span/2,xs=sign*span,rootX=sign*spec.r*.7,y=spec.wingY;
  surface(wing,[[rootX,y,len*.105],[xs,y+.72,-len*.066],[xs,y+.70,-len*.132],[rootX,y,-len*.14]]).name='main-wing';
  surface(wing,[[0,spec.tailY,-len*.30],[5.45*sign,spec.tailY+.24,-len*.396],[5.35*sign,spec.tailY+.18,-len*.455],[0,spec.tailY,-len*.45]]);
  if(spec.jet)surface(accent,[[xs,y+.7,-len*.066],[xs+sign*.56,y+1.79,-len*.10],[xs+sign*.46,y+1.66,-len*.137],[xs,y+.67,-len*.132]]);
  const ex=sign*(spec.jet?6.15:5.3),ez=spec.jet?len*.04:len*.12,ey=spec.jet?-1.07:1.16,er=spec.jet?.91:.60;
  const engine=mesh(new THREE.CylinderGeometry(er,.79*er,spec.jet?4.1:3.1,14),nose,ex,ey,ez);engine.rotation.x=Math.PI/2;
  mesh(new THREE.CircleGeometry(er*.81,14),dark,ex,ey,ez+(spec.jet?2.06:1.56));
  if(!spec.jet){
   const hub=new THREE.Group();hub.name='propeller';hub.position.set(ex,ey,ez+1.78);root.add(hub);props.push(hub);
   mesh(new THREE.SphereGeometry(.23,8,6),nose,0,0,0,hub);
   for(let i=0;i<6;i++){const blade=mesh(new THREE.BoxGeometry(.145,1.05,.10),dark,0,0,0,hub),a=i*Math.PI/3;blade.position.set(Math.sin(a)*.67,Math.cos(a)*.67,0);blade.rotation.z=-a;}
  }
  wheelAt(sign*(spec.jet?2.15:1.62),-2.22,-len*.072);
  const lamp=new THREE.MeshBasicMaterial({color:sign<0?0xff4047:0x3eff87});mesh(new THREE.SphereGeometry(.22,8,6),lamp,xs, y+.66,-len*.1);
 }
 const fz=len,top=spec.tailH;
 surface(tail,[[0,1,-fz*.30],[0,top,-fz*.442],[0,top-.15,-fz*.49],[0,1,-fz*.491]]).name='tail-fin';
 if(type==='B738'||type==='AT76')for(const sign of [-1,1]){
  const x=.023*sign;
  surface(stripes[0],[[x,top*.63,-fz*.36],[x,top*.8,-fz*.432],[x,top*.70,-fz*.489],[x,top*.56,-fz*.489]]);
  surface(stripes[1],[[x,top*.45,-fz*.34],[x,top*.62,-fz*.394],[x,top*.55,-fz*.49],[x,top*.37,-fz*.49]]);
  if(type==='AT76')surface(stripes[2],[[x,top*.29,-fz*.35],[x,top*.42,-fz*.392],[x,top*.36,-fz*.49],[x,top*.20,-fz*.49]]);
 }
 root.scale.setScalar(1.24);root.visible=false;
 return {root,gear,props};
}
