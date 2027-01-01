// Single-slot IndexedDB storage foundation.
export function openSaveStore(factory=globalThis.indexedDB,name='Aporia'){
 if(!factory)return Promise.reject(new Error('IndexedDB unavailable'));
 return new Promise((resolve,reject)=>{const r=factory.open(name,1);
 r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('save'))r.result.createObjectStore('save');};
 r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Database upgrade blocked'));
 r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>db.close();resolve(createSaveStore(db));};});
}
export function createSaveStore(db){
 function transaction(mode,operation){return new Promise((resolve,reject)=>{let tx,result;try{tx=db.transaction('save',mode);tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(tx.error??new Error('Save transaction aborted'));tx.onerror=()=>reject(tx.error??new Error('Save transaction failed'));const req=operation(tx.objectStore('save'));req.onsuccess=()=>{result=req.result;};}catch(e){try{tx?.abort();}catch{}reject(e);}});}
 return {load:()=>transaction('readonly',s=>s.get('current')),save:state=>{if(!state||typeof state!=='object'||Array.isArray(state))return Promise.reject(new Error('Invalid save state'));let snapshot;try{snapshot=structuredClone(state);}catch(e){return Promise.reject(e);}return transaction('readwrite',s=>s.put(snapshot,'current'));},close:()=>db.close()};
}
