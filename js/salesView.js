import {productAvailability} from './development.js';
export const categories={F:'フード',S:'スイーツ',D:'ドリンク'};
export const policies={demand:'需要重視',profit:'利益重視',awareness:'人気育成',specified:'指定商品'};
export function salesModel(data,s,day){
 if(s.progress.phase!=='playerChoice'||s.today?.date!==day.date)return null;
 const t=s.today,e=t.environment,available=productAvailability(data.products,s.development,s.reputation.unlocked,day);
 available.sort((a,b)=>['regular','initialLimited','development','achievement','seasonal'].indexOf(a.unlock)-['regular','initialLimited','development','achievement','seasonal'].indexOf(b.unlock));
 const row=p=>({id:p.id,name:t.dress?.menu.find(a=>a.productId===p.id)?.draftName||p.name,price:p.price,tags:p.tags,description:p.monthlyDescription?.[Number(day.date.slice(5,7))]??null});
 return {weather:['晴れ','曇り','雨','荒天','雪'][e.weather],temperature:e.temperature,main:['会社員','学生','家族連れ','観光客','友人グループ','カップル','年配客'][e.mainCustomer],sub:['会社員','学生','家族連れ','観光客','友人グループ','カップル','年配客'][e.subCustomer],dress:t.dress?.name??null,policy:s.policy.common,manual:Object.keys(t.manual).length>0,rows:Object.keys(categories).map(c=>({category:c,selected:row(available.find(p=>p.id===t.menu.recommended[c])),manual:!!t.manual[c],choices:available.filter(p=>p.category===c&&(!t.menu.eventId||t.menu.offered.includes(p.id))).map(row),specified:available.filter(p=>p.category===c).map(row),specifiedId:s.specified[c]}))};
}
export function renderSales(root,m,button,change,choose){
 const el=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e};
 const panel=title=>{const p=el('section',undefined,'sales-panel');p.append(el('h2',title));root.append(p);return p};
 const env=panel('本日の営業');env.append(el('p',`${m.weather}　${m.temperature}℃`),el('p',`主な客層：${m.main}　／　副客層：${m.sub}`));env.append(el('p','天候・気温・客層を参考におすすめを選びましょう。'));if(m.dress)env.append(el('p',m.dress));
 const rec=panel('本日のおすすめ');const select=(items,value)=>{const q=el('select');for(const p of items){const o=el('option',`${p.name}　¥${p.price.toLocaleString('ja-JP')}`);o.value=p.id;q.append(o)}if(items.some(p=>p.id===value))q.value=value;return q};
 for(const r of m.rows){const p=r.selected,card=el('div',undefined,'sales-item'),img=el('img');img.src=`assets/icons/${p.id}.svg`;img.alt='';const info=el('div');info.append(el('h3',categories[r.category]+(r.manual?'（手動）':'')),el('strong',p.name),el('p',`¥${p.price.toLocaleString('ja-JP')}　${p.tags.join('・')}`));if(p.description)info.append(el('p',p.description));card.append(img,info);rec.append(card);button('変更',async()=>{const id=await choose(r);if(id)await change({manual:{[r.category]:id}})},false,rec);}
 if(m.manual)button('自動選択に戻す',()=>change({reset:true}),false,rec);
 const settings=el('details',undefined,'sales-panel');settings.append(el('summary','自動おすすめ方針：'+policies[m.policy]));root.append(settings);const q=el('select');for(const [id,label] of Object.entries(policies)){const o=el('option',label);o.value=id;q.append(o)}q.value=m.policy;q.setAttribute('aria-label','自動おすすめ方針');settings.append(q);const picks=el('div');settings.append(picks);const fields={};for(const r of m.rows){const l=el('label',categories[r.category]);fields[r.category]=select(r.specified,r.specifiedId??r.selected.id);l.append(fields[r.category]);picks.append(l)}const toggle=()=>{picks.hidden=q.value!=='specified'};q.onchange=toggle;toggle();button('方針を確定',()=>change({policy:{common:q.value},...(q.value==='specified'?{specified:Object.fromEntries(Object.entries(fields).map(([c,f])=>[c,f.value]))}:{})}),false,settings);
}

export function batchPreview(calendar,date,policy,workPolicy){const days=calendar.filter(d=>d.date>=date);const stop=days.findIndex(d=>!d.isBusinessDay);const run=stop<0?days:days.slice(0,stop);return {start:date,end:run.at(-1)?.date??date,count:run.length,policy:policies[policy]??policy,workPolicy};}

export function progressModel(plan,baseline,p){return {count:Math.max(0,Math.min(plan.count,p.completedBusinessDays-baseline)),total:plan.count,date:p.date,phase:p.phase};}
