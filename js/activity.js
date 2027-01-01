import {initialEconomy,economyController} from './economy.js';
import {createRandom} from './random.js';
import {prepareAgencyWeek} from './agencyWeek.js';
import {adjustDay} from './adjust.js';
import {planExternalWeek,assignProtagonist} from './protagonist.js';
export function initialActivity(data,calendar,seed){return {...initialEconomy(data,calendar,seed),workPolicy:'day',workWeeks:{},workToday:null,activityRecords:[]};}
// Generated eligibility is persisted with the request; legacy unknown cases remain excluded.
export function activityController(data,calendar,{eligible=r=>r.eligibleRoles??[]}={}){
 const economy=economyController(data,calendar),chars=data.characters;
 function handle(state,day){const s=economy.handle(state,day),rng=createRandom(s.random.seed,s.random),phase=s.progress.phase;
 if(['prepare','holidayUpdate'].includes(phase)){
 const w=day.agencyWeek;
 if(!s.workWeeks[w]){const days=calendar.filter(d=>d.agencyWeek===w),ordinary=prepareAgencyWeek(calendar,w,rng),adjusted=Object.fromEntries(days.map(d=>[d.date,adjustDay(d,ordinary.counts[d.date],chars,rng)]));s.workWeeks[w]={ordinary,adjusted,external:planExternalWeek(days,adjusted,rng,eligible)};}
 const week=s.workWeeks[w],base=week.adjusted[day.date],external=week.external.activities[day.date]??null;
 const assignment=assignProtagonist(day,chars,base.schedule,rng,{policy:s.workPolicy,external});
 s.workToday={date:day.date,base,assignment,manual:null,policy:s.workPolicy,cached:assignment.slot};
 }
 if(['business','holidayAgencyRecord'].includes(phase)){
 if(s.workToday?.date!==day.date||s.activityRecords.some(r=>r.date===day.date))throw Error('Activity missing or duplicate');
 const {base,assignment,policy}=s.workToday;const record={date:day.date,requests:base.plan.requests,schedule:assignment.schedule,external:assignment.external,slot:assignment.slot,reason:assignment.reason,policy,planned:base.planned,reduced:base.reduced,attempts:base.attempts};s.activityRecords.push(record);
 if(phase==='business')s.records.at(-1).activity=structuredClone(record);
 }
 s.random=rng.snapshot();return s;}
 function workChoice(state,{manual=state.workToday?.manual??null,policy=state.workPolicy}={}){const s=structuredClone(state),day=calendar.find(d=>d.date===s.progress.date);if(s.progress.phase!=='playerChoice'||s.workToday?.date!==day.date)throw Error('Invalid choice phase');const t=s.workToday,rng=createRandom(s.random.seed,s.random);t.assignment=assignProtagonist(day,chars,t.base.schedule,rng,{policy,manual,external:t.assignment.external,cached:policy===t.policy?t.cached:null});t.manual=manual;t.policy=policy;if(!manual)t.cached=t.assignment.slot;s.workPolicy=policy;s.random=rng.snapshot();return s;}
 return {...economy,handle,workChoice};
}
