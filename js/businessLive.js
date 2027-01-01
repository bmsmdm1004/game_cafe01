import {eventController} from './eventController.js';
// Explicit UI boundaries; all mutations still use the durable session.
export function businessLive(game,data,calendar){
 const c=eventController(data,calendar);
 const run=(mode='single',resume=false,onProgress)=>{const start=game.view().state.progress;return game.run({mode,onProgress,handle:c.handle,shouldStop:(s,d)=>c.shouldStop(s,d)||(['managementPrep','annualReport','ending'].includes(s.progress.phase))||(s.progress.phase==='playerChoice'&&(!resume||mode==='single'&&s.progress.date!==start.date))||(mode==='single'&&s.progress.phase==='dailyReport'&&!(resume&&start.phase==='dailyReport'))});};
 return {run,queue:()=>{const v=game.view();return c.queue(v.state,v.day)},ack:(key,read)=>game.change(s=>c.acknowledge(s,calendar.find(d=>d.date===s.progress.date),key,{read})),choice:opts=>game.change(s=>c.choice(s,opts))};
}
