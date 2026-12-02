export const MET_FORECAST_URL='https://api.data.gov.my/weather/forecast?contains=St503@location__location_id&limit=14';
export const MET_FORECAST_LOCATION={id:'St503',name:'WP Labuan'},MAX_FORECAST_AGE=24*60*60*1000;
export const labuanDate=(now=Date.now())=>new Date(now+8*3600000).toISOString().slice(0,10);
const number=n=>typeof n==='number'&&Number.isFinite(n)&&n>=-10&&n<=55;
const text=s=>typeof s==='string'&&s.trim().length>0&&s.length<=240;
export function normalizeMetForecast(rows,now=Date.now(),fetchedAt=now){
 if(!Array.isArray(rows)||!Number.isFinite(fetchedAt)||fetchedAt<now-MAX_FORECAST_AGE||fetchedAt>now+300000)throw Error('Ramalan tidak tersedia atau telah luput');
 const today=labuanDate(now),end=labuanDate(now+7*86400000),days=new Map();
 for(const row of rows){if(row?.location?.location_id!==MET_FORECAST_LOCATION.id)continue;const date=row.date;if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<today||date>end||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)continue;
  if(![row.morning_forecast,row.afternoon_forecast,row.night_forecast,row.summary_forecast,row.summary_when].every(text)||!number(row.min_temp)||!number(row.max_temp)||row.min_temp>row.max_temp)continue;
  if(!days.has(date))days.set(date,{date,morning:row.morning_forecast.trim(),afternoon:row.afternoon_forecast.trim(),night:row.night_forecast.trim(),summary:row.summary_forecast.trim(),when:row.summary_when.trim(),minC:row.min_temp,maxC:row.max_temp});
 }
 if(!days.size)throw Error('Tiada ramalan Labuan yang masih sah');return {version:1,provider:'met-malaysia',locationId:MET_FORECAST_LOCATION.id,locationName:MET_FORECAST_LOCATION.name,fetchedAt,days:[...days.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,7)};
}
export function validateMetForecast(raw,now=Date.now()){
 if(raw?.version!==1||raw.provider!=='met-malaysia'||raw.locationId!==MET_FORECAST_LOCATION.id||!Number.isFinite(raw.fetchedAt)||!Array.isArray(raw.days))throw Error('Ramalan tidak sah');
 return normalizeMetForecast(raw.days.map(d=>({location:{location_id:raw.locationId},date:d?.date,morning_forecast:d?.morning,afternoon_forecast:d?.afternoon,night_forecast:d?.night,summary_forecast:d?.summary,summary_when:d?.when,min_temp:d?.minC,max_temp:d?.maxC})),now,raw.fetchedAt);
}
export function createMetForecastClient({fetchFn=fetch,storage,onUpdate,onStatus=()=>{},now=Date.now,setIntervalFn,clearIntervalFn}){
 let current=null,pending=null,controller=null,timer=null,disposed=false;
 try{current=validateMetForecast(JSON.parse(storage?.getItem('jelajah-labuan-met-forecast')||'null'),now());onUpdate(current)}catch{}
 async function refresh(){if(disposed)return null;if(pending)return pending;pending=(async()=>{onStatus('loading');controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),10000);try{const response=await fetchFn(MET_FORECAST_URL,{signal:controller.signal});if(!response.ok)throw Error('MET Malaysia HTTP '+response.status);const data=normalizeMetForecast(await response.json(),now());if(disposed)return null;current=data;try{storage?.setItem('jelajah-labuan-met-forecast',JSON.stringify(data))}catch{}onUpdate(data);onStatus('ready');return data}catch{if(disposed)return null;try{current=validateMetForecast(current,now())}catch{current=null}onUpdate(current);onStatus(current?'cached':'unavailable');return current}finally{clearTimeout(timeout)}})().finally(()=>{pending=null});return pending}
 if(setIntervalFn)timer=setIntervalFn(refresh,60*60000);return {refresh,destroy(){disposed=true;controller?.abort();if(timer!==null)clearIntervalFn?.(timer)}};
}
export function renderMetForecast(container,raw,status='ready',now=Date.now()){
 let data;try{data=validateMetForecast(raw,now)}catch{}container.replaceChildren();const doc=container.ownerDocument||document,add=(tag,text,parent=container)=>{const node=doc.createElement(tag);node.textContent=text;parent.append(node);return node};
 if(!data){add('p',status==='loading'?'Memuatkan ramalan rasmi MET Malaysia…':'Ramalan MET Malaysia belum tersedia. Cuba Kemas kini cuaca.');return}
 const taken=new Intl.DateTimeFormat('ms-MY',{timeZone:'Asia/Kuching',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false}).format(data.fetchedAt);add('p',`WP Labuan · ${data.days.length} hari · Diambil ${taken} MYT${status==='cached'?' · Salinan tersimpan':''}`);
 const list=add('div','');list.className='met-forecast-days';const fmt=new Intl.DateTimeFormat('ms-MY',{timeZone:'Asia/Kuching',weekday:'short',day:'numeric',month:'short'});
 for(const day of data.days){const card=add('article','',list);add('h5',fmt.format(new Date(day.date+'T12:00:00+08:00')),card);add('p',`${day.minC}–${day.maxC}°C · minimum–maksimum`,card);const dl=add('dl','',card);for(const [label,value]of [['Pagi',day.morning],['Petang',day.afternoon],['Malam',day.night]]){add('dt',label,dl);add('dd',value,dl)}}
}
