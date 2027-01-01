// v1.11 sections 6, 7, dress events; Q173, Q240.
export function reputationRank(score){if(!Number.isInteger(score)||score<0||score>100)throw new RangeError('評判範囲');return score>=90?'S':score>=70?'A':score>=30?'B':score>=15?'C':'D';}
export function drawVisitors(day,environment,reputation,rules,rng){
 const v=rules.structured.visitors,rank=reputationRank(reputation);
 if(!day.isBusinessDay||environment.date!==day.date||!Number.isInteger(environment.weather)||!v.weatherPercent[environment.weather]||!v.seasonPercent[day.season]||!v.cafe.weekdayPercent[day.weekday]||!v.bar.weekdayPercent[day.weekday])throw Error('営業環境不一致');
 const dress=day.events.some(e=>e.kind==='dressStart'||e.kind==='dressEnd');
 function count(type){const c=v[type],special=type==='cafe'&&dress,variation=rng.integer(type+'Visitors',...v.randomRange);const numerator=c.base*v.weatherPercent[environment.weather]*c.weekdayPercent[day.weekday]*v.seasonPercent[day.season]*v.rankPercent[rank]*variation*(special?v.dressPercent:100);return {count:Math.min(special?v.dressCap:c.cap,Math.round(numerator/100**6)),variation};}
 const cafe=count('cafe'),bar=count('bar'),main=Math.round(cafe.count*v.mainCustomerPercent/100);
 return Object.freeze({date:day.date,rank,cafe:cafe.count,bar:bar.count,cafeVariation:cafe.variation,barVariation:bar.variation,mainCustomers:main,subCustomers:cafe.count-main});
}
