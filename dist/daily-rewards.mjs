// Local rewards ledger; dates are Malaysian calendar days, never UTC midnight.
export const DAILY_TASKS=Object.freeze([
 {id:'login',title:'Daftar masuk harian',description:'Buka permainan hari ini.',target:1,points:10,icon:'calendar'},
 {id:'explore',title:'Teroka 3 lokasi',description:'Buka maklumat tiga lokasi Geopark yang berlainan.',target:3,points:15,icon:'map'},
 {id:'travel',title:'Selesaikan perjalanan',description:'Tiba di destinasi selepas perjalanan permainan.',target:1,points:20,icon:'route'},
 {id:'challenge',title:'Selesaikan cabaran',description:'Lulus satu misi atau latihan semula.',target:1,points:25,icon:'flag'}
]);
export const WEEK_BONUS=40;
const DAY=86400000;
export function malaysiaDay(time=Date.now()){return new Date(time+8*3600000).toISOString().slice(0,10)}
const dayMs=date=>Date.parse(date+'T00:00:00Z');
const shift=(date,n)=>new Date(dayMs(date)+n*DAY).toISOString().slice(0,10);
const validDate=date=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(dayMs(date))&&shift(date,0)===date;
export function cleanDailyState(raw){
 const days={};if(!raw||typeof raw!=='object'||raw.version!==1)return {version:1,days};
 for(const [date,data] of Object.entries(raw.days||{})){
  if(!validDate(date)||!data||typeof data!=='object')continue;
  const explore=Array.isArray(data.explore)?[...new Set(data.explore.filter(id=>typeof id==='string'&&/^[GBC]\d{1,2}$/.test(id)))].slice(0,25):[];
  days[date]={login:data.login===true,explore,travel:data.travel===true,challenge:data.challenge===true};
 }
 return {version:1,days};
}
const empty=()=>({login:false,explore:[],travel:false,challenge:false});
export function recordDailyEvent(state,event,{time=Date.now(),id}={}){
 const clean=cleanDailyState(state),date=malaysiaDay(time),day=clean.days[date]??empty();
 if(event==='explore'){if(!/^[GBC]\d{1,2}$/.test(id||'')||day.explore.includes(id)||day.explore.length>=25)return clean;day.explore.push(id);}
 else if(['login','travel','challenge'].includes(event))day[event]=true;
 else return clean;
 clean.days[date]=day;return clean;
}
const streakAt=(days,date)=>{let count=0, d=date;while(days[d]?.login){count++;d=shift(d,-1)}return count};
function dailyScore(days,date){
 const d=days[date]||empty(),tasks=DAILY_TASKS.map(t=>({...t,progress:t.id==='explore'?Math.min(t.target,d.explore.length):Number(d[t.id]),done:t.id==='explore'?d.explore.length>=t.target:!!d[t.id]}));
 const streak=streakAt(days,date),bonus=streak>0&&streak%7===0?WEEK_BONUS:0;
 return {tasks,bonus,points:tasks.reduce((sum,t)=>sum+(t.done?t.points:0),bonus)};
}
export function dailySummary(state,time=Date.now()){
 const {days}=cleanDailyState(state),today=malaysiaDay(time),daily=dailyScore(days,today);
 const dow=(new Date(dayMs(today)).getUTCDay()+6)%7,weekStart=shift(today,-dow),weekEnd=shift(weekStart,6);
 let weekly=0,total=0;
 for(const date of Object.keys(days).sort()){if(date>today)continue;const score=dailyScore(days,date).points;total+=score;if(date>=weekStart)weekly+=score;}
 const current=streakAt(days,today),streak=current||streakAt(days,shift(today,-1));
 const cycle=streak?(streak-1)%7+1:0;
 // If the previous cycle was already completed, today's unchecked slot starts a new cycle.
 const shown=!current&&cycle===7?0:cycle;
 return {today,weekStart,weekEnd,weekly,total,streak,cycle:shown,checkedIn:!!days[today]?.login,tasks:daily.tasks,points:daily.points,bonus:daily.bonus,days:Array.from({length:7},(_,i)=>({day:i+1,done:i<shown,bonus:i===6}))};
}
const icons={
 calendar:'M4 7h16v14H4zM8 3v6m8-6v6M4 12h16',
 map:'m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
 route:'M4 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0m10-10a3 3 0 1 0 6 0 3 3 0 0 0-6 0M7 14c0-7 9-1 10-4',
 flag:'M5 21V3m0 1c5-4 8 4 14 0v10c-6 4-9-4-14 0',
 gift:'M3 9h18v4H3zm2 4h14v9H5zM12 9v13m0-13C2 9 5 1 8 3c2 1 4 6 4 6m0 0c10 0 7-8 4-6-2 1-4 6-4 6',
 check:'m5 12 4 4L19 6'
};
export const rewardIcon=(key)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
const dateLabel=d=>new Intl.DateTimeFormat('ms-MY',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(dayMs(d)));
export function dailyRewardsMarkup(s){
 return `<div class="daily-hero"><div><small>GANJARAN PENJELAJAH</small><h2>Ganjaran Harian</h2><p>Teroka Labuan, kumpul mata setiap hari.</p></div><div class="daily-hero-icon">${rewardIcon('gift')}</div></div>
 <div class="daily-totals"><div><small>Hari ini</small><strong>${s.points}</strong><span>Mata</span></div><div><small>Minggu ini</small><strong>${s.weekly}</strong><span>${dateLabel(s.weekStart)}–${dateLabel(s.weekEnd)}</span></div><div><small>Keseluruhan</small><strong>${s.total}</strong><span>Mata</span></div></div>
 <section class="daily-section"><div class="daily-section-title"><h3>Daftar masuk 7 hari</h3><span>${s.cycle}/7 hari</span></div><p>${s.checkedIn?'Anda sudah daftar masuk hari ini.':'Daftar masuk untuk mula mengumpul mata.'} Bonus +${WEEK_BONUS} mata selepas tujuh hari berturut-turut.</p>
 <div class="daily-streak" role="list">${s.days.map(d=>`<div role="listitem" class="daily-day ${d.done?'is-done':''} ${d.bonus?'is-bonus':''}"><small>Hari ${d.day}</small>${rewardIcon(d.done?'check':d.bonus?'gift':'calendar')}<strong>+${d.bonus?DAILY_TASKS[0].points+WEEK_BONUS:DAILY_TASKS[0].points}</strong></div>`).join('')}</div><progress max="7" value="${s.cycle}" aria-label="Kemajuan tujuh hari"></progress><div class="daily-streak-foot"><span>${s.streak} hari berturut-turut</span><strong>${s.bonus?`Bonus +${WEEK_BONUS} diterima!`:s.cycle===7?'Kitaran selesai':`Bonus hari ke-7: +${WEEK_BONUS}`}</strong></div></section>
 <section class="daily-section"><div class="daily-section-title"><h3>Tugasan harian</h3><span>${s.tasks.filter(t=>t.done).length}/${s.tasks.length} selesai</span></div><div class="daily-task-list">${s.tasks.map(t=>`<article class="daily-task ${t.done?'is-done':''}"><div class="daily-task-icon">${rewardIcon(t.icon)}</div><div class="daily-task-copy"><strong>${t.title}</strong><small>${t.description}</small><progress max="${t.target}" value="${t.progress}" aria-label="${t.title}: ${t.progress}/${t.target}"></progress></div><div class="daily-task-reward"><b>+${t.points}</b><span>${t.done?'✓ Selesai':t.progress+'/'+t.target}</span></div></article>`).join('')}</div></section>
 <p class="daily-footnote">Mata direkod secara automatik pada pelayar ini, mengikut waktu Malaysia. Minggu bermula Isnin; streak bermula semula jika terlepas sehari. Mata Ganjaran berasingan daripada XP misi.</p>`;
}
