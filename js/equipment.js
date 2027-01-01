// v1.11 sections 11,21; Q237, Q436. Owned levels and effective dates are separate.
export function initialEquipment(){return {purchases:[]};}
export function equipmentLevel(state,id,date=null){return state.purchases.filter(p=>p.id===id&&(date===null||p.effectiveDate<=date)).length;}
export function purchaseEquipment({equipment,state,day,calendar,funds,id}){
 if(day.isBusinessDay||day.weekday!==2||!calendar.some(d=>d.date===day.date&&!d.isBusinessDay))throw Error('火曜のみ購入可能');
 if(!Number.isSafeInteger(funds)||funds<0)throw Error('資金不正');
 const e=equipment.find(e=>e.id===id);if(!e)throw Error('設備不明');
 if(state.purchases.some(p=>p.date>day.date))throw Error('購入日不正');
 const level=equipmentLevel(state,id)+1,price=e.prices[level-1];if(price===undefined)throw Error('最大レベル');if(funds<price)throw Error('資金不足');
 const next=calendar.find(d=>d.date>day.date&&d.isBusinessDay);if(!next)throw Error('翌営業日なし');
 const purchase={id,level,price,date:day.date,effectiveDate:next.date};return {state:{purchases:[...state.purchases,purchase]},funds:funds-price,purchase};
}
export function equipmentEffects(equipment,state,date){
 const result={costReductionPercent:{F:0,S:0,D:0},weightPercent:{F:0,S:0,D:0},barCostReductionPercent:0,barPricePercent:0};
 for(const e of equipment){const level=equipmentLevel(state,e.id,date);if(!level)continue;const f=e.effect;if(f.type==='development')continue;const n=f.percentByLevel[level-1];if(n===undefined)throw Error('設備レベル不正');
 if(f.type==='cost'||f.type==='recommendation'){const target=f.type==='cost'?result.costReductionPercent:result.weightPercent;for(const c of Object.keys(target))if(f.target==='all'||f.target===c)target[c]+=n;}
 else if(f.type==='barCost')result.barCostReductionPercent+=n;else if(f.type==='barPrice')result.barPricePercent+=n;else throw Error('設備効果不明');}
 return result;
}
export function developmentConditions(equipment,state){return equipment.filter(e=>e.effect.type==='development'&&equipmentLevel(state,e.id)>0).flatMap(e=>e.effect.products);}
