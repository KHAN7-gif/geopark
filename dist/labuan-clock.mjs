const zone='Asia/Kuching';
const time=new Intl.DateTimeFormat('ms-MY',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const date=new Intl.DateTimeFormat('ms-MY',{timeZone:zone,day:'numeric',month:'short',year:'numeric'});

export function labuanClockLabel(now=new Date()){
 return time.format(now)+' MYT · '+date.format(now);
}

export function mountLabuanClock(element){
 const doc=element.ownerDocument,win=doc.defaultView;
 const tick=()=>{
  if(doc.hidden)return;
  const now=new Date(),label=labuanClockLabel(now);
  if(element.textContent===label)return;
  element.textContent=label;
  element.dateTime=now.toISOString();
 };
 tick();
 win.setInterval(tick,1000);
 doc.addEventListener('visibilitychange',tick);
}
