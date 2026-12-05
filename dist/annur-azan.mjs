const MONTHS={jan:1,feb:2,mac:3,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,ogo:8,aug:8,sep:9,okt:10,oct:10,nov:11,dis:12,dec:12};
const TIME=/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
const TZ='Asia/Kuching';
const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
const mytFormat=new Intl.DateTimeFormat('ms-MY',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const clockFormat=new Intl.DateTimeFormat('ms-MY',{timeZone:TZ,day:'numeric',month:'short',year:'numeric'});
export function labuanClockLabel(now=new Date()){
 return mytFormat.format(now)+' MYT · '+clockFormat.format(now);
}
export function nextLabuanPrayer(data,now){
 const day=labuanDate(new Date(now)),today=data.get(day);
 if(!today)return null;
 const next=today.find(e=>e.at>now);
 if(next)return next;
 const tomorrow=labuanDate(new Date(now+86400000));
 return data.get(tomorrow)?.[0]??null;
}
const CACHE='jelajah-labuan-azan-jakim-wly02-v1', PREF='jelajah-labuan-azan-pref-v1', PLAYED='jelajah-labuan-azan-played-v1';
const FRESH_MS=24*60*60*1000, RETRY_MS=10*60*1000, WINDOW_MS=45*1000;
export const LABUAN_AZAN_API='https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&period=month&zone=WLY02';
export const LABUAN_AZAN_SOURCE='https://www.e-solat.gov.my/portalassets/www2/solat.php?kod=WLY02&lang=BM';
export const AZAN_PRAYERS={fajr:'Subuh',dhuhr:'Zohor',asr:'Asar',maghrib:'Maghrib',isha:'Isyak'};
export const AZAN_TRACKS={
 andrewler:{label:'Rakaman 1 · Andrewler',src:'https://upload.wikimedia.org/wikipedia/commons/transcoded/8/86/Azan.ogg/Azan.ogg.mp3',credit:'Azan.ogg oleh Andrewler',source:'https://commons.wikimedia.org/wiki/File:Azan.ogg',license:'CC BY-SA 4.0',licenseURL:'https://creativecommons.org/licenses/by-sa/4.0/',change:'MP3 transkod Wikimedia; kandungan rakaman tidak disunting.'},
 adam:{label:'Rakaman 2 · Adam-synagda',src:'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b0/Beautiful_adhan.ogg/Beautiful_adhan.ogg.mp3',credit:'Beautiful adhan.ogg oleh Adam-synagda',source:'https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg',license:'CC0 1.0',licenseURL:'https://creativecommons.org/publicdomain/zero/1.0/',change:'MP3 transkod Wikimedia; kandungan rakaman tidak disunting.'},
 makkah:{label:'Masjidil Haram · Makkah',src:new URL('./audio/azan-masjidil-haram.mp3',import.meta.url).href,credit:'Rakaman azan Masjidil Haram (2013) oleh Seyfula Islam',source:'https://commons.wikimedia.org/wiki/File:Adhan,_Great_Mosque_of_Mecca_-_Jan_21,_2013.webm',license:'CC BY 3.0',licenseURL:'https://creativecommons.org/licenses/by/3.0/',change:'Audio diekstrak dan ditukar kepada MP3 mono 24 kbps tanpa memotong rakaman. Identiti muazin tidak disahkan.'},
 malmo:{label:'Rakaman Subuh · Besim Azemi',src:new URL('./audio/azan-subuh-malmo.mp3',import.meta.url).href,credit:'Eid al-Fitr Fajr azan at Malmö Mosque oleh Islamic Center Malmö (Besim Azemi)',source:'https://commons.wikimedia.org/wiki/File:Eid_al-Fitr_Fajr_azan_at_Malm%C3%B6_Mosque_-_19_August_2012.webm',license:'CC BY 3.0',licenseURL:'https://creativecommons.org/licenses/by/3.0/',change:'Audio sahaja, ditukar kepada MP3 mono 24 kbps tanpa suntingan kandungan.'},
};
const STANDARD=['andrewler','adam'];
const SELECTABLE=[...STANDARD,'makkah'];
function parsedDay(value){
 if(typeof value!=='string')return null;
 const m=value.match(/^(\d{2})-([A-Za-z]+)-(\d{4})$/);
 if(!m||!Object.hasOwn(MONTHS,m[2].toLowerCase()))return null;
 const [,date,month,year]=m,mo=String(MONTHS[month.toLowerCase()]).padStart(2,'0');
 const day=year+'-'+mo+'-'+date, utc=new Date(day+'T00:00:00Z');
 if(!Number.isFinite(+utc)||utc.toISOString().slice(0,10)!==day)return null;
 return day;
}
export function labuanDate(now=new Date()){
 const p=Object.fromEntries(dayFormat.formatToParts(now).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day].join('-');
}
export function parseWly02Schedule(payload){
 if(payload?.zone!=='WLY02'||!Array.isArray(payload.prayerTime))throw Error('Invalid WLY02 response');
 const days=new Map();
 for(const row of payload.prayerTime){
  const day=parsedDay(row?.date);
  if(!day||days.has(day))throw Error('Invalid WLY02 date');
  const times=Object.entries(AZAN_PRAYERS).map(([prayer,label])=>{
   const time=row[prayer];
   if(typeof time!=='string'||!TIME.test(time))throw Error('Invalid WLY02 time');
   const at=Date.parse(day+'T'+(time.length===5?time+':00':time)+'+08:00');
   return {key:day+':'+prayer,day,prayer,label,at};
  });
  if(times.some((event,i)=>i&&event.at<=times[i-1].at))throw Error('Invalid WLY02 prayer order');
  days.set(day,times);
 }
 if(!days.size)throw Error('No WLY02 dates');
 return days;
}
export function dueAzan(events,now,{activeSince=0,lastKey='',windowMs=WINDOW_MS}={}){
 return events.find(event=>event.key!==lastKey&&event.at>=activeSince&&now>=event.at&&now-event.at<windowMs)||null;
}
export function chooseAzanTrack(prayer,selection='random',previous='',random=Math.random){
 if(prayer==='fajr')return 'malmo';
 if(SELECTABLE.includes(selection))return selection;
 const options=STANDARD.filter(id=>id!==previous);
 return options[Math.min(options.length-1,Math.max(0,Math.floor(random()*options.length)))];
}
function link(doc,text,href){
 const a=doc.createElement('a');a.textContent=text;a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
export function mountAnnurAzan(root,{storage=globalThis.localStorage,audible=()=>true,enableSound=null,clockDisplay=null,nextDisplay=null,demoAt=null,onScheduledAzan=()=>{},onScheduledEnd=()=>{},onPreviewOrbit=null,fetchFn=globalThis.fetch.bind(globalThis),clock=Date.now}={}){
 if(!root)return null;
 const doc=root.ownerDocument,win=doc.defaultView;
 const put=(tag,text,parent=root)=>{const e=doc.createElement(tag);if(text)e.textContent=text;parent.append(e);return e;};
 const get=key=>{try{return storage?.getItem(key)}catch{return null}};
 const set=(key,value)=>{try{storage?.setItem(key,value)}catch{}};
 let context=null,release=null,lastTrack='',lastKey='',armed=false,activeSince=clock(),generation=0;
 let data=new Map(),source='memuatkan',lastAttempt=0,savedAt=0,fetching=null,current=null,disposed=false;
 let demoDue=null;
 const bufferCache=new Map();
 put('h3','Azan Masjid An-Nur');
 put('p','Simulasi azan mengikut jadual Labuan (WLY02). Bukan siaran langsung masjid. Apabila azan automatik bermula, kamera beralih ke Masjid An-Nur dan kembali ke Menara PL selepas azan selesai. Laman mesti terbuka dan aktif.');
 const status=put('p','Memuatkan waktu solat Labuan…');status.setAttribute('aria-live','polite');
 const todayList=put('p','');todayList.hidden=true;
 const toolbar=put('div','');toolbar.className='annur-azan-controls';
 const toggle=put('button','Aktifkan azan automatik',toolbar);toggle.type='button';toggle.setAttribute('aria-pressed','false');
 const sample=put('button','Dengar contoh azan',toolbar);sample.type='button';
 if(onPreviewOrbit){const orbit=put('button','Cuba kamera Orbit',toolbar);orbit.type='button';orbit.onclick=onPreviewOrbit;}
 const demo=Number.isFinite(demoAt)?put('button','',toolbar):null;
 if(demo){
  demo.type='button';
  demo.onclick=async()=>{
   if(demoDue!==null){demoDue=null;render();return;}
   if(!audible()){message('Hidupkan bunyi untuk menjalankan ujian.');return;}
   try{await unlock();}
   catch{message('Bunyi tidak dibenarkan. Tekan butang ujian sekali lagi.');return;}
   const now=clock();
   demoDue=demoAt>now+1000?demoAt:now+10000;
   const id=chooseAzanTrack('demo',choice.value,lastTrack);
   void buffer(context,id).catch(()=>{});
   render();
  };
 }
 const stop=put('button','Henti audio',toolbar);stop.type='button';stop.hidden=true;
 const label=put('label','Pilihan rakaman (Subuh kekal berasingan) ',toolbar),choice=put('select','',label);choice.setAttribute('aria-label','Pilihan rakaman azan');
 for(const [value,name]of [['random','Rawak'],...SELECTABLE.map(id=>[id,AZAN_TRACKS[id].label])]){const option=put('option',name,choice);option.value=value;}
 const detailsClock=put('p','');
 const activation=put('p','');activation.setAttribute('aria-live','polite');
 const soundButton=enableSound?put('button','Hidupkan bunyi',toolbar):null;
 if(soundButton){soundButton.type='button';soundButton.onclick=()=>{enableSound();render();};}
 const retry=put('button','Muat semula jadual',toolbar);retry.type='button';retry.onclick=()=>void refresh(true);
 const saved=get(PREF);choice.value=SELECTABLE.includes(saved)?saved:'random';
 choice.onchange=()=>{set(PREF,choice.value);if(armed)primeTracks()};
 const foot=put('p','Waktu: ');foot.append(link(doc,'e-Solat JAKIM · Labuan',LABUAN_AZAN_SOURCE));
 const credits=put('details','');put('summary','Sumber dan lesen audio',credits);
 for(const t of Object.values(AZAN_TRACKS)){
  const row=put('p','',credits);row.append(link(doc,t.credit,t.source),doc.createTextNode(' · '),link(doc,t.license,t.licenseURL),doc.createTextNode('. '+t.change));
 }
 function message(text){if(status.textContent!==text)status.textContent=text;}
 function render(){
  const now=clock(),date=new Date(now),day=labuanDate(date),today=data.get(day);
  const next=nextLabuanPrayer(data,now);
  const nextLabel=next?next.label+' '+mytFormat.format(next.at)+(next.day!==day?' esok':''):'Jadual solat · Tetapan';
  const clockLabel=labuanClockLabel(date);
  if(clockDisplay&&clockDisplay.textContent!==clockLabel){clockDisplay.textContent=clockLabel;clockDisplay.setAttribute('datetime',date.toISOString());}
  if(nextDisplay&&nextDisplay.textContent!==nextLabel)nextDisplay.textContent=nextLabel;
  if(detailsClock.textContent!==clockLabel)detailsClock.textContent=clockLabel;
  const soundOn=audible(),needsGesture=armed&&context?.state!=='running';
  toggle.textContent=needsGesture?'Sambung azan automatik':armed?'Nyahaktif azan automatik':'Aktifkan azan automatik';
  if(soundButton)soundButton.hidden=soundOn;
  const state=!armed?'Azan automatik belum diaktifkan untuk sesi ini.':!soundOn?'Azan automatik dihidupkan, tetapi bunyi disenyapkan.':needsGesture?'Audio dijeda oleh pelayar. Tekan Sambung azan automatik.':'Azan automatik aktif. Biarkan halaman ini terbuka di skrin.';
  if(activation.textContent!==state)activation.textContent=state;
  if(demo){
   demo.textContent=demoDue!==null?'Batal ujian azan':demoAt>now+1000?'Uji azan '+mytFormat.format(demoAt)+' MYT':'Uji azan dalam 10 saat';
   if(demoDue!==null&&!current){message('Ujian sahaja · '+mytFormat.format(demoDue)+' MYT. Biarkan halaman terbuka.');return;}
  }
  if(current)return;
  if(!today){todayList.hidden=true;message(source==='memuatkan'?'Memuatkan waktu solat Labuan…':'Jadual Labuan belum tersedia. Azan automatik tidak dimainkan tanpa jadual.');return;}
  todayList.hidden=false;todayList.textContent=today.map(e=>e.label+' '+mytFormat.format(e.at)).join(' · ')+' MYT';
  const badge=source==='cache'?' (jadual tersimpan)':'';
  message(next?'Seterusnya: '+next.label+' · '+mytFormat.format(next.at)+' MYT'+(next.day!==day?' (esok)':'')+badge:'Selesai bagi hari ini · Labuan'+badge);
 }
 function startFromCache(){
  try{
   const c=JSON.parse(get(CACHE)||'null');
   if(!c||!Number.isFinite(c.saved)||c.saved>clock()+300000)return false;
   const p=parseWly02Schedule(c.payload);
   if(!p.has(labuanDate(new Date(clock()))))return false;
   data=p;source='cache';savedAt=c.saved;
   if(clock()-c.saved<FRESH_MS){lastAttempt=c.saved;return true;}
  }catch{}
  return false;
 }
 function refresh(force=false){
  if(disposed)return Promise.resolve();
  if(fetching)return fetching;
  const now=clock(),day=labuanDate(new Date(now));
  if(!force&&((data.has(day)&&savedAt&&now-savedAt<FRESH_MS)||(lastAttempt&&now-lastAttempt<RETRY_MS)))return Promise.resolve();
  lastAttempt=now;
  const abort=new AbortController(),timer=win.setTimeout(()=>abort.abort(),10000);
  fetching=(async()=>{
   try{
    const rsp=await fetchFn(LABUAN_AZAN_API,{signal:abort.signal,credentials:'omit',cache:'no-store'});
    if(!rsp.ok)throw Error();
    const json=await rsp.json(),value=parseWly02Schedule(json);
    if(!value.has(labuanDate(new Date(clock()))))throw Error();
    if(disposed)return;
    data=value;source='langsung';savedAt=clock();set(CACHE,JSON.stringify({saved:savedAt,payload:json}));
   }catch{source=data.has(labuanDate(new Date(clock())))?'cache':'tidak tersedia';}
   finally{win.clearTimeout(timer);fetching=null;if(!disposed)render();}
  })();
  return fetching;
 }
 function stopAudio(){
  generation++;current=null;
  if(release){release();release=null;}
  stop.hidden=true;
 }
 function buffer(context,id){
  if(bufferCache.has(id))return bufferCache.get(id);
  const abort=new AbortController(),timer=win.setTimeout(()=>abort.abort(),15000);
  const pending=(async()=>{
   const r=await fetchFn(AZAN_TRACKS[id].src,{signal:abort.signal,credentials:'omit'});
   if(!r.ok)throw Error('Audio unavailable');
   return context.decodeAudioData(await r.arrayBuffer());
  })().catch(error=>{bufferCache.delete(id);throw error;}).finally(()=>win.clearTimeout(timer));
  bufferCache.set(id,pending);return pending;
 }
 function primeTracks(){
  if(!context)return;
  const ids=SELECTABLE.includes(choice.value)?[choice.value,'malmo']:[...STANDARD,'malmo'];
  for(const id of ids)void buffer(context,id).catch(()=>{});
 }
 async function unlock(){
  const Audio=win.AudioContext||win.webkitAudioContext;
  if(!Audio)throw Error('Audio unsupported');
  if(!context)context=new Audio();
  if(context.state!=='running')await context.resume();
  if(context.state!=='running')throw Error('Audio blocked');
 }
 function notify(handler,event){try{Promise.resolve(handler(event)).catch(()=>{});}catch{}}
 async function play(track,title,stillAllowed=()=>true,event=null){
  const ctx=context;
  stopAudio();const token=generation;
  current=title;stop.hidden=false;message('Memuatkan '+title.toLowerCase()+'…');
  try{
   const clip=await buffer(ctx,track);
   if(disposed||token!==generation)return;
   if(!stillAllowed()||ctx.state!=='running'){stopAudio();render();return;}
   const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=clip;
   gain.gain.value=.32;node.connect(gain);gain.connect(ctx.destination);
   release=()=>{node.onended=null;try{node.stop();}catch{}node.disconnect();gain.disconnect();};
   node.onended=()=>{if(token!==generation)return;stopAudio();render();if(event&&!doc.hidden)notify(onScheduledEnd,event);};
   node.start();if(event)notify(onScheduledAzan,event);message(title+' · '+AZAN_TRACKS[track].label);
  }catch{if(!disposed&&token===generation){stopAudio();message('Rakaman azan tidak dapat dimuatkan. Cuba semula.');}}
 }
 function syncArm(){
  toggle.setAttribute('aria-pressed',String(armed));
  toggle.textContent=armed?'Nyahaktif azan automatik':'Aktifkan azan automatik';
 }
 toggle.onclick=async()=>{
  if(armed&&context?.state==='running'){armed=false;stopAudio();syncArm();render();return;}
  try{await unlock();armed=true;activeSince=clock();syncArm();primeTracks();render();}
  catch{message('Bunyi tidak dibenarkan pelayar. Tekan butang sekali lagi untuk mengaktifkan.');}
 };
 sample.onclick=async()=>{
  try{await unlock();const id=chooseAzanTrack('demo',choice.value,lastTrack);lastTrack=id;await play(id,'Contoh azan',()=>!doc.hidden);}
  catch{message('Bunyi tidak dibenarkan pada pelayar ini.');}
 };
 stop.onclick=()=>{stopAudio();render();};
 function claim(event){
  const prior=get(PLAYED);
  if(lastKey===event.key||prior===event.key)return;
  lastKey=event.key;set(PLAYED,event.key);
  const id=chooseAzanTrack(event.prayer,choice.value,lastTrack);
  if(event.prayer!=='fajr')lastTrack=id;
  void play(id,'Azan '+event.label,()=>armed&&!doc.hidden&&audible()&&clock()-event.at<WINDOW_MS,event);
 }
 function runDemo(now){
  if(demoDue===null||now<demoDue)return;
  const at=demoDue;demoDue=null;
  if(current||!audible()||context?.state!=='running'||now-at>=WINDOW_MS)return;
  const event={key:'demo:'+at,at,prayer:'demo',label:'Ujian azan'};
  const id=chooseAzanTrack('demo',choice.value,lastTrack);
  void play(id,'Ujian azan (bukan waktu solat)',()=>!doc.hidden&&audible(),event);
 }
 function tick(){
  if(disposed||doc.hidden)return;
  const now=clock(),day=labuanDate(new Date(now)),today=data.get(day);
  if(!today||now-savedAt>=FRESH_MS)void refresh();
  if(armed&&context?.state==='running'&&today&&audible()){
   const event=dueAzan(today,now,{activeSince,lastKey:lastKey||get(PLAYED)});
   if(event){
    const locks=win.navigator?.locks;
    if(locks?.request)void locks.request(PLAYED,{ifAvailable:true},lock=>{if(lock&&armed&&!doc.hidden&&clock()-event.at<WINDOW_MS)claim(event);}).catch(()=>{});
    else claim(event);
    render();return;
   }
  }
  runDemo(now);
  render();
 }
 function visibility(){
  if(doc.hidden){demoDue=null;stopAudio();return;}
  activeSince=clock();tick();
 }
 doc.addEventListener('visibilitychange',visibility);
 const timer=win.setInterval(tick,5000);
 if(!startFromCache())void refresh(true);
 render();
 return {refresh:()=>refresh(true),destroy(){disposed=true;stopAudio();win.clearInterval(timer);doc.removeEventListener('visibilitychange',visibility);if(context&&context.state!=='closed')void context.close().catch(()=>{});}};
}
