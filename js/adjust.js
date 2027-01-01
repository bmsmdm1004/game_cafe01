import {drawAgencyDay,validateAgencyDay,candidates} from './agency.js';
import {drawStaff,staffOptions} from './staff.js';
// Preserve request types and departments when searching for social support.
export function alternatives(plan,day,characters,help=false){
 const pools=plan.requests.map(r=>{
 if(r.department!=='social')return ['day','night'].map(slot=>({...r,slot}));
 const people=[...candidates('social').filter(c=>c.type===r.type).map(c=>c.people[0]),...(help?['CH08']:[])];
 return people.flatMap(p=>['day','night'].map(slot=>({...r,people:[p],slot})));
 });
 let plans=[[]];for(const pool of pools)plans=plans.flatMap(a=>pool.map(r=>[...a,r]));
 return plans.map(requests=>({...plan,requests})).filter(p=>{try{return staffOptions(day,characters,validateAgencyDay(p,day,characters)).length>0;}catch{return false;}});
}
export function adjustDay(day,count,characters,random,{draw=drawAgencyDay}={}){
 if(!Number.isInteger(count)||count<0||count>2)throw Error('Invalid count');
 let attempts=0;
 for(let n=count;n>=0;n--){
 for(let retry=0;retry<=10;retry++){
 const plan=draw(day,n,characters,random);attempts++;
 const base=validateAgencyDay(plan,day,characters);
 if(!day.isBusinessDay)return {plan,schedule:base,planned:count,reduced:count-n,attempts};
 let result=drawStaff(day,characters,base,random);
 if(result.status==='assigned')return {plan,schedule:result.schedule,planned:count,reduced:count-n,attempts};
 if(plan.requests.some(r=>r.department==='social')){
 let opts=alternatives(plan,day,characters);
 if(!opts.length)opts=alternatives(plan,day,characters,true);
 if(opts.length){const p=opts[random.integer('agency',0,opts.length-1)];result=drawStaff(day,characters,validateAgencyDay(p,day,characters),random);return {plan:p,schedule:result.schedule,planned:count,reduced:count-n,attempts};}
 }
 }
 }
 throw Error('No feasible staffing');
}
