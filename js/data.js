export const names=['products','equipment','characters','conversations','events','rules'];
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
export function validate(d){
 for(const [k,n] of Object.entries({products:48,equipment:15,characters:22,conversations:60,events:22})){check(Array.isArray(d[k])&&d[k].length===n,k+' 件数');check(new Set(d[k].map(x=>x.id)).size===n,k+' ID重複');}
 const p=new Map(d.products.map(x=>[x.id,x])), c=new Set(d.characters.map(x=>x.id));
 for(const x of p.values()){check(Number.isInteger(x.price)&&x.price>0,x.id+' 価格');for(const [k,n] of Object.entries({weather:5,temperature:5,customer:7,season:4}))check(x.fit[k]?.length===n&&x.fit[k].every(v=>[0,25,50,75,100].includes(v)),x.id+' 適合度');}
 check(d.equipment.flatMap(x=>x.prices).length===27,'設備段階');check(d.equipment.flatMap(x=>x.prices).reduce((a,b)=>a+b,0)===34335000,'設備総額');
 for(const x of d.conversations)check(c.has(x.characterId),x.id+' 人物参照');
 for(const x of d.events){if(x.characterId)check(c.has(x.characterId),x.id+' 人物参照');if(x.type==='dress'){check(x.products.length===3&&x.products.every(id=>p.has(id)),x.id+' 商品参照');check(x.menuAliases?.length===3&&x.menuAliases.every((a,i)=>a.productId===x.products[i]),x.id+' 限定名');}}
 check(d.rules.sourceVersion==='1.11'&&d.rules.structured.weather.monthlyWeights.length===12,'ルール版・天候');return d;
}
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x;}
export async function loadData(base=new URL('../data/',import.meta.url),fetcher=fetch){const entries=await Promise.all(names.map(async n=>{const res=await fetcher(new URL(n+'.json',base));if(!res.ok)throw Error(n+' 読込失敗: '+res.status);return [n,await res.json()]}));return freeze(validate(Object.fromEntries(entries)));}
