// Fixed point: 1 unit = 0.1 awareness. Pure updates, one confirmed record per date.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export function createProductState(products){return {lastDate:null,items:Object.fromEntries(products.map(p=>[p.id,{awareness10:p.initialAwareness*10,units:0,revenue:0}]))};}
export function awarenessValues(state){return Object.fromEntries(Object.entries(state.items).map(([id,r])=>[id,r.awareness10/10]));}
export function applyProductSales(products,state,finance,day){
 if(!day.isBusinessDay||finance.date!==day.date||state.lastDate!==null&&day.date<=state.lastDate)throw Error('営業日・重複更新不正');
 const next=structuredClone(state);let total=0;
 for(const [id,r] of Object.entries(state.items)){if(!products.some(p=>p.id===id)||!nat(r.awareness10)||r.awareness10>1000||!nat(r.units)||!nat(r.revenue))throw Error('商品状態不正');}
 if(products.some(p=>!state.items[p.id]))throw Error('商品状態不足');
 for(const [id,r] of Object.entries(finance.items)){const p=products.find(p=>p.id===id);if(!p||!nat(r.units)||!nat(r.revenue)||r.revenue!==p.price*r.units)throw Error('販売記録不正');const t=next.items[id];t.awareness10=Math.min(1000,t.awareness10+r.units);t.units+=r.units;t.revenue+=r.revenue;total+=r.revenue;if(!nat(t.units)||!nat(t.revenue))throw Error('集計範囲不正');}
 if(total!==finance.cafe.revenue)throw Error('売上集計不一致');next.lastDate=day.date;return next;
}
