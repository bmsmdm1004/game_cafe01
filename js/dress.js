// Presentation metadata only: economic modifiers already live in existing modules.
export function dressInfo(day,events,products){
 const marker=day.events.find(e=>['dressStart','dressEnd','preview'].includes(e.kind));
 if(!marker)return null;
 const event=events.find(e=>e.id===marker.id&&e.type==='dress');
 if(!event)throw Error('イベント参照不正');
 const menu=event.menuAliases.map(a=>{const p=products.find(p=>p.id===a.productId);if(!p)throw Error('商品参照不正');return {productId:p.id,normalName:p.name,draftName:a.draftName,price:p.price};});
 return {id:event.id,name:event.name,date:event.date,endDate:event.endDate,preview:marker.kind==='preview',dayNumber:marker.kind==='preview'?null:marker.kind==='dressStart'?1:2,menu,costumes:structuredClone(event.costumes)};
}
