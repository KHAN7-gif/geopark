// Reference track proportions for the architectural illustration: 400 m along
// lane one's 0.30 m measurement line, with eight 1.22 m lanes.
const radius=36.5,halfStraight=(400-2*Math.PI*(radius+.3))/4;
export const STADIUM_TRACK={radius,halfStraight,laneWidth:1.22,lanes:8,finish:-halfStraight,start:110-halfStraight,start100:100-halfStraight,runout:8,runup:12,labelOffset:5};
// The 0.1 m overlap joins both wings to the main stand's +/-52 m slab edges.
export const STADIUM_WINGS=[{centre:-77.9,length:52,blocks:4,colours:['red','red','blue','yellow']},{centre:64.9,length:26,blocks:2,colours:['blue','blue']}];
export const SPRINT_LANES=Array.from({length:8},(_,i)=>({number:i+1,offset:(i+.5)*1.22}));
export function trackLanePoints(radius){const ring=[],h=STADIUM_TRACK.halfStraight;for(let i=0;i<=128;i++){const a=i*Math.PI/128;ring.push([Math.cos(a)*radius,h+Math.sin(a)*radius])}for(let i=0;i<=128;i++){const a=Math.PI+i*Math.PI/128;ring.push([Math.cos(a)*radius,-h+Math.sin(a)*radius])}return [...ring,ring[0]]}
// Partition at the sprint junction while retaining every part of the curve.
export function sprintJunctionSegments(a,b){
 const t=STADIUM_TRACK,x0=-t.radius-t.lanes*t.laneWidth,x1=-t.radius,z0=t.finish-t.runout,z1=t.start+t.runup,dx=b[0]-a[0],dz=b[1]-a[1],cuts=[0,1];
 if(dx)for(const x of [x0,x1]){const u=(x-a[0])/dx;if(u>0&&u<1)cuts.push(u)}if(dz)for(const z of [z0,z1]){const u=(z-a[1])/dz;if(u>0&&u<1)cuts.push(u)}cuts.sort((a,b)=>a-b);const at=u=>[a[0]+u*dx,a[1]+u*dz],segments=[];
 for(let i=1;i<cuts.length;i++){const p=at((cuts[i-1]+cuts[i])/2),junction=p[0]>=x0-1e-8&&p[0]<=x1+1e-8&&p[1]>=z0-1e-8&&p[1]<=z1+1e-8;if(cuts[i]-cuts[i-1]>1e-9)segments.push({a:at(cuts[i-1]),b:at(cuts[i]),junction})}return segments;
}
export function outsideSprintSegments(a,b){return sprintJunctionSegments(a,b).filter(s=>!s.junction).map(s=>[s.a,s.b])}
