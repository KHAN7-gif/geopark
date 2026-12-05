import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {AZAN_TRACKS,LABUAN_AZAN_API,chooseAzanTrack,dueAzan,labuanClockLabel,labuanDate,mountAnnurAzan,nextLabuanPrayer,parseWly02Schedule} from '../dist/annur-azan.mjs';
const payload={zone:'WLY02',prayerTime:[
 {date:'05-Dis-2026',imsak:'04:51:00',fajr:'05:01:00',syuruk:'06:14:00',dhuha:'06:39:00',dhuhr:'12:11:00',asr:'15:33:00',maghrib:'18:05:00',isha:'19:20:00'},
 {date:'06-Dis-2026',imsak:'04:52:00',fajr:'05:02:00',syuruk:'06:14:00',dhuha:'06:39:00',dhuhr:'12:12:00',asr:'15:33:00',maghrib:'18:06:00',isha:'19:20:00'},
]};
test('official WLY02 Malaysian locale timetable, with real UTC instants and five prayers only',()=>{
 const index=parseWly02Schedule(payload);
 const day=index.get('2026-12-05');
 assert.equal(labuanDate(new Date('2026-12-04T16:00:00Z')),'2026-12-05');
 assert.equal(day.length,5);
 assert.equal(day[0].key,'2026-12-05:fajr');
 assert.equal(day[0].at,Date.parse('2026-12-04T21:01:00Z'));
 assert.equal(day[3].at,Date.parse('2026-12-05T10:05:00Z'));
 assert.throws(()=>parseWly02Schedule({...payload,zone:'WLY01'}),/WLY02/);
 assert.throws(()=>parseWly02Schedule({...payload,prayerTime:[{...payload.prayerTime[0],date:'31-Jun-2026'}]}),/date/);
 assert.throws(()=>parseWly02Schedule({...payload,prayerTime:[{...payload.prayerTime[0],dhuhr:'not a prayer time'}]}),/time/);
 assert.throws(()=>parseWly02Schedule({...payload,prayerTime:[{...payload.prayerTime[0],dhuhr:'04:00:00'}]}),/order/);
});
test('never replay a past, already handled, or inactive entrance event',()=>{
 const day=parseWly02Schedule(payload).get('2026-12-05');
 const {at,key}=day[0];
 assert.equal(dueAzan(day,at-1),null);
 assert.equal(dueAzan(day,at+10000).key,key);
 assert.equal(dueAzan(day,at+45000),null);
 assert.equal(dueAzan(day,at+3,{activeSince:at+1}),null);
 assert.equal(dueAzan(day,at+3,{lastKey:key}),null);
});
test('Rawak only rotates ordinary versions; Subuh has its dedicated licensed file',()=>{
 assert.equal(chooseAzanTrack('isha','andrewler'),'andrewler');
 assert.equal(chooseAzanTrack('asr','random','andrewler',()=>0),'adam');
 assert.equal(chooseAzanTrack('maghrib','random','adam',()=>.99),'andrewler');
 assert.equal(chooseAzanTrack('fajr','andrewler'),'malmo');
 assert(readFileSync(new URL(AZAN_TRACKS.malmo.src)).length>200000);
 assert.equal(AZAN_TRACKS.malmo.license,'CC BY 3.0');
 assert.equal(chooseAzanTrack('maghrib','makkah'),'makkah');
 assert.equal(chooseAzanTrack('demo','makkah'),'makkah');
 assert.equal(chooseAzanTrack('fajr','makkah'),'malmo');
 assert.equal(AZAN_TRACKS.makkah.license,'CC BY 3.0');
 assert(readFileSync(new URL(AZAN_TRACKS.makkah.src)).length>500000);
});
test('mounted controller is silent before consent, triggers MYT time once, stops on concealment',async()=>{
 let hidden=false, timer,now=Date.parse('2026-12-05T04:10:45Z'),starts=0,stops=0,kindCalled=[],orbitEvents=[],returnEvents=[],lastNode;
 const registry=new Map(),doc={get hidden(){return hidden},createElement(tag){return new El(tag)},createTextNode(text){return text},addEventListener(name,fn){registry.set(name,fn)},removeEventListener(name){registry.delete(name)}};
 class El{
  constructor(tag){this.tag=tag;this.ownerDocument=doc;this.children=[];this.value='';this.hidden=false;this.attrs={};}
  append(...entries){this.children.push(...entries)}
  setAttribute(name,v){this.attrs[name]=v}
 }
 class FakeAudio{
  state='suspended';
  resume(){this.state='running';return Promise.resolve()}
  close(){this.state='closed';return Promise.resolve()}
  decodeAudioData(){return Promise.resolve({})}
  createBufferSource(){return lastNode={connect(){},disconnect(){},start(){starts++},stop(){stops++}}}
  createGain(){return {gain:{},connect(){},disconnect(){}}}
 }
 doc.defaultView={AudioContext:FakeAudio,setTimeout,clearTimeout,setInterval(fn){timer=fn;return 3},clearInterval(){timer=null}};
 const box=new El('section'),storage=new Map();
 const app=mountAnnurAzan(box,{clock:()=>now,onScheduledAzan:event=>orbitEvents.push(event.key),onScheduledEnd:event=>returnEvents.push(event.key),storage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},fetchFn:async url=>{
  if(url===LABUAN_AZAN_API){kindCalled.push('api');return {ok:true,json:async()=>payload}}
  kindCalled.push('audio');return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};
 }});
 await app.refresh();timer();
 assert.equal(starts,0);assert.deepEqual(orbitEvents,[]);assert.deepEqual(kindCalled,['api']);
 const toolbar=box.children.find(e=>e.className==='annur-azan-controls');
 await toolbar.children[0].onclick();assert.equal(starts,0);
 now=Date.parse('2026-12-05T04:11:04Z');timer();await new Promise(setImmediate);assert.equal(starts,1);
 timer();await new Promise(setImmediate);assert.equal(starts,1);assert.deepEqual(orbitEvents,['2026-12-05:dhuhr']);
 assert.deepEqual(returnEvents,[]);
 const naturalEnd=lastNode.onended;naturalEnd();naturalEnd();
 assert.deepEqual(returnEvents,['2026-12-05:dhuhr']);
 now=Date.parse('2026-12-05T07:33:02Z');timer();await new Promise(setImmediate);assert.equal(starts,2);
 const interruptedEnd=lastNode.onended;
 hidden=true;registry.get('visibilitychange')();assert.equal(stops,2);
 interruptedEnd();assert.deepEqual(returnEvents,['2026-12-05:dhuhr']);
 hidden=false;registry.get('visibilitychange')();assert.equal(starts,2);
 app.destroy();assert.equal(timer,null);
});
test('Panorama clock uses Labuan calendar and next prayer rolls over at night',()=>{
 const data=parseWly02Schedule(payload);
 const afterMidnight=new Date('2026-12-04T16:03:00Z');
 assert.match(labuanClockLabel(afterMidnight),/^00:03 MYT · 5 .*2026$/);
 const afterZohor=Date.parse('2026-12-05T04:14:00Z');
 assert.equal(nextLabuanPrayer(data,afterZohor).key,'2026-12-05:asr');
 assert.equal(nextLabuanPrayer(data,Date.parse('2026-12-05T13:00:00Z')).key,'2026-12-06:fajr');
 assert.equal(nextLabuanPrayer(data,Date.parse('2026-12-06T13:00:00Z')),null);
});
