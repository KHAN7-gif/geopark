import {birdparkContains} from './birdpark-layout.mjs?v=perbadanan-facades-20261202';
// Labuan uses UTC+08:00 throughout the year. Opening hours are independent of
// the selected visual lighting preset, animation clock and journey time.
export function birdparkOpenAt(now=Date.now()){if(!Number.isFinite(now))return false;const minutes=((Math.floor(now/60000)+480)%1440+1440)%1440;return minutes>=420&&minutes<1080}
export function birdparkAllowsActivity(point,now=Date.now()){return birdparkOpenAt(now)||!birdparkContains(point)}
