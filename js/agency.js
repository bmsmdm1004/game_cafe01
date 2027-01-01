import {createSchedule,addActivity} from './schedule.js';
const departments=['social','force','special','negotiation'];
const social=['CH01','CH02','CH03','CH06'];
const force=['CH10','CH08','CH16'];
const special=[['CH17','CH04'],['CH09','CH18'],['CH17','CH04','CH09','CH18']];
const combinations=(a,n)=>n===0?[[]]:a.flatMap((v,i)=>combinations(a.slice(i+1),n-1).map(t=>[v,...t]));
export function candidates(dept){
 if(dept==='social')return ['lover','friend','family'].flatMap((type,i)=>{const people=i===0?['CH01','CH03']:social;const weights=i===0?[.5,.5]:people.map(p=>p===(i===1?'CH06':'CH02')?.8:.2/3);return people.map((p,j)=>({type,people:[p],weight:[50,25,25][i]*weights[j]}));});
 if(dept==='force')return [1,2,3].flatMap((n,i)=>{const groups=combinations(force,n);return groups.map(people=>({type:'force',people,weight:[20,60,20][i]/groups.length}));});
 if(dept==='special')return special.map((people,i)=>({type:'special',people,weight:[40,40,20][i]}));
 return [{type:'negotiation',people:[],weight:100}];
}
export function validateAgencyDay(plan,day,characters){
 if(plan.date!==day.date||!Array.isArray(plan.requests)||plan.requests.length>2)throw Error('Invalid agency day');
 let schedule=createSchedule(day);const counts={};
 for(const [i,r] of plan.requests.entries()){
 if(!departments.includes(r.department)||r.id!==`${day.date}-A${i+1}`||!['day','night'].includes(r.slot)||!Array.isArray(r.people)||![...candidates(r.department),...(r.department==='social'?['lover','friend','family'].map(type=>({type,people:['CH08']})):[])].some(c=>c.type===r.type&&c.people.length===r.people.length&&c.people.every(p=>r.people.includes(p))))throw Error('Invalid request');
 counts[r.department]=(counts[r.department]||0)+1;if(counts[r.department]> (['force','special'].includes(r.department)?1:2))throw Error('Department cap');
 for(const person of r.people)schedule=addActivity(schedule,day,characters,{person,slot:r.slot,kind:'agency',requestId:r.id});
 }
 return schedule;
}
export function drawEligibility(request,random){
 if(!['social','force','special'].includes(request.department)||random.weighted('agency',[80,20])===1)return [];
 return [request.department==='social'?request.type+'Followup':random.weighted('agency',[50,50])===0?'driving':'researchSupport'];
}
export function drawAgencyDay(day,count,characters,random,previous=null){
 if(!Number.isInteger(count)||count<0||count>2)throw Error('Invalid count');
 if(previous!==null){validateAgencyDay(previous,day,characters);if(previous.requests.length!==count)throw Error('Count mismatch');return previous;}
 const requests=[];for(let i=0;i<count;i++){
 const used=new Set(requests.flatMap(r=>r.people));const groups=departments.map(d=>['force','special'].includes(d)&&requests.some(r=>r.department===d)?[]:candidates(d).filter(c=>c.people.every(p=>!used.has(p))));
 const j=random.weighted('agency',[45,35,10,10].map((w,k)=>groups[k].length?w:0));const c=groups[j][random.weighted('agency',groups[j].map(c=>c.weight))];
 requests.push({id:`${day.date}-A${i+1}`,department:departments[j],type:c.type,people:[...c.people],slot:random.integer('agency',0,1)===0?'day':'night'});
 }
 for(const r of requests)r.eligibleRoles=drawEligibility(r,random);
 const plan={date:day.date,requests};validateAgencyDay(plan,day,characters);return plan;
}
