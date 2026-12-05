import assert from 'node:assert/strict';
import {test} from 'node:test';
import {airportCameraFrame,createFlightClock,DEMO_DURATION,flightDemoPose,LABUAN_FLIGHT_RUNWAY,runwayAt,runwayElevation,runwayGraphic,SIM_AIRLINES} from '../dist/panorama-flights.mjs';
import {panoramaFrame} from '../dist/pl-panorama.mjs';
test('the on-demand airport demo does not produce traffic before opt-in or after it ends',()=>{
 let now=1000;
 const c=createFlightClock({now:()=>now});
 assert.equal(c.frame(),null);
 assert.equal(c.start('unknown'),false);
 assert(c.start('departure',2));
 assert.equal(c.frame().aircraft,'AT76');
 now+=15000;assert.equal(c.frame().phase,'Berlepas');
 now+=DEMO_DURATION*1000;assert.equal(c.frame(),null);
 c.start('arrival',1);assert.equal(c.frame().aircraft,'B738');
 c.stop();assert.equal(c.frame(),null);
});
test('landing and takeoff share the real runway geometry but have distinct simulated trajectories',()=>{
 const [a,b]=LABUAN_FLIGHT_RUNWAY;
 assert.deepEqual(runwayAt(0),a);assert.deepEqual(runwayAt(1),b);
 const surface=runwayGraphic().features[0].geometry.coordinates[0];assert.deepEqual(surface[0],surface.at(-1));
 const arrival=flightDemoPose('arrival',15),depart=flightDemoPose('departure',28,SIM_AIRLINES[2]);
 assert(arrival.p>0&&arrival.p<1&&arrival.height===3.2);
 assert(depart.p>1&&depart.height>100);
 assert.equal(runwayElevation(0),30.5);
 const camera=airportCameraFrame(depart);
 assert.deepEqual(camera.to,depart.coordinates);assert(camera.fromAltitude-camera.toAltitude>60);
 assert.deepEqual(panoramaFrame('airport',{lens:38,bearing:0,tilt:0},0,depart),camera);
});
