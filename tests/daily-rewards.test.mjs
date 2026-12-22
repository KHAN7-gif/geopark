import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cleanDailyState,recordDailyEvent,dailySummary,malaysiaDay,dailyRewardsMarkup} from '../dist/daily-rewards.mjs';
const t=(date,hour='04:00')=>Date.parse(date+'T'+hour+':00Z');
test('Malaysia date flips at midnight local, not UTC',()=>{
 assert.equal(malaysiaDay(t('2026-12-22','15:59')),'2026-12-22');
 assert.equal(malaysiaDay(t('2026-12-22','16:00')),'2026-12-23');
});
test('login once a day, bonus on day seven, eight starts a new cycle',()=>{
 let state=cleanDailyState(null);
 for(let i=21;i<=27;i++){
  const time=t('2026-12-'+i);
  state=recordDailyEvent(state,'login',{time});
  state=recordDailyEvent(state,'login',{time});
  const s=dailySummary(state,time);
  assert.equal(s.points,i===27?50:10);
  assert.equal(s.cycle,i-20);
 }
 assert.equal(dailySummary(state,t('2026-12-27')).weekly,110);
 state=recordDailyEvent(state,'login',{time:t('2026-12-28')});
 const next=dailySummary(state,t('2026-12-28'));
 assert.equal(next.cycle,1);assert.equal(next.weekly,10);assert.equal(next.total,120);assert.equal(next.streak,8);
});
test('a missed login resets the streak; weekly and total points retained',()=>{
 let state=recordDailyEvent(null,'login',{time:t('2026-12-21')});
 state=recordDailyEvent(state,'login',{time:t('2026-12-23')});
 const s=dailySummary(state,t('2026-12-23'));
 assert.equal(s.streak,1);assert.equal(s.weekly,20);assert.equal(s.bonus,0);
});
test('daily repeatable tasks award once and require three unique locations',()=>{
 const time=t('2026-12-22');let state=recordDailyEvent(null,'login',{time});
 for(const id of ['G1','G1','B1'])state=recordDailyEvent(state,'explore',{time,id});
 assert.equal(dailySummary(state,time).points,10);
 state=recordDailyEvent(state,'explore',{time,id:'C1'});
 for(const event of ['travel','travel','challenge','challenge'])state=recordDailyEvent(state,event,{time});
 const s=dailySummary(state,time);
 assert.equal(s.points,70);assert.equal(s.tasks.filter(x=>x.done).length,4);
 assert.match(dailyRewardsMarkup(s),/Ganjaran Harian/);
 assert.match(dailyRewardsMarkup(s),/\+50/);
 assert.match(dailyRewardsMarkup(s),/Bonus hari ke-7: \+40/);
 assert.doesNotMatch(dailyRewardsMarkup(s),/\+100|\+110/);
 assert.equal(dailySummary(state,t('2026-12-23')).points,0);
});
