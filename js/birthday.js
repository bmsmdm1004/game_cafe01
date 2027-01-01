import {eventQueue,completeEvent} from './events.js';
import {applyConversation} from './trust.js';
export function birthdayQueue(state,day,master,settings={}){return eventQueue(day,state.progress.phase,master,state.eventHistory??{},settings).filter(e=>e.kind==='birthday');}
export function occurBirthday(state,day,master,id,{read=false,settings={}}={}){
 if(state.progress.date!==day.date||state.progress.phase!=='preEvents'||state.progress.cleared)throw Error('Invalid birthday phase');
 const queue=eventQueue(day,'preEvents',master,state.eventHistory??{},settings),event=queue[0];
 if(!event||event.kind!=='birthday'||event.id!==id)throw Error('Invalid birthday event');
 const m=master.find(x=>x.id===id);if(![0,2].includes(m.trustGain))throw Error('Invalid birthday gain');
 const result=m.trustGain===2?applyConversation(state.trust,m.characterId,'birthday:'+id):{state:state.trust,changes:[]};
 return {state:{...state,trust:result.state,eventHistory:completeEvent(state.eventHistory??{},event,{read})},changes:result.changes};
}
export function birthdayArchive(state,master){return master.filter(e=>e.type==='birthday').map(e=>{const h=state.eventHistory?.[e.id+':birthday'];return {id:e.id,characterId:e.characterId,individual:e.trustGain===2,unlocked:!!h?.completed,read:!!h?.read,date:h?.date??null,title:h?.completed?e.title:null,body:h?.completed?e.body:null};});}
export function readBirthday(state,id){const key=id+':birthday',h=state.eventHistory?.[key];if(!h?.completed)throw Error('Birthday locked');return {...state,eventHistory:{...state.eventHistory,[key]:{...h,read:true}}};}
