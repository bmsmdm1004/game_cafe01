// Preview is isolated from the imported snapshot; commit requires explicit confirmation.
export function jsonTransfer(codec,store,summary){
 let pending=null,busy=false;
 return {
 export(state,date=new Date().toISOString().slice(0,10)){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Invalid filename date');return {filename:`Aporia_save_${date}.json`,text:JSON.stringify(codec.encode(state),null,2)}},
 preview(text,current){if(busy)throw Error('Import busy');pending=null;const decoded=codec.decode(JSON.parse(text));const comparison={current:current==null?null:summary(structuredClone(current)),incoming:summary(structuredClone(decoded.state)),migrated:decoded.migrated};pending=structuredClone(decoded.state);return comparison},
 cancel(){if(busy)throw Error('Import busy');pending=null},
 async commit(confirmed){if(confirmed!==true||pending===null||busy)throw Error('Import not confirmed');busy=true;try{await store.save(structuredClone(pending));const result=structuredClone(pending);pending=null;return result}finally{busy=false}}
 };
}
export function gameSummary(s){return {date:s.progress.date,phase:s.progress.phase,completedBusinessDays:s.progress.completedBusinessDays,funds:s.funds,reputation:s.reputation.reputation}}
