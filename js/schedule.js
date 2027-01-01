// Shared daily occupancy; full staffing and department rules belong to later modules.
const slots=['day','night'];
const roles={cook:['CH04','CH07'],cafe:['CH01','CH02','CH03','CH06','CH08','CH09','CH05'],bar:['CH10','CH03','CH08','CH01','CH06','CH07','CH09'],owner:['CH00']};
export function createSchedule(day){return {date:day.date,entries:[]};}
export function addActivity(schedule,day,characters,entry){
 if(schedule.date!==day.date||!Array.isArray(schedule.entries))throw Error('予定日不一致');
 const {person,slot,kind,role,requestId}=entry;
 if(!characters.some(c=>c.id===person)||!slots.includes(slot)||!['store','agency'].includes(kind))throw Error('不正な予定');
 if(schedule.entries.some(e=>e.person===person&&e.slot===slot))throw Error('時間帯重複');
 if(kind==='store'){
  if(!day.isBusinessDay||!roles[role]?.includes(person)||((role==='cook'||role==='cafe')&&slot!=='day')||(role==='bar'&&slot!=='night'))throw Error('店舗勤務条件');
  if(schedule.entries.some(e=>e.person===person&&e.kind==='store'))throw Error('店舗昼夜重複');
 }else{
  if(typeof requestId!=='string'||!requestId.trim()|| (person==='CH00'&&!day.isBusinessDay))throw Error('代行条件');
  if(schedule.entries.some(e=>e.person===person&&e.kind==='agency'))throw Error('代行重複');
 }
 return {...schedule,entries:[...schedule.entries,kind==='store'?{person,slot,kind,role}:{person,slot,kind,requestId}]};
}
export function validateSchedule(schedule,day,characters){
 if(schedule.date!==day.date||!Array.isArray(schedule.entries))throw Error('予定日不一致');
 return schedule.entries.reduce((s,e)=>addActivity(s,day,characters,e),createSchedule(day));
}
export function activityAt(schedule,person,slot){return schedule.entries.find(e=>e.person===person&&e.slot===slot)??null;}
export function isAvailable(schedule,person,slot){return !activityAt(schedule,person,slot);}
