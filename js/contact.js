// Daily contact routes; trust mutation is deliberately separate.
export const CONTACT_TARGETS=Object.freeze(['CH01','CH02','CH03','CH04','CH05']);
export function dailyContacts(day,record,rng){
 if(record.date!==day.date||record.schedule?.date!==day.date)throw Error('Contact date mismatch');
 const routes={same:[],follow:[],management:[],accompany:[]};
 if(day.isBusinessDay){
 const entries=record.schedule.entries,slot=record.slot;
 if(!['day','night'].includes(slot)||!entries.some(e=>e.person==='CH00'&&e.kind==='store'&&e.slot===slot))throw Error('Missing protagonist shift');
 const pool=s=>CONTACT_TARGETS.filter(p=>entries.some(e=>e.person===p&&e.kind==='store'&&e.slot===s));
 routes.same=pool(slot);
 if(!record.external&&rng.weighted('contact',[30,70])===0){const other=slot==='day'?'night':'day',candidates=pool(other);const eligible=candidates.length?candidates:pool(slot);if(eligible.length)routes.follow=[eligible[rng.integer('contact',0,eligible.length-1)]];}
 if(rng.weighted('contact',[50,50])===0)routes.management=['CH05'];
 if(record.external?.type==='accompany')routes.accompany=CONTACT_TARGETS.filter(p=>record.external.people.includes(p));
 }
 const people=CONTACT_TARGETS.filter(p=>Object.values(routes).some(a=>a.includes(p))).map(person=>({person,routes:Object.keys(routes).filter(k=>routes[k].includes(person)),incrementHundredths:record.policy===person&&person!=='CH05'?50:35}));
 return {date:day.date,routes,people};
}
