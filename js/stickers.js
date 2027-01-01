// Q171: daily integer percentage, rounded total, uniform actual service staff.
const dates=['2024-05-25','2024-05-26'];
export function drawStickers(day,visitors,schedule,rng){
 if(!dates.includes(day.date))return null;
 if(!day.isBusinessDay||schedule.date!==day.date||!Number.isInteger(visitors)||visitors<0||visitors>100)throw Error('Invalid florist record');
 const people=schedule.entries.filter(e=>e.kind==='store'&&e.slot==='day'&&(e.role==='cafe'||e.role==='owner')).map(e=>e.person).sort();
 if(!people.length||new Set(people).size!==people.length)throw Error('Invalid service staff');
 const rate=rng.integer('event',50,80),total=Math.round(visitors*rate/100),counts=Object.fromEntries(people.map(p=>[p,0]));
 for(let i=0;i<total;i++)counts[people[rng.integer('event',0,people.length-1)]]++;
 return {date:day.date,visitors,rate,total,counts};
}
export function summarizeStickers(records){
 if(records.length!==2||!dates.every(d=>records.some(r=>r.date===d)))throw Error('Two distinct florist days required');
 const counts={};let total=0;
 for(const r of records){if(!Number.isInteger(r.total)||r.total<0||Object.values(r.counts).some(n=>!Number.isInteger(n)||n<0)||Object.values(r.counts).reduce((a,b)=>a+b,0)!==r.total)throw Error('Invalid sticker totals');total+=r.total;for(const [p,n] of Object.entries(r.counts))counts[p]=(counts[p]??0)+n;}
 return {total,counts:Object.fromEntries(Object.entries(counts).sort(([a],[b])=>a.localeCompare(b)))};
}
