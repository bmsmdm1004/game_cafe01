import {equipmentLevel} from './equipment.js';
import {developmentOptions} from './development.js';
export function investmentOptions(data,s){
 const equipment=data.equipment.map(e=>{const level=equipmentLevel(s.equipment,e.id),price=e.prices[level]??null;return {id:e.id,name:e.name,level,price,eligible:price!==null&&s.funds>=price,shortage:price===null?null:Math.max(0,price-s.funds)};});
 const development=developmentOptions(data.products,data.equipment,s.development,s.equipment,s.funds);
 const keys=[...equipment.filter(x=>x.eligible).map(x=>`equipment:${x.id}:${x.level+1}`),...development.filter(x=>x.eligible).map(x=>`development:${x.id}`)];
 const candidate=rows=>rows.some(x=>x.eligible)?null:rows.filter(x=>x.shortage!==null).reduce((best,x)=>!best||x.shortage<best.shortage?x:best,null);
 return {equipment,development,keys,equipmentCandidate:candidate(equipment),developmentCandidate:candidate(development)};
}
export function updateInvestmentNew(data,s,begin=false){const keys=investmentOptions(data,s).keys,old=s.investmentNew??{previous:[],current:[],fresh:[]};const before=begin?old.previous:old.current;return {...s,investmentNew:{previous:old.previous,current:keys,fresh:keys.filter(k=>!before.includes(k)||!begin&&old.fresh.includes(k))}};}
