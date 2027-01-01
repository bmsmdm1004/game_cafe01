import {completePhase,validateProgress} from './progress.js';
// Pure synchronous phase handler: return a new JSON-compatible model, never perform external side effects.
// Commit hook must atomically persist the entire candidate before returning successfully.
export function runProgress(calendar,initial,{mode='single',handle,commit,shouldStop=()=>false}={}){
 if(!['single','batch'].includes(mode)||typeof handle!=='function'||typeof commit!=='function')throw Error('invalid runner options');
 let state=structuredClone(initial);validateProgress(calendar,state.progress);const start=state.progress.date;
 for(let n=0;n<4000;n++){
 const p=state.progress;if(p.cleared)return {state,reason:'cleared'};
 const day=calendar[validateProgress(calendar,p)];
 if(mode==='batch'&&!day.isBusinessDay)return {state,reason:'holiday'};
 if(mode==='single'&&p.date!==start)return {state,reason:'nextDay'};
 if(mode==='batch'&&['annualReport','ending','dressResult'].includes(p.phase))return {state,reason:p.phase};
 if(shouldStop(structuredClone(state),day,mode))return {state,reason:'event'};
 const candidate=handle(structuredClone(state),day,mode);
 if(!candidate||typeof candidate!=='object'||typeof candidate.then==='function')throw Error('invalid handler result');
 candidate.progress=completePhase(calendar,p,p);
 const result=commit(structuredClone(candidate));if(result&&typeof result.then==='function')throw Error('async commit unsupported');
 state=candidate;
 }
 throw Error('phase limit');
}
