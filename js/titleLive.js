import {renderSave,importMessage,summaryText,saveModel} from './saveView.js';
import {renderHelp,renderHint} from './helpView.js';
import {renderSettings,fontSizes} from './settingsView.js';
import {titleModel,replacementMessage,renderTitleSummary,clearedMenu} from "./titleView.js";
import {renderRecords,archiveTarget} from "./recordView.js";
import {annualModel,renderAnnual} from "./annualView.js";
import {monthModel,renderMonth} from './monthView.js';
import {periodModel,renderPeriod} from './periodView.js';
import {dailyModel,renderDaily} from './dailyView.js';
import {eventModel,renderEvent,dressEventModel,renderDressInfo} from './eventView.js';
import {exchangeModel,renderExchangeTop,renderConversation,renderStory,renderBirthday,renderAlbum} from './exchangeView.js';
import {workModel,renderWorkView} from './workView.js';
import {holidayPolicyChange,holidayLinksModel,workPolicies} from './holidayLinks.js';
import {policies} from './salesView.js';
import {productAvailability} from './development.js';
import {holidayModel,renderHoliday} from './holidayView.js';
import {equipmentModel,renderEquipment} from './equipmentView.js';
import {productsModel,renderProducts} from './productsView.js';
import {salesModel,renderSales,batchPreview,categories,progressModel} from './salesView.js';
import {commonModel,tabs,menuItems,actionGate,noticeModel,buttonKind} from './commonLive.js';
import {defaults} from './preferences.js';
import {reportsLive} from './reportsLive.js';
import {exchangeLive} from './exchangeLive.js';
import {workLive} from './workLive.js';
import {holidayLive} from './holidayLive.js';
import {loadData} from './data.js';
import {buildCalendar} from './calendar.js';
import {initialEvents} from './eventController.js';
import {savedGame} from './saveSession.js';
import {businessLive} from './businessLive.js';
import {gameState} from './gameState.js';
const screen=document.querySelector('#screen');
function ask(message){const d=document.querySelector('#confirm-dialog');d.querySelector('p').textContent=message;d.returnValue='cancel';return new Promise(resolve=>{d.addEventListener('close',()=>resolve(d.returnValue==='yes'),{once:true});d.showModal()})}

