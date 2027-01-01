// Versioned deterministic non-cryptographic PRNG. Independent named streams.
export const STREAMS=Object.freeze(['weather','temperature','customers','cafeVisitors','barVisitors','barPrice','orders','recommendation','staff','agency','protagonist','contact','conversation','event']);
const MAX=4294967296;
function uint(x){return Number.isInteger(x)&&x>=0&&x<MAX;}
function hash(seed,name){let h=2166136261;for(const c of `${seed}:${name}`){h=Math.imul(h^c.charCodeAt(0),16777619);}return h>>>0;}
export function createRandom(seed,snapshot=null){
 if(!uint(seed))throw new RangeError('Invalid seed');
 const states=Object.fromEntries(STREAMS.map(n=>[n,hash(seed,n)]));
 if(snapshot!==null){if(snapshot.algorithm!=='mulberry32-v1'||snapshot.seed!==seed||!snapshot.states||Object.keys(snapshot.states).length!==STREAMS.length||!STREAMS.every(n=>uint(snapshot.states[n])))throw new Error('Invalid random snapshot');for(const n of STREAMS)states[n]=snapshot.states[n];}
 function nextUint(n){if(!STREAMS.includes(n))throw new Error('Unknown random stream');let t=states[n]=(states[n]+0x6D2B79F5)>>>0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return (t^(t>>>14))>>>0;}
 function next(n){return nextUint(n)/MAX;}
 function integer(n,min,max){const span=max-min+1;if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||span<1||span>MAX)throw new RangeError('Invalid integer range');const limit=MAX-MAX%span;let x;do{x=nextUint(n);}while(x>=limit);return min+x%span;}
 function weighted(n,weights){if(!Array.isArray(weights)||!weights.length||weights.some(w=>!Number.isFinite(w)||w<0))throw new RangeError('Invalid weights');const total=weights.reduce((a,b)=>a+b,0);if(!Number.isFinite(total)||total<=0)throw new RangeError('Invalid total');let r=next(n)*total;for(let i=0;i<weights.length;i++){r-=weights[i];if(r<0)return i;}return weights.findLastIndex(w=>w>0);}
 return Object.freeze({nextUint,next,integer,weighted,snapshot:()=>({algorithm:'mulberry32-v1',seed,states:{...states}})});
}
