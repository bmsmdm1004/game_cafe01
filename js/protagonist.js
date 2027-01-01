import {addActivity,validateSchedule} from './schedule.js';
const priorities=['CH01','CH02','CH03','CH04'];
const departments=['social','force','special'];
const pick=(r,a)=>a[r.integer('protagonist',0,a.length-1)];
// Eligibility is supplied per request; unknown eligibility is not assumed.
export function planExternalWeek(days,adjusted,random,eligible){
 if(!days.length||days.length>7||new Set(days.map(d=>d.agencyWeek)).size!==1||typeof eligible!=='function')throw Error('Invalid week or eligibility');
 const open=days.filter(d=>d.isBusinessDay), base=random.weighted('protagonist',[25,50,25]),total=Math.round(base*days.length/7),types=Array.from({length:total},()=>random.weighted('protagonist',[60,40]));
 const activities={}, cancelled=[];
 for(const type of types.filter(t=>t===0)){
 const pools=departments.map(dep=>open.filter(d=>!activities[d.date]).flatMap(d=>(adjusted[d.date]?.plan.requests??[]).filter(r=>r.department===dep).map(r=>({d,r,roles:eligible(r,d)})).filter(x=>Array.isArray(x.roles)&&x.roles.length)));
 if(!pools.some(p=>p.length)){cancelled.push('accompany');continue;}
 const pool=pools[random.weighted('protagonist',[50,30,20].map((w,i)=>pools[i].length?w:0))],{d,r,roles}=pick(random,pool);
 activities[d.date]={type:'accompany',slot:r.slot,requestId:r.id,role:pick(random,roles),people:[...r.people]};
 }
 for(const type of types.filter(t=>t===1)){
 const free=open.filter(d=>!activities[d.date]);if(!free.length){cancelled.push('solo');continue;}
 const d=pick(random,free);activities[d.date]={type:'solo',slot:random.weighted('protagonist',[80,20])===0?'day':'night',requestId:d.date+'-P1',role:['briefing','safeResearch','siteVisit','meeting'][random.weighted('protagonist',[40,30,15,15])],people:[]};
 }
 return {week:days[0].agencyWeek,base,total,activities,cancelled};
}
export function assignProtagonist(day,characters,base,random,{policy='day',external=null,manual=null,cached=null}={}){
 validateSchedule(base,day,characters);if(base.entries.some(e=>e.person==='CH00'))throw Error('Already assigned');
 if(!['day','night','random',...priorities].includes(policy)||![null,'day','night'].includes(manual))throw Error('Invalid policy');
 if(!day.isBusinessDay){if(external||manual)throw Error('Holiday');return {schedule:base,slot:null,reason:'holiday',external:null};}
 let slot,reason;
 if(external){if(manual||!['day','night'].includes(external.slot)||!['solo','accompany'].includes(external.type))throw Error('External activity fixed');slot=external.slot==='day'?'night':'day';reason='external';base=addActivity(base,day,characters,{person:'CH00',slot:external.slot,kind:'agency',requestId:external.requestId});}
 else if(manual){slot=manual;reason='manual';}
 else if(day.events?.some(e=>['dressStart','dressEnd'].includes(e.kind))){slot='day';reason='dress';}
 else {slot=priorities.includes(policy)?base.entries.find(e=>e.person===policy&&e.kind==='store')?.slot:policy; if(!['day','night'].includes(slot))slot=cached??pick(random,['day','night']);reason='policy';}
 return {schedule:addActivity(base,day,characters,{person:'CH00',slot,kind:'store',role:'owner'}),slot,reason,external};
}
