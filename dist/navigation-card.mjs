const MODES={walk:['🚶','Jalan kaki'],bus:['🚌','Bas'],motor:['🛵','Motor'],car:['🚗','Kereta'],perahu:['🛶','Perahu'],boat:['🚤','Bot ekspres'],boat_vip:['🛥️','Bot VIP']};
const mins=ms=>Math.ceil(Math.max(0,ms)/60000)+' min';
function routeStages(journey,state,timeRatio){
 if(!journey||!state||!journey.route)return [];
 const route=journey.route,legs=route.legs||[route],index=state.legIndex??0;
 const times=legs.map(l=>Math.ceil(l.durationSeconds/timeRatio*1000));
 return legs.map((leg,i)=>{
  const mode=leg.mode||state.mode||route.mode, label=MODES[mode]||['','Pengangkutan'];
  const done=state.arrived||i<index,active=!done&&i===index;
  const remaining=active?Math.max(0,state.remainingMs-times.slice(i+1).reduce((a,b)=>a+b,0)):times[i];
  return {mode,icon:label[0],name:label[1],status:done?'done':active?'active':'next',time:done?'Selesai':mins(remaining)};
 });
}
export function navigationCard({journey,state,remainingMetres=null,destination,current,completed=0,total=25,xp=0,now=Date.now(),timeRatio=3}){
 const distance=Number.isFinite(remainingMetres)?remainingMetres>=1000?`${(remainingMetres/1000).toFixed(1)} km`:`${Math.max(0,Math.round(remainingMetres))} m`:null;
 const active=!!journey&&!!state,paused=active&&journey.pausedAt!==null,arrived=active&&state.arrived,remaining=Math.max(0,Number(state?.remainingMs)||0),minutes=Math.ceil(remaining/60000);
 const stages=routeStages(journey,state,timeRatio);
 return {stages,distance:active?distance||'—':`${total} destinasi`,title:active&&destination?destination.name:'Jelajah Labuan',context:active?arrived?'Anda sudah tiba':paused?'Perjalanan dijeda':state.waiting?'Menunggu pengangkutan':`Menuju ${destination?.id||'destinasi'}`:current?`Di ${current.id} · pilih destinasi seterusnya`:'Geotapak · Biotapak · Tapak Budaya',eta:active?arrived?'Sudah tiba':paused?'Dijeda':new Intl.DateTimeFormat('ms-MY',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kuching'}).format(now+remaining):'Terokai Labuan',summary:active?`${minutes} min · ${distance||'—'}`:`${completed}/${total} misi · ${xp.toLocaleString('ms-MY')} XP`,caption:active?paused?'Sambung apabila anda bersedia':'Anggaran tiba · waktu Labuan':'Peta sebenar · pengembaraan anda',active};
}
