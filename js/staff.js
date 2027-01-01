import {validateSchedule,addActivity,isAvailable} from './schedule.js';
const cooks=['CH04','CH07'], cafe=['CH01','CH02','CH03','CH06','CH08','CH09'], bar=['CH10','CH03','CH08','CH01','CH06','CH07','CH09'], cocktail=['CH10','CH03','CH08'];
const pairs=a=>a.flatMap((p,i)=>a.slice(i+1).map(q=>[p,q]));
export function staffOptions(day,characters,base){
 validateSchedule(base,day,characters);
 if(base.entries.some(e=>e.kind==='store'))throw Error('店舗配置済み');
 if(!day.isBusinessDay)return [];
 const weekend=[0,6].includes(day.weekday);
 const nights=pairs(bar.filter(p=>isAvailable(base,p,'night'))).filter(ps=>ps.some(p=>cocktail.includes(p)));
 function options(help){return nights.flatMap(night=>{
 const available=p=>!night.includes(p)&&isAvailable(base,p,'day');
 const cs=cooks.filter(available);const groups=weekend?(cs.length===2?[cs]:[]):cs.map(p=>[p]);
 const dayOptions=groups.flatMap(cook=>{const pool=cafe.filter(p=>available(p)&&!cook.includes(p));const service=help?(available('CH05')?pool.map(p=>[p,'CH05']):[]):pairs(pool);return service.map(service=>({cook,service}));});
 return dayOptions.length?[{night,dayOptions}]:[];
 });}
 const ordinary=options(false);return ordinary.length?ordinary:options(true);
}
export function drawStaff(day,characters,base,random){
 const options=staffOptions(day,characters,base);
 if(!day.isBusinessDay)return {status:'closed',schedule:base};
 if(!options.length)return {status:'unavailable',schedule:base};
 const {night,dayOptions}=options[random.integer('staff',0,options.length-1)];
 const {cook,service}=dayOptions[random.integer('staff',0,dayOptions.length-1)];
 let schedule=base;
 for(const [people,slot,role] of [[night,'night','bar'],[cook,'day','cook'],[service,'day','cafe']])for(const person of people)schedule=addActivity(schedule,day,characters,{person,slot,kind:'store',role});
 return {status:'assigned',schedule};
}
