import {initialActivity,activityController} from './activity.js';
import {createRandom} from './random.js';
import {dailyContacts} from './contact.js';
import {initialTrust,applyContacts,applyConversation} from './trust.js';
import {initialCollection,selectContent,recordContent} from './collection.js';
import {initialSpecial,registerUnlocks,occurSpecial} from './specialConversation.js';
import {conversationCount,selectConversation} from './conversation.js';
export function initialExchange(data,calendar,seed){return {...initialActivity(data,calendar,seed),exchange:{trust:initialTrust(),collection:initialCollection(),special:initialSpecial(),periods:{},days:{},rescue:null}};}
export function exchangeDay(x,day,calendar,record,master,rng){
 if(x.days[day.date])throw Error('Duplicate exchange day');
 const contact=dailyContacts(day,record,rng),changes=applyContacts(x.trust,contact);x.trust=changes.state;x.special=registerUnlocks(x.special,changes.changes,day.date);
 const special=occurSpecial(master,x.special,x.collection,x.trust,contact,day.date);x.collection=special.collection;x.trust=special.trust;
 const days=calendar.filter(d=>d.isBusinessDay&&d.businessPeriod===day.businessPeriod),last=days.at(-1).date;
 let p=x.periods[day.businessPeriod];if(!p){const count=conversationCount(days,rng),pool=days.filter(d=>!d.events.some(e=>['main','ending','dressStart','dressEnd'].includes(e.kind)));const available=[...(pool.length>=count?pool:days)];const dates=[];for(let i=0;i<count;i++)dates.push(available.splice(rng.integer('conversation',0,available.length-1),1)[0].date);p=x.periods[day.businessPeriod]={dates:dates.sort(),done:[],missed:0};}
 const normal=[];const due=p.dates.filter(d=>d<=day.date).length;
 while(p.done.length<due){const candidate=selectConversation([day],[contact],rng,{previous:p.done.at(-1),special:special.events});if(!candidate)break;const collision=special.events.some(e=>e.person===candidate.person)||p.done.some(e=>e.person===candidate.person);if(collision&&day.date!==last)break;const item=selectContent(master,x.collection,candidate.person,x.trust.values[candidate.person],rng),key=`normal:${day.businessPeriod}:${p.done.length}`;const first=!x.collection.entries[item.id];x.collection=recordContent(master,x.collection,item.id,day.date,key);const r=applyConversation(x.trust,candidate.person,key);x.trust=r.state;x.special=registerUnlocks(x.special,r.changes,day.date);const event={...candidate,id:item.id,first,changes:r.changes};p.done.push(event);normal.push(event);}
 if(day.date===last)p.missed=p.dates.length-p.done.length;
 return x.days[day.date]={contact,work:changes.changes,special:special.events,normal};
}
export function rescueExchange(x,day,master){if(x.rescue!==null)throw Error('Duplicate rescue');const r=occurSpecial(master,x.special,x.collection,x.trust,{people:[]},day.date,true);x.collection=r.collection;x.trust=r.trust;x.rescue=r.events;return r.events;}
export function exchangeController(data,calendar,options){const base=activityController(data,calendar,options);return {...base,handle(state,day){const phase=state.progress.phase;if(phase==='specialRescue'){const s=structuredClone(state);rescueExchange(s.exchange,day,data.conversations);return s;}const s=base.handle(state,day);if(phase==='postEvents'){const rng=createRandom(s.random.seed,s.random);const record=exchangeDay(s.exchange,day,calendar,s.activityRecords.at(-1),data.conversations,rng);s.records.at(-1).exchange=structuredClone(record);s.random=rng.snapshot();}return s;}};}
