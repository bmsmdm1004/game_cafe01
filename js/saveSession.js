import {autosaveSession} from './autosave.js';
import {recoveryStore} from './recovery.js';
import {saveCodec} from './saveVersion.js';
import {jsonTransfer,gameSummary} from './saveJson.js';
import {tabLock} from './tabLock.js';
import {saveFailure} from './saveFailure.js';
import {applyPreferences} from './preferences.js';
import {validateProgress} from './progress.js';
export function savedGame({db,calendar,initial,locks,validate=()=>true}){
 const codec=saveCodec(s=>{validateProgress(calendar,s.progress);if(!Array.isArray(s.records)||s.records.length!==s.progress.completedBusinessDays)throw Error('Invalid records');return validate(s)});
 const lock=tabLock(locks),raw=recoveryStore(db,v=>{return codec.verify(v)});
 const store={async save(s){lock.assertWritable();await (replacing?raw.replace(codec.encode(s)):raw.save(codec.encode(s)));hasSave=true;replacing=false}};
 let session,transfer,failure,busy=false,hasSave=false,replacing=false;
 function attach(s){session=autosaveSession(calendar,s,store);transfer=jsonTransfer(codec,store,gameSummary);failure=saveFailure(session,transfer)}
 async function exclusive(fn){lock.assertWritable();if(busy)throw Error('Operation busy');busy=true;try{return await fn()}finally{busy=false}}
 function ready(){if(session.status()!=='ready')throw Error('Save blocked')}
 return {async open(){return lock.acquire(async()=>{const r=await raw.load();if(r.status==='corrupt')throw Error('Both saves corrupt');const v=r.status==='recoverable'?await raw.restore():r.state;const s=v?codec.decode(v).state:applyPreferences(initial(),r.preferences??{});codec.encode(s);attach(s);hasSave=!!v;return {state:session.snapshot(),hasSave,recovered:r.status==='recoverable'}})},
 preferences:patch=>exclusive(async()=>{ready();transfer.cancel();const next=applyPreferences(session.snapshot(),patch);if(hasSave)return session.change(()=>next);await raw.preferences({settings:next.settings,eventSettings:next.eventSettings});attach(next);return next}),reset:confirmed=>exclusive(async()=>{ready();if(confirmed!==true)throw Error('Reset not confirmed');const old=session.snapshot(),next=applyPreferences(initial(),{settings:old.settings??{},eventSettings:old.eventSettings??{}});await raw.clear({settings:next.settings,eventSettings:next.eventSettings});attach(next);hasSave=false;replacing=false;return next}),change:fn=>exclusive(()=>{ready();transfer.cancel();return session.change(fn)}),run:opts=>exclusive(()=>{ready();transfer.cancel();return session.run(opts)}),retry:()=>exclusive(()=>failure.retry()),export:date=>exclusive(()=>session.status()==='failed'?failure.export(date):transfer.export(session.snapshot(),date)),preview:text=>exclusive(()=>{ready();return transfer.preview(text,session.snapshot())}),import:confirmed=>exclusive(async()=>{ready();const s=await transfer.commit(confirmed);attach(s);hasSave=true;return s}),async start(confirmed=false){return exclusive(async()=>{ready();if(hasSave&&!confirmed)throw Error("Replacement not confirmed");const old=session.snapshot(),s=initial();if(old.settings)s.settings=structuredClone(old.settings);if(old.eventSettings)s.eventSettings=structuredClone(old.eventSettings);replacing=true;await session.change(()=>s);transfer.cancel();return session.snapshot()})},hasSave:()=>hasSave,snapshot:()=>session?.snapshot(),status:()=>session?.status(),async close(){if(busy||session?.status()==='failed')throw Error('Unsaved operation');await lock.release();session=undefined}};
}
