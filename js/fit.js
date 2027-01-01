// v1.11 section 8, Q173: preserve fractional suitability.
const seasons=['spring','summer','autumn','winter'];
function value(a,i,n){if(!Array.isArray(a)||a.length!==n||!Number.isInteger(i)||i<0||i>=n||!Number.isFinite(a[i])||a[i]<0||a[i]>100)throw Error('適合度データ不正');return a[i];}
export function productFit(product,day,environment,customer=null){
 if(!day.isBusinessDay||day.date!==environment.date)throw Error('営業環境不一致');
 const f=product.fit,c=i=>value(f.customer,i,7);
 const base=15*value(f.weather,environment.weather,5)+30*value(f.temperature,environment.temperatureBand,5)+15*value(f.season,seasons.indexOf(day.season),4);
 if(customer!==null)return (base+40*c(customer))/100;
 if(environment.mainCustomer===environment.subCustomer)throw Error('客層重複');
 return (base+28*c(environment.mainCustomer)+12*c(environment.subCustomer))/100;
}
