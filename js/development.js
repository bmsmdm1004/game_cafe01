import {equipmentLevel} from './equipment.js';
import {availableProducts} from './menu.js';
export function initialDevelopment(){return {purchases:[]};}
export function developProduct({products,state,equipmentState,day,calendar,funds,id}){
 if(day.isBusinessDay||day.weekday!==2||!calendar.some(d=>d.date===day.date&&!d.isBusinessDay))throw Error('火曜のみ開発可能');
 const p=products.find(p=>p.id===id&&p.unlock==='development');if(!p)throw Error('開発商品不明');
 if(!Number.isSafeInteger(funds)||funds<0||funds<p.developmentCost)throw Error('資金不足または不正');
 if(state.purchases.some(r=>r.id===id||r.date>day.date))throw Error('開発済みまたは日付不正');
 if(p.requiredEquipment&&!equipmentState.purchases.some(r=>r.id===p.requiredEquipment&&r.date<=day.date))throw Error('設備条件不足');
 const next=calendar.find(d=>d.date>day.date&&d.isBusinessDay);if(!next)throw Error('翌営業日なし');
 const purchase={id,date:day.date,effectiveDate:next.date,price:p.developmentCost};return {state:{purchases:[...state.purchases,purchase]},funds:funds-p.developmentCost,purchase};
}
export function initialSeasons(products,day){return {seen:products.filter(p=>p.unlock==='seasonal'&&p.season===day.season).map(p=>p.id),lastDate:day.date};}
export function updateSeasons(products,state,day){if(day.date<state.lastDate)throw Error('日付逆行');const newlyUnlocked=products.filter(p=>p.unlock==='seasonal'&&p.season===day.season&&!state.seen.includes(p.id)).map(p=>p.id);return {state:{seen:[...state.seen,...newlyUnlocked],lastDate:day.date},newlyUnlocked};}
export function effectiveUnlocks(development,achievementIds,day){return [...new Set([...achievementIds,...development.purchases.filter(p=>p.effectiveDate<=day.date).map(p=>p.id)])];}
export function productAvailability(products,development,achievementIds,day){return availableProducts(products,day,effectiveUnlocks(development,achievementIds,day));}
export function collectionIds(products,development,achievementIds,seasons){const ids=new Set([...development.purchases.map(p=>p.id),...achievementIds,...seasons.seen]);return products.filter(p=>p.unlock==='regular'||p.unlock==='initialLimited'||ids.has(p.id)).map(p=>p.id);}
export function developmentOptions(products,equipment,state,equipmentState,funds){return products.filter(p=>p.unlock==='development'&&!state.purchases.some(r=>r.id===p.id)).map(p=>{const missing=p.requiredEquipment&&!equipmentLevel(equipmentState,p.requiredEquipment);const equipmentCost=missing?equipment.find(e=>e.id===p.requiredEquipment).prices[0]:0;return {id:p.id,cost:p.developmentCost,equipmentCost,eligible:!missing&&funds>=p.developmentCost,shortage:Math.max(0,p.developmentCost+equipmentCost-funds)};});}
