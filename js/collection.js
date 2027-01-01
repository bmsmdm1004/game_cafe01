import {trustStage} from './trust.js';
export const initialCollection=()=>({entries:{},occurrences:{}});
export function selectContent(master,state,person,trust,rng){
 const stage=trustStage(trust)-1;
 const groups=[master.filter(x=>x.characterId===person&&x.type==='common'),master.filter(x=>x.characterId===person&&x.type==='stage'&&x.stage===stage)];
 if(groups.some(g=>!g.length))throw Error('Missing conversation group');
 const selected=rng.weighted('conversation',[70,30]);
 const fresh=groups.map(g=>g.filter(x=>!state.entries[x.id]));
 const pool=fresh[selected].length?fresh[selected]:fresh[1-selected].length?fresh[1-selected]:groups[selected];
 return pool[rng.integer('conversation',0,pool.length-1)];
}
export function recordContent(master,state,id,date,occurrenceId){
 const item=master.find(x=>x.id===id);if(!item||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!occurrenceId)throw Error('Invalid occurrence');
 if(Object.hasOwn(state.occurrences,occurrenceId)){if(state.occurrences[occurrenceId].id!==id||state.occurrences[occurrenceId].date!==date)throw Error('Occurrence conflict');return state;}
 if(item.type==='special'&&state.entries[id])throw Error('Special already occurred');
 const next=structuredClone(state);const entry=next.entries[id]??{firstDate:date,count:0,read:false};entry.count++;next.entries[id]=entry;next.occurrences[occurrenceId]={id,date};return next;
}
export function markRead(state,id){if(!state.entries[id])throw Error('Not occurred');const next=structuredClone(state);next.entries[id].read=true;return next;}
