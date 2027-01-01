// Dedicated phase dispatch. Effects must be supplied by the relevant feature modules.
const holiday=Object.freeze(['holidayUpdate','periodReport','managementPrep','holidayAgencyRecord']);
const final=Object.freeze(['finalUpdate','specialRescue','annualReport','ending']);
export function specialDayHandler(ordinary,handlers){
 return (state,day,mode)=>{
 const phase=state.progress.phase;
 const special=(!day.isBusinessDay&&holiday.includes(phase))||(day.isFinal&&final.includes(phase));
 if(!special)return ordinary(state,day,mode);
 const fn=handlers[phase];if(typeof fn!=='function')throw Error('Unconnected special phase: '+phase);
 const context={date:day.date,businessPeriod:day.businessPeriod,agencyWeek:day.agencyWeek,endingId:phase==='ending'?day.events.find(e=>e.kind==='ending')?.id:undefined};
 if(phase==='ending'&&!context.endingId)throw Error('Missing ending ID');
 return fn(state,context);
 };
}
