// Event queue foundation; no narrative or economic effects applied here.
const order={main:0,birthday:1,dressStart:2,ending:0,dressEnd:0,preview:0};
const kinds={preEvents:['main','birthday','dressStart'],ending:['ending'],dressResult:['dressEnd'],managementPrep:['preview']};
export function eventQueue(day,phase,events,history={},settings={}){
 return day.events.filter(m=>(kinds[phase]??[]).includes(m.kind)).sort((a,b)=>order[a.kind]-order[b.kind]).map(m=>{
 const e=events.find(x=>x.id===m.id);if(!e)throw Error('Unknown event '+m.id);
 const key=m.id+':'+m.kind;const mandatoryRead=m.kind==='main'||m.kind==='ending';
 return {key,id:m.id,kind:m.kind,date:day.date,mandatoryRead,stop:mandatoryRead||m.kind==='dressStart'||m.kind==='dressEnd'||(m.kind==='birthday'&&settings.birthday!==false),completed:history[key]?.completed===true};
 }).filter(e=>!e.completed);
}
export function completeEvent(history,event,{read=false}={}){
 if(history[event.key]?.completed)return history;
 if(event.mandatoryRead&&!read)throw Error('Mandatory reading');
 return {...history,[event.key]:{date:event.date,completed:true,read:!!read}};
}
