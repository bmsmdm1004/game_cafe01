const DAY=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);
function parse(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('日付形式');const t=Date.parse(s+'T00:00:00Z');if(!Number.isFinite(t)||iso(t)!==s)throw Error('不正日付');return t;}
const weekday=t=>new Date(t).getUTCDay();
export function buildCalendar(rules,events){
 const {start,end,closedWeekday,businessDays}=rules.structured;
 if(closedWeekday!=='Tuesday')throw Error('定休日設定');
 const a=parse(start),b=parse(end);if(b<a)throw Error('期間設定');
 const monday=a-((weekday(a)+6)%7)*DAY;
 const days=[];let period=1,completed=0;
 for(let t=a;t<=b;t+=DAY){const date=iso(t),w=weekday(t),month=Number(date.slice(5,7)),open=w!==2;
 const marks=[];for(const e of events){if(e.type==='main'&&e.date===date)marks.push({id:e.id,kind:e.ending?'ending':'main'});if(e.type==='dress'){if(e.previewDate===date)marks.push({id:e.id,kind:'preview'});if(date>=e.date&&date<=e.endDate)marks.push({id:e.id,kind:date===e.date?'dressStart':'dressEnd'});}if(e.type==='birthday'&&e.date){const birthday=parse(e.date);if(iso(birthday-(weekday(birthday)===2?DAY:0))===date)marks.push({id:e.id,kind:'birthday'});}}
 if(open)completed++;
 days.push(Object.freeze({date,weekday:w,weekdayLabel:'日月火水木金土'[w],isBusinessDay:open,businessDayNumber:open?completed:null,scheduledBusinessDaysThroughDate:completed,season:month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter',monthKey:date.slice(0,7),businessPeriod:period,agencyWeek:Math.floor((t-monday)/(7*DAY))+1,events:Object.freeze(marks.map(Object.freeze)),isFinal:t===b}));
 if(!open)period++;
 }
 if(completed!==businessDays)throw Error('営業日数不一致');return Object.freeze(days);
}
