import {investmentOptions} from './investmentOptions.js';
import {eventController} from './eventController.js';
import {equipmentLevel} from './equipment.js';
import {developmentOptions} from './development.js';
export function holidayLive(game,data,calendar){
 const c=eventController(data,calendar);
 function view(){const {state:s,day}=game.view();if(day.isBusinessDay)throw Error('定休日のみ');const options=investmentOptions(data,s);return {options,newKeys:s.progress.phase==='managementPrep'?(s.investmentNew?.fresh??[]):[],phase:s.progress.phase,report:s.periods.at(-1),equipment:data.equipment.map(e=>({id:e.id,name:e.name,level:equipmentLevel(s.equipment,e.id),active:equipmentLevel(s.equipment,e.id,day.date),price:e.prices[equipmentLevel(s.equipment,e.id)]??null})),development:developmentOptions(data.products,data.equipment,s.development,s.equipment,s.funds).map(p=>({...p,name:data.products.find(x=>x.id===p.id).name})),funds:s.funds};}
 function advance(){const {state:s,day}=game.view();if(day.isBusinessDay)throw Error('定休日のみ');const start=s.progress.phase;return game.run({mode:'single',handle:c.handle,shouldStop:(n,d)=>c.shouldStop(n,d)||(['periodReport','managementPrep','holidayAgencyRecord'].includes(n.progress.phase)&&n.progress.phase!==start)});}
 return {view,advance,invest:(kind,id)=>game.change(s=>c.invest(s,kind,id))};
}
