// Reference track proportions for the architectural illustration: 400 m along
// lane one's 0.30 m measurement line, with eight 1.22 m lanes.
const radius=36.5,halfStraight=(400-2*Math.PI*(radius+.3))/4;
export const STADIUM_TRACK={radius,halfStraight,laneWidth:1.22,lanes:8,finish:-halfStraight,start:100-halfStraight,runout:8,runup:6};
// The 0.1 m overlap joins both wings to the main stand's +/-52 m slab edges.
export const STADIUM_WINGS=[{centre:-77.9,length:52,blocks:4,colours:['red','red','blue','yellow']},{centre:64.9,length:26,blocks:2,colours:['blue','blue']}];
export const SPRINT_LANES=Array.from({length:8},(_,i)=>({number:i+1,offset:(i+.5)*1.22}));
