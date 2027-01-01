import {eventQueue,completeEvent} from './events.js';
export function storyQueue(state,day,master){return eventQueue(day,state.progress.phase,master,state.eventHistory??{}).filter(e=>['main','ending'].includes(e.kind));}
export function readStory(state,day,master,id){const event=storyQueue(state,day,master)[0];if(!event||event.id!==id||state.progress.date!==day.date||state.progress.cleared)throw Error('Invalid story phase');return {...state,eventHistory:completeEvent(state.eventHistory??{},event,{read:true})};}
export function storyBlocked(state,day,master){return storyQueue(state,day,master).length>0;}
export function storyArchive(state,master){return master.filter(e=>e.type==='main').map(e=>{const h=state.eventHistory?.[e.id+':'+(e.ending?'ending':'main')];return {id:e.id,unlocked:!!h?.completed,title:h?.completed?e.title:null,body:h?.completed?e.body:null,date:h?.completed?e.date:null,ending:e.ending};});}
