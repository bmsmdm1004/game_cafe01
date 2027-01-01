// Hold the exclusive browser lock for the entire writable session.
export function tabLock(locks=globalThis.navigator?.locks,name='Aporia:writer'){
 let status='idle',releaseHold,task;
 async function acquire(loadLatest){
  if(status==='active'||status==='checking')throw Error('Lock already in use');
  if(!locks?.request){status='unsupported';return {status};}
  status='checking';
  return new Promise(resolve=>{
   task=Promise.resolve().then(()=>locks.request(name,{mode:'exclusive',ifAvailable:true},async lock=>{
    if(!lock){status='blocked';resolve({status});return;}
    try{const state=await loadLatest();const hold=new Promise(r=>{releaseHold=r;});status='active';resolve({status,state});await hold;}
    catch(error){status='error';resolve({status,error});}
    finally{releaseHold=undefined;if(status==='active'||status==='closing')status='idle';}
   })).catch(error=>{status='error';resolve({status,error});});
  });
 }
 function assertWritable(){if(status!=='active')throw Error('Writable tab lock required');}
 async function release(){if(status==='checking')throw Error('Lock acquisition pending');if(status==='active'){status='closing';releaseHold();await task;}}
 return {acquire,release,assertWritable,status:()=>status};
}
