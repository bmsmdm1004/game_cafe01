import {CONTACT_TARGETS} from './contact.js';
const weights={same:50,follow:20,management:20,accompany:10};
export function conversationCount(days,rng){const open=days.filter(d=>d.isBusinessDay);if(!open.length)return 0;if(open.some(d=>d.isFinal))return 1;return 1+rng.weighted('conversation',[50,50]);}
// Pure candidate selection. Caller supplies confirmed contacts and prior occurrences.
export function selectConversation(days,contacts,rng,{previous=null,special=[]}={}){
 const byDate=new Map(contacts.map(c=>[c.date,c]));let pool=[];
 for(const d of days.filter(d=>d.isBusinessDay)){const c=byDate.get(d.date);if(!c)continue;for(const route of Object.keys(weights))for(const person of new Set(c.routes[route]??[])){if(!CONTACT_TARGETS.includes(person)||(route==='management'&&person!=='CH05'))throw Error('Invalid conversation contact');pool.push({date:d.date,person,route,eventDay:(d.events??[]).some(e=>['main','ending','dressStart','dressEnd'].includes(e.kind))});}}
 if(!pool.length)return null;
 const prefer=predicate=>{const p=pool.filter(predicate);if(p.length)pool=p;};
 prefer(c=>!special.some(s=>s.date===c.date&&s.person===c.person));
 prefer(c=>!c.eventDay);
 if(previous){const rank=c=>(c.person===previous.person?2:0)+(c.date===previous.date?1:0);const best=Math.min(...pool.map(rank));pool=pool.filter(c=>rank(c)===best);}
 const routes=Object.keys(weights).filter(r=>pool.some(c=>c.route===r));const route=routes[rng.weighted('conversation',routes.map(r=>weights[r]))];const candidates=pool.filter(c=>c.route===route);const {date,person}=candidates[rng.integer('conversation',0,candidates.length-1)];return {date,person,route};
}
