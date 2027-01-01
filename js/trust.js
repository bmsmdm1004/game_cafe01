import {CONTACT_TARGETS} from './contact.js';
export const initialTrust=()=>({values:Object.fromEntries(CONTACT_TARGETS.map(p=>[p,0])),applied:{}});
export function trustStage(n){if(!Number.isInteger(n)||n<0||n>10000)throw Error('Invalid trust');return n>=7000?3:n>=2000?2:1;}
function apply(state,key,changes){
 if(Object.hasOwn(state.applied,key))return {state,changes:[],duplicate:true};
 const next=structuredClone(state),results=[];
 for(const [person,amount] of changes){if(!CONTACT_TARGETS.includes(person)||!Number.isInteger(amount)||amount<0)throw Error('Invalid trust change');const before=next.values[person],stageBefore=trustStage(before),after=Math.min(10000,before+amount);next.values[person]=after;results.push({person,before,after,delta:after-before,stageBefore,stageAfter:trustStage(after),specialUnlocked:before<7000&&after>=7000});}
 next.applied[key]=true;return {state:next,changes:results,duplicate:false};
}
export function applyContacts(state,contact){if(!/^\d{4}-\d{2}-\d{2}$/.test(contact.date))throw Error('Invalid date');const seen=new Set();const changes=contact.people.map(p=>{if(seen.has(p.person)||![35,50].includes(p.incrementHundredths)||(p.person==='CH05'&&p.incrementHundredths===50))throw Error('Invalid contact');seen.add(p.person);return [p.person,p.incrementHundredths];});return apply(state,'day:'+contact.date,changes);}
export function applyConversation(state,person,occurrenceId){if(typeof occurrenceId!=='string'||!occurrenceId.trim())throw Error('Invalid occurrence');return apply(state,'conversation:'+occurrenceId,[[person,200]]);}
