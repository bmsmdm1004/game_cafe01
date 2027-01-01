import {reportGroups,summarize} from './reports.js';
import {eventController} from './eventController.js';
export function reportsLive(game,data,calendar){
 const c=eventController(data,calendar);
 function view(){const {state:s}=game.view();const groups=reportGroups(s,calendar);return {...groups,annualPending:s.progress.phase==='annualReport'?summarize(s.records):null,days:calendar.map(d=>({date:d.date,isBusinessDay:d.isBusinessDay,completed:s.records.some(r=>r.date===d.date),record:s.records.find(r=>r.date===d.date)??null}))};}
 function advance(){const {state:s,day}=game.view();if(!['annualReport','ending'].includes(s.progress.phase)||s.progress.cleared||c.queue(s,day).length)throw Error('報告・イベント確認が必要です');const phase=s.progress.phase;return game.run({mode:'single',handle:c.handle,shouldStop:(n,d)=>n.progress.phase!==phase||c.shouldStop(n,d)});}
 return {view,advance};
}
