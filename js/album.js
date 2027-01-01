import {summarizeStickers} from './stickers.js';
const valid=n=>Number.isSafeInteger(n)&&n>=0;
export function closeAlbum(album,event,records,history,stickers=[]){
 if(event.type!=='dress'||album[event.id])throw Error('Invalid or duplicate album');
 const dates=[event.date,event.endDate];
 const days=dates.map((date,i)=>{const matches=records.filter(r=>r.date===date);if(matches.length!==1)throw Error('Missing or duplicate day');const r=matches[0];if(r.dress?.id!==event.id||r.dress.dayNumber!==i+1||!valid(r.visitors?.cafe)||!valid(r.finance?.cafe?.revenue)||r.activity?.schedule?.date!==date)throw Error('Invalid daily record');return {date,visitors:r.visitors.cafe,revenue:r.finance.cafe.revenue,staff:r.activity.schedule.entries.filter(e=>e.kind==='store'&&e.slot==='day').map(e=>({person:e.person,role:e.role})),menu:structuredClone(r.dress.menu),costumes:structuredClone(r.dress.costumes)};});
 if(!history[event.id+':dressStart']?.completed)throw Error('Group conversation not completed');
 const entry={id:event.id,name:event.name,dates,days,visitors:days.reduce((a,d)=>a+d.visitors,0),revenue:days.reduce((a,d)=>a+d.revenue,0),conversationKey:event.id+':dressStart'};
 if(event.date==='2024-05-25'){if(!days.every(d=>stickers.some(s=>s.date===d.date&&s.visitors===d.visitors)))throw Error('Sticker visitor mismatch');entry.stickers=summarizeStickers(stickers);}
 return {...album,[event.id]:entry};
}
export function albumSlots(master,album){return master.filter(e=>e.type==='dress').map(e=>album[e.id]?{id:e.id,unlocked:true,record:structuredClone(album[e.id])}:{id:e.id,unlocked:false});}
export function albumTotals(album){return Object.values(album).reduce((a,e)=>({events:a.events+1,days:a.days+e.days.length,visitors:a.visitors+e.visitors,revenue:a.revenue+e.revenue}),{events:0,days:0,visitors:0,revenue:0});}
