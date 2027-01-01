import {eventController} from './eventController.js';
export function workLive(game,data,calendar){
 const c=eventController(data,calendar);
 function view(){const {state:s,day}=game.view();const t=s.workToday;if(!t||t.date!==day.date)return null;return {entries:t.assignment.schedule.entries,requests:t.base.plan.requests,external:t.assignment.external,slot:t.assignment.slot,policy:s.workPolicy,manual:t.manual,editable:day.isBusinessDay&&s.progress.phase==='playerChoice'&&!s.progress.cleared};}
 return {view,manual:slot=>game.change(s=>c.workChoice(s,{manual:slot})),policy:policy=>game.change(s=>c.workChoice(s,{policy}))};
}
