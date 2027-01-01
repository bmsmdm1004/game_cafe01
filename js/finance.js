// v1.11 sections 9, 11, 20; Q173, Q239–240. Round cafe unit cost before multiplying.
const integer=(n)=>Number.isSafeInteger(n)&&n>=0;
function percent(n,max){if(!integer(n)||n>max)throw Error('設備補正不正');return n;}
export function unitCost(p,effects={}){if(!integer(p.price)||!integer(p.costPercent)||p.costPercent>100)throw Error('商品価格・原価不正');return Math.round(p.price*p.costPercent*(100-percent(effects.costReductionPercent?.[p.category]??0,100))/10000);}
function totals(revenue,cost){if(!integer(revenue)||!integer(cost)||cost>revenue)throw Error('収支不正');return {revenue,cost,profit:revenue-cost};}
export function calculateFinance({products,day,visitors,orders,funds,effects={},rules},rng){
 if(!day.isBusinessDay||visitors.date!==day.date||orders.date!==day.date||!integer(funds)||!integer(visitors.bar)||!integer(visitors.cafe))throw Error('営業条件不正');
 const config=rules.structured.finance;const priceBoost=percent(effects.barPricePercent??0,15),costReduction=percent(effects.barCostReductionPercent??0,20);
 const items={};let revenue=0,cost=0,units=0;for(const [id,n] of Object.entries(orders.sales)){const p=products.find(p=>p.id===id);if(!p||!integer(n)||n>visitors.cafe)throw Error('販売数不正');const r=totals(p.price*n,unitCost(p,effects)*n);items[id]={units:n,...r};revenue+=r.revenue;cost+=r.cost;units+=n;}
 if(units!==orders.totalUnits||units<visitors.cafe||units>visitors.cafe*3)throw Error('注文集計不正');
 const cafe=totals(revenue,cost);const variation=rng.integer('barPrice',...config.barPriceVariation);const rawRevenue=visitors.bar*config.barBasePrice*variation*(100+priceBoost)/10000;const bar=totals(Math.round(rawRevenue),Math.round(rawRevenue*config.barCostPercent*(100-costReduction)/10000));const total=totals(cafe.revenue+bar.revenue,cafe.cost+bar.cost);const closingFunds=funds+total.profit;if(!integer(closingFunds))throw Error('資金範囲不正');return {date:day.date,items,cafe,bar:{...bar,variation},total,openingFunds:funds,closingFunds};
}
