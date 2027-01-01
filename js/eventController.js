import {finalizePeriod} from './periodView.js';
import {finalizeMonth} from './monthView.js';
import {annualModel} from './annualView.js';
import {exchangeSnapshot} from './exchangeLive.js';
import {initialExchange,exchangeController} from './exchange.js';
import {eventQueue,completeEvent} from './events.js';
import {readStory} from './story.js';
import {occurBirthday} from './birthday.js';
import {registerUnlocks} from './specialConversation.js';
import {drawStickers} from './stickers.js';
import {closeAlbum,albumTotals} from './album.js';
import {readConversation} from './exchangeHistory.js';
import {createRandom} from './random.js';
export function initialEvents(data,calendar,seed){return {...initialExchange(data,calendar,seed),eventHistory:{},album:{},stickers:[],eventSettings:{birthday:true,special:true,firstNormal:true,stage:true},annual:null,monthly:{}};}
export function eventController(data,calendar,options){const base=exchangeController(data,calendar,options),master=data.events;
 const queue=(s,d)=>{
 const phase=s.progress.phase, x=s.exchange.days[d.date], out=eventQueue(d,phase,master,s.eventHistory,s.eventSettings);
 const add=(kind,key,id,stop)=>{if(!s.eventHistory[key]?.completed)out.push({kind,key,id,date:d.date,stop,mandatoryRead:false});};
 const stages=(changes,prefix)=>changes.filter(c=>c.stageAfter>c.stageBefore).forEach(c=>add('stage',`stage:${prefix}:${c.person}`,c.person,s.eventSettings.stage!==false));
 if(phase==='dailyReport'&&x){for(const [kind,items] of [['special',x.special],['normal',x.normal]])for(const [i,e] of items.entries()){const key=`exchange:${d.date}:${kind}:${i}`;if(kind==='special'||e.first)add(kind,key,e.id,s.eventSettings[kind==='special'?'special':'firstNormal']!==false);stages(e.changes,key);}}
 if(phase==='workStageNotice'&&x)stages(x.work,`work:${d.date}`);
 if(phase==='annualReport'&&s.exchange.rescue)for(const [i,e] of s.exchange.rescue.entries()){const key=`rescue:${d.date}:${i}`;add('special',key,e.id,s.eventSettings.special!==false);stages(e.changes,key);}
 return out;};
 function acknowledge(state,day,key,{read=false}={}){const s=structuredClone(state),e=queue(s,day)[0];if(!e||e.key!==key||s.progress.date!==day.date||s.progress.cleared)throw Error('Invalid event acknowledgement');
 if(e.kind==='main'||e.kind==='ending'){if(!read)throw Error('Mandatory reading');return readStory(s,day,master,e.id);}
 if(e.kind==='birthday'){const r=occurBirthday({...s,trust:s.exchange.trust},day,master,e.id,{read,settings:s.eventSettings});s.eventHistory=r.state.eventHistory;s.exchange.trust=r.state.trust;s.exchange.special=registerUnlocks(s.exchange.special,r.changes,day.date);return s;}
 if(['special','normal'].includes(e.kind)&&read)s.exchange.collection=readConversation(data.conversations,s.exchange.collection,e.id);
 if(e.kind==='dressEnd'){const m=master.find(x=>x.id===e.id);s.album=closeAlbum(s.album,m,s.records,s.eventHistory,s.stickers);}
 s.eventHistory=completeEvent(s.eventHistory,e,{read});return s;}
 function handle(state,day){let s=structuredClone(state);for(const e of queue(s,day)){if(e.stop)throw Error('Event acknowledgement required');s=acknowledge(s,day,e.key);}
 const phase=s.progress.phase;if(phase==='annualReport'){finalizeMonth(s,day,calendar,data);s.annual??={businessDays:s.records.length,dress:albumTotals(s.album),model:annualModel(s,calendar,data,exchangeSnapshot(s,data))};return s;}if(phase==='ending'){if(!s.annual)throw Error('Annual report required');return s;}
 s=base.handle(s,day);if(phase==='holidayUpdate'||phase==='finalUpdate')finalizePeriod(s,day,calendar,data);if(phase==='business'){const r=s.records.at(-1),rng=createRandom(s.random.seed,s.random),st=drawStickers(day,r.visitors.cafe,r.activity.schedule,rng);if(st){s.stickers.push(st);r.stickers=st;}s.random=rng.snapshot();}if(phase==='advance')finalizeMonth(s,day,calendar,data);return s;}
 return {...base,handle,queue,acknowledge,shouldStop:(s,d)=>queue(s,d).some(e=>e.stop)};}
