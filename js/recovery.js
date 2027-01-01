// Recovery-only previous snapshot, committed atomically with current.
export function recoveryStore(db,validate){
 if(typeof validate!=='function')throw Error('Validator required');
 const valid=v=>{try{return v!==undefined&&validate(structuredClone(v))!==false}catch{return false}};
 function transact(mode,fn){return new Promise((resolve,reject)=>{let tx,result;try{tx=db.transaction('save',mode);tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error??Error('Recovery transaction aborted'));tx.onerror=()=>reject(tx.error??Error('Recovery transaction failed'));fn(tx.objectStore('save'),v=>{result=v},()=>tx.abort());}catch(e){try{tx?.abort()}catch{}reject(e)}})}
 function read(s,key,fn){const r=s.get(key);r.onsuccess=()=>fn(r.result)}
 return {
 save(value){let snapshot;try{snapshot=structuredClone(value);if(!valid(snapshot))throw Error('Invalid save')}catch(e){return Promise.reject(e)}return transact('readwrite',(s,done)=>read(s,'current',old=>{if(valid(old))s.put(old,'previous');s.put(snapshot,'current');done(undefined)}))},
 replace(value){const snapshot=structuredClone(value);if(!valid(snapshot))return Promise.reject(Error("Invalid save"));return transact("readwrite",(s,done)=>{s.put(snapshot,"current");s.put(snapshot,"previous");done(undefined)})},
 preferences(value){return transact("readwrite",(s,done)=>{s.put(structuredClone(value),"preferences");done(undefined)})},
 clear(value){return transact("readwrite",(s,done)=>{s.delete("current");s.delete("previous");s.put(structuredClone(value),"preferences");done(undefined)})},
 load(){return transact('readonly',(s,done)=>read(s,'current',current=>{if(valid(current))return done({status:'normal',state:current});read(s,'previous',previous=>{if(valid(previous))return done({status:'recoverable',state:previous});if(current===undefined&&previous===undefined)return read(s,'preferences',preferences=>done({status:'empty',preferences}));done({status:'corrupt'})})}))},
 restore(){return transact('readwrite',(s,done,abort)=>read(s,'current',current=>{if(valid(current))return abort();read(s,'previous',previous=>{if(!valid(previous))return abort();s.put(previous,'current');done(previous)})}))}
 };
}