function chooseProduct(r){const d=document.querySelector("#product-dialog"),list=d.querySelector(".choices");d.querySelector("h2").textContent=categories[r.category];list.replaceChildren();d.returnValue="";for(const p of r.choices){const b=document.createElement("button");b.textContent=`${p.name}　¥${p.price.toLocaleString("ja-JP")}　${p.tags.join("・")}`;b.onclick=()=>d.close(p.id);list.append(b)}return new Promise(resolve=>{d.addEventListener("close",()=>resolve(d.returnValue),{once:true});d.showModal()})}
function text(t){const p=document.createElement('p');p.textContent=t;screen.append(p)}
const gate=actionGate();
function showNotice(message,kind='normal'){const n=document.querySelector('#common-notice');n.hidden=!message;n.textContent=message;n.dataset.kind=kind;n.setAttribute('role',kind==='critical'?'alert':'status')}
function button(t,fn,disabled=false,parent=screen){const b=document.createElement('button');b.textContent=t;b.disabled=disabled;if(disabled)b.title='現在の条件では操作できません';b.classList.add(buttonKind(t));b.onclick=async()=>{if(b.disabled||gate.active)return;b.disabled=true;try{await gate.run(fn)}catch(e){showNotice('操作失敗：'+e.message)}finally{b.disabled=disabled}};parent.append(b)}
try{
 const data=await loadData(),calendar=buildCalendar(data.rules,data.events);
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('Aporia',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('save'))r.result.createObjectStore('save')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('データベースが使用中です'))});
 const session=savedGame({db,calendar,initial:()=>initialEvents(data,calendar,crypto.getRandomValues(new Uint32Array(1))[0])}),game=gameState(session,calendar);
 const business=businessLive(game,data,calendar),holiday=holidayLive(game,data,calendar);
 const work=workLive(game,data,calendar);
 const exchange=exchangeLive(game,data);
 const reports=reportsLive(game,data,calendar);
 const holidayUI={page:null,detail:null,all:false}; let running=null; const equipmentUI={open:false,detail:null,fromProduct:false}; const productUI={category:'F',filter:'all',detail:null};
 const personIcon=id=>{const img=document.createElement("img");img.src=`assets/icons/${id}.png`;img.alt=data.characters.find(c=>c.id===id)?.emoji??id;img.className="ui-icon";return img};
 function showRun(){screen.replaceChildren();if(!running)return;const r=running;if(r.mode==="single"){text("営業中…");return}text(`${r.plan.start}〜${r.plan.end}`);const m=progressModel(r.plan,r.baseline,r.progress);text(`${m.count} / ${m.total} 営業日完了`);const bar=document.createElement("progress");bar.max=m.total||1;bar.value=m.count;bar.setAttribute("aria-label","営業進捗");screen.append(bar);text(`${m.date}：${m.phase==="business"?"営業準備・計算中":m.phase==="prepare"||m.phase==="preEvents"||m.phase==="playerChoice"?"営業前":"営業結果・進行処理"}`)}
 async function advanceRun(mode,plan){const p=game.view().state.progress;running={mode,plan,baseline:p.completedBusinessDays,progress:p};try{if(mode==="single"){showRun();await new Promise(resolve=>setTimeout(resolve,1000))}await business.run(mode,true,p=>{if(running){running.progress=p;showRun()}})}finally{running=null;render(game.view())}}
 let exchangePage=null; const storyUI={detail:null}; const birthdayUI={detail:null}; const albumUI={detail:null,conversation:false}; const conversationUI={detail:null,unreadOnly:false};
 const recordUI={};
 let entered=false,archive=false,recordView=false,panel=null,tab='cafe';
 const $=id=>document.getElementById(id);
 function selectTab(id){tab=id;archive=id==='exchange';recordView=id==='records';panel=null;render(game.view());}
 function shell(v){const m=commonModel(v,entered,panel,tab,!!(entered&&v.state&&v.status==='ready'&&!v.busy&&business.queue().some(e=>e.stop)));const root=document.querySelector('.app');root.classList.toggle('title-app',!entered);root.classList.toggle('game-app',entered);root.setAttribute('aria-busy',String(v.busy));document.querySelector('.identity').hidden=entered;document.querySelector('footer').hidden=entered;$('common-header').hidden=!m.visible;$('common-tabs').hidden=!m.visible;$('common-summary').textContent=m.summary;$('common-logo').src=$('logo').src;const notice=noticeModel(v);showNotice(notice.message,notice.kind);$('common-menu').disabled=v.busy;$('common-tabs').replaceChildren();for(const [id,label] of tabs){const b=document.createElement('button');const img=document.createElement('img');img.src=`assets/icons/${id}.svg`;img.alt='';img.className='ui-icon';b.append(img,document.createTextNode(label+(id==='exchange'&&v.state&&m.visible?((n)=>n?` (${n})`: '')(exchangeModel(exchange.view()).unread):'')));b.setAttribute('aria-current',id===tab?'page':'false');b.disabled=!m.visible||v.busy;b.onclick=()=>{if(!gate.active&&!game.view().busy)selectTab(id)};$('common-tabs').append(b)}}
 function openPanel(id){panel=id;render(game.view())}
 function returnTitle(){entered=false;archive=false;recordView=false;tab='cafe';panel=null;render(game.view())}
 $('common-menu').onclick=()=>{const v=game.view();if(gate.active||v.busy||v.status!=='ready')return;const a=$('common-actions');a.replaceChildren();for(const [id,label] of menuItems){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('common-dialog').close();if(id==='title')returnTitle();else if(id!=='close')openPanel(id)};a.append(b)}$('common-dialog').showModal()};

 const media=matchMedia('(prefers-color-scheme: dark)');
 function apply(v){const x={...defaults.settings,...v.state?.settings};const dark=x.theme==='dark'||x.theme==='auto'&&media.matches;document.documentElement.dataset.theme=dark?'dark':'light';document.querySelector('#logo').src=`assets/butterfly-${dark?'night':'day'}.svg`;screen.style.fontSize=fontSizes[x.font]??'16px';}
 media.addEventListener('change',()=>apply(game.view()));
 async function download(){const f=await game.export();const url=URL.createObjectURL(new Blob([f.text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=f.filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function preferences(v){renderSettings(screen,v.state,async patch=>{try{await game.preferences(patch)}catch(e){showNotice(e.message)}},button,ask,openPanel);}
 function management(v){renderSave(screen,v,button,{download,read:async file=>{try{const c=await game.preview(await file.text());if(await ask(importMessage(c,v.hasSave))){await game.import(true);returnTitle()}}catch(e){showNotice('読み込み失敗：'+e.message)}},reset:async()=>{if(await ask('次のゲーム記録を削除します。設定は保持します。\n'+summaryText(saveModel(v).summary)+'\n取り消しはできません。')){await game.reset(true);returnTitle()}}});}
 function menu(){for(const [id,label] of menuItems.filter(([id])=>!['title','close'].includes(id)))button(label,()=>openPanel(id));}
 function summary(r){for(const [k,label] of [['cafe','昼'],['bar','夜'],['total','合計']]){const x=r[k];text(`${label}：来客 ${x.visitors}人／売上 ¥${x.revenue.toLocaleString()}／利益 ¥${x.profit.toLocaleString()}`)}}
 function render(v){screen.replaceChildren();$("sales-advance").replaceChildren();$("sales-advance").hidden=true;document.querySelector(".app").classList.remove("has-advance");apply(v);shell(v);if(v.busy){if(running)showRun();else text('処理中…');return}if(v.status==='failed'){text('保存失敗：進行停止中');button('再試行',()=>game.retry());button('緊急JSON書き出し',download);return}if(v.status!=='ready'){text('保存データを利用できません。他のタブやブラウザの設定を確認してください。');return}const s=v.state;
 if(panel){if(panel==='data'&&v.hasSave&&!v.readOnly)renderHint(screen,s,'data',button,id=>game.tutorial(id));if(panel==='annualArchive'&&v.readOnly){renderAnnual(screen,annualModel(s,calendar,data,exchange.view()),personIcon);}else if(panel==='settings')preferences(v);else if(panel==='data')management(v);else if(panel==='help'){renderHelp(screen,s,button,async()=>{if(v.hasSave&&await ask('初回案内の閲覧状態をリセットしますか？'))await game.tutorial(null)});}else if(panel==='about'){text('作品情報');text('Aporia — 非公式・非営利の二次創作ゲーム。正式な権利表記は未確定です。');}button('戻る',()=>{panel=null;render(game.view())});return}
 if(!entered)renderTitleSummary(screen,titleModel(v));
 if(entered&&v.readOnly&&tab!=='cafe'){button('思い出メニューへ',()=>selectTab('cafe'));}
 if(entered&&!archive&&!recordView&&['money','schedule'].includes(tab)){text(tab==='money'?'経営':'勤務');if(tab==='money'){text('所持金 ¥'+s.funds.toLocaleString('ja-JP'));if(equipmentUI.open){renderEquipment(screen,equipmentModel(data,s,calendar.find(d=>d.date===s.progress.date)),equipmentUI,()=>render(game.view()),()=>{equipmentUI.open=false;equipmentUI.detail=null;equipmentUI.fromProduct=false;render(game.view())});}else{button('設備管理',()=>{equipmentUI.open=true;equipmentUI.detail=null;equipmentUI.fromProduct=false;render(game.view())});renderProducts(screen,productsModel(data,s,calendar.find(d=>d.date===s.progress.date),productUI.category,productUI.filter),productUI,()=>render(game.view()),id=>{equipmentUI.open=true;equipmentUI.detail=id;equipmentUI.fromProduct=true;render(game.view())});}}else{renderWorkView(screen,workModel(work.view()),personIcon,button,work);}button('営業画面へ',()=>selectTab('cafe'));return}
 if(entered&&recordView){renderRecords(screen,s,calendar,data,recordUI,personIcon,()=>exchange.view(),e=>{const target=archiveTarget(e,data);exchangePage=target.page;storyUI.detail=target.page==='main'?target.detail:null;birthdayUI.detail=target.page==='birthday'?target.detail:null;albumUI.detail=target.page==='dress'?target.detail:null;albumUI.conversation=false;conversationUI.detail=target.page?.startsWith('CH')?target.detail:null;conversationUI.unreadOnly=false;selectTab('exchange')});if(!v.readOnly)renderHint(screen,s,'records',button,id=>game.tutorial(id));return}
 if(entered&&archive){const a=exchange.view(),m=exchangeModel(a);if(!exchangePage){renderExchangeTop(screen,m,button,personIcon,id=>{exchangePage=id;storyUI.detail=null;birthdayUI.detail=null;albumUI.detail=null;albumUI.conversation=false;conversationUI.detail=null;conversationUI.unreadOnly=false;render(game.view())});if(!v.readOnly)renderHint(screen,s,'exchange',button,id=>game.tutorial(id));return}button('交流へ戻る',()=>{exchangePage=null;render(game.view())});for(const p of m.people.filter(p=>p.id===exchangePage))renderConversation(screen,p,conversationUI,button,personIcon,()=>render(game.view()),id=>exchange.read(id));if(exchangePage==='main')renderStory(screen,a.main,storyUI,button,()=>render(game.view()),personIcon);if(exchangePage==='birthday')renderBirthday(screen,a.birthday,birthdayUI,button,personIcon,()=>render(game.view()),id=>exchange.readBirthday(id));if(exchangePage==='dress')renderAlbum(screen,a.dress,data.events,albumUI,button,personIcon,()=>render(game.view()),id=>exchange.readDress(id));button('戻る',()=>{archive=false;tab='cafe';render(game.view())});return}
 if(entered){
 if(v.readOnly){text('思い出を振り返る');renderTitleSummary(screen,titleModel(v));text('閲覧専用：営業・購入・開発はできません。');for(const [id,label] of clearedMenu(v))button(label,()=>{if(id==='annual'){panel='annualArchive';render(game.view())}else if(id==='records')selectTab('records');else if(id==='products')selectTab('money');else{exchangePage=id==='ending'?'main':id==='exchange'?null:id;storyUI.detail=id==='ending'?'MAIN06':null;birthdayUI.detail=null;albumUI.detail=null;albumUI.conversation=false;conversationUI.detail=null;selectTab('exchange')}});menu();button('タイトルへ',returnTitle);return;}
 text(`進行段階：${s.progress.phase}`);
 if(!v.readOnly){const phase=s.progress.phase,q=business.queue();
 if(q.length&&q.some(e=>e.stop)){screen.replaceChildren();renderEvent(screen,eventModel(q,data,s),button,personIcon,business.ack);return;}
 else if(!v.day.isBusinessDay){const h=holiday.view();text('火曜・定休日');
 if(phase==='periodReport'){const r=reports.view().periods.at(-1);if(r)renderPeriod(screen,periodModel(r,s,data),personIcon);}
 if(phase==='managementPrep'){renderHint(screen,s,'holiday',button,id=>game.tutorial(id));const m=holidayLinksModel(s,reports.view().periods.at(-1),work.view());const refresh=()=>render(game.view());const next=calendar.find(d=>d.date>v.day.date&&d.isBusinessDay);const change=patch=>game.change(x=>holidayPolicyChange(x,v.day,data,next,patch));if(['report','policy','agency'].includes(holidayUI.page)){if(holidayUI.page==='report'){if(m.report)renderPeriod(screen,periodModel(m.report,s,data),personIcon);}else if(holidayUI.page==='agency'){text('本日の代行予定・🧵は休日');for(const r of m.requests)text(`${({social:'交際部',force:'強行部',special:'特務部',negotiation:'交渉部'})[r.department]??r.department} ／ ${r.slot==='day'?'昼':'夜'} ／ ${r.people.map(id=>data.characters.find(c=>c.id===id)?.emoji??id).join('・')}`);if(!m.requests.length)text('依頼なし')}else{ text('経営・勤務方針');const q=document.createElement('select');for(const [id,label] of Object.entries(policies))q.add(new Option(label,id));q.value=m.policy;screen.append(q);const picks=document.createElement('div'),fields={};for(const c of Object.keys(categories)){const f=document.createElement('select');for(const p of productAvailability(data.products,s.development,s.reputation.unlocked,next).filter(p=>p.category===c))f.add(new Option(p.name,p.id));if([...f.options].some(o=>o.value===s.specified[c]))f.value=s.specified[c];fields[c]=f;const l=document.createElement('label');l.textContent=categories[c];l.append(f);picks.append(l)}screen.append(picks);q.onchange=()=>{picks.hidden=q.value!=='specified'};q.onchange();button('経営方針を確定',()=>change({policy:q.value,specified:Object.fromEntries(Object.entries(fields).map(([c,f])=>[c,f.value]))}));for(const [id,label] of Object.entries(workPolicies))button(label,()=>change({work:id}),m.work===id);}button('経営準備へ戻る',()=>{holidayUI.page=null;refresh()});}else{if(!holidayUI.page){const preview=q.find(e=>e.kind==='preview');if(preview)renderDressInfo(screen,dressEventModel(preview,data.events.find(e=>e.id===preview.id),s),personIcon);text(`評判 ${m.reputation} / 100`);for(const [id,label] of [['report','期間報告を再閲覧'],['policy','経営・勤務方針'],['agency','本日の代行予定']])button(label,()=>{holidayUI.page=id;refresh()});button('イベント停止設定',()=>openPanel('settings'));}renderHoliday(screen,holidayModel(h,data),holidayUI,refresh,button,holiday.invest,ask,()=>{holidayUI.page=null;holidayUI.detail=null;return holiday.advance()},equipmentModel(data,s,v.day).rows);}}else button('次へ',()=>holiday.advance());}
 else if(phase==='annualReport'){renderAnnual(screen,annualModel(s,calendar,data,exchange.view()),personIcon);button('エンディングへ',()=>reports.advance());}else if(phase==='ending'){text('エンディング確認済み');button('一年間の営業を終了',()=>reports.advance());}
 else if(phase==='playerChoice'){
 renderSales(screen,salesModel(data,s,v.day),button,business.choice,chooseProduct);for(const id of ['progress','work','sales'])renderHint(screen,s,id,button,id=>game.tutorial(id));
 const w=work.view();if(w){const detail=document.createElement('details');detail.className='sales-panel';const heading=document.createElement('summary');heading.textContent='本日の勤務・代行（'+w.requests.length+'件）';detail.append(heading);for(const slot of ['day','night']){const line=document.createElement('span');line.className='work-summary';line.append(document.createTextNode(slot==='day'?' 昼 ':' 夜 '));for(const e of w.entries.filter(e=>e.slot===slot&&e.kind==='store'))line.append(personIcon(e.person));heading.append(line)}const agency=document.createElement('span');agency.className='work-summary';agency.append(document.createTextNode(' 代行 '));for(const id of new Set(w.requests.flatMap(r=>r.people)))agency.append(personIcon(id));heading.append(agency);screen.append(detail);const info=t=>{const p=document.createElement('p');p.textContent=t;detail.append(p)};for(const slot of ['day','night']){info(slot==='day'?'昼':'夜');for(const e of w.entries.filter(e=>e.slot===slot))info(`${e.person}：${e.kind==='store'?({cook:'調理',cafe:'接客',bar:'バー接客',owner:'オーナー代理'}[e.role]??e.role):'代行'}`);}info('代行依頼');for(const r of w.requests)info(`${r.department} / ${r.slot} / ${r.people.join('・')}`);info(`自動勤務方針：${w.policy}`);if(w.external)text('外部代行のため勤務時間固定');text('🧵 本日の勤務：'+(w.slot==='day'?'昼':'夜'));for(const [id,label] of [['day','昼固定'],['night','夜固定'],['random','ランダム'],['CH01','CH01優先'],['CH02','CH02優先'],['CH03','CH03優先'],['CH04','CH04優先']])button(label,()=>work.policy(id),!w.editable||w.policy===id,detail);for(const [id,label] of [['day','本日は昼'],['night','本日は夜'],[null,'自動勤務に戻す']])button(label,()=>work.manual(id),!w.editable||!!w.external||w.manual===id);}
 const advance=$('sales-advance');advance.hidden=false;document.querySelector('.app').classList.add('has-advance');button('1日進行',()=>advanceRun('single'),false,advance);button('まとめ進行',async()=>{const p=batchPreview(calendar,v.day.date,s.policy.common,w?.policy??'未設定');if(await ask(`${p.start}〜${p.end}（最大${p.count}営業日）\nおすすめ：${p.policy}\n勤務方針：${p.workPolicy}\nイベント停止設定に従って途中停止します。`))await advanceRun('batch',p)},false,advance);
 }else if(phase==='dailyReport'){const r=s.records.at(-1);renderDaily(screen,dailyModel(r,data),personIcon);renderHint(screen,s,'reports',button,id=>game.tutorial(id));const advance=$('sales-advance');advance.hidden=false;document.querySelector('.app').classList.add('has-advance');button(calendar.find(d=>d.date>r.date)?.isBusinessDay===false?'経営準備へ':'次へ',()=>business.run('single',true),false,advance);}
 else button('進行する',()=>business.run('single',false));
 }
 button('営業記録',()=>{selectTab('records')});
 button('交流・思い出',()=>{selectTab('exchange')});
 menu();button('タイトルへ',()=>{entered=false;render(game.view())});return}

 const m=titleModel(v);
 button(m.continueLabel,()=>{entered=true;if(m.cleared){selectTab('cafe')}else render(game.view())},!m.hasSave);screen.lastElementChild.className=m.hasSave?'primary':'secondary';
 button('はじめから',async()=>{if(m.hasSave&&!await ask(replacementMessage(m)))return;if(!await ask('2024年5月9日から2025年5月9日までの営業を開始します。\n初期資金：¥500,000 ／ 評判：50'))return;await game.start(m.hasSave);entered=true;render(game.view())});screen.lastElementChild.className=m.hasSave?'secondary':'primary';
 menu();}
 game.subscribe(render);const result=await game.open();if(result.status!=='active')text('起動できません：'+result.status);
}catch(e){screen.replaceChildren();text('起動失敗：'+e.message)}
