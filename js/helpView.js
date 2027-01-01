export const topics=Object.freeze([
['sales','営業','天候・客層を確認し、フード・スイーツ・ドリンクのおすすめを選びます。'],
['work','勤務・代行','昼夜の勤務と代行予定を確認します。外部代行がある日は勤務時間が固定されます。'],
['progress','進行','1日進行またはまとめ進行を選びます。必須イベントや設定したイベントで停止します。'],
['reports','報告','営業結果やおすすめ評価を確認できます。詳細は折り畳み項目を開いて確認します。'],
['holiday','経営準備','火曜日は定休日です。設備購入・商品開発・経営方針の変更ができます。'],
['exchange','交流','信頼度や発生済み会話を確認できます。再閲覧で信頼度は増えません。'],
['records','記録','カレンダーから過去の営業結果や各種報告を閲覧できます。'],
['data','データ管理','オートセーブは1枠です。JSONを書き出してバックアップできます。ブラウザのデータ削除には注意してください。']].map(Object.freeze));
export function helpModel(state){return topics.map(([id,title,body])=>({id,title,body,seen:(state?.tutorialSeen??[]).includes(id)}))}
export function pendingHelp(state,id){return state?.settings?.tutorial!==false&&helpModel(state).some(t=>t.id===id&&!t.seen)}
export function updateHelp(state,id){const next=structuredClone(state);if(id===null)next.tutorialSeen=[];else{if(!topics.some(t=>t[0]===id))throw Error('Unknown tutorial');next.tutorialSeen=[...new Set([...(next.tutorialSeen??[]),id])]}return next}
export function renderHelp(root,state,button,reset){const h=document.createElement('h2');h.textContent='遊び方';root.append(h);for(const t of helpModel(state)){const d=document.createElement('details');d.className='settings-section';const s=document.createElement('summary');s.textContent=t.title;const p=document.createElement('p');p.textContent=t.body;d.append(s,p);root.append(d)}button('初回案内の閲覧状態をリセット',reset)}
export function renderHint(root,state,id,button,ack){if(!pendingHelp(state,id))return;const t=helpModel(state).find(t=>t.id===id),d=document.createElement('aside');d.className='settings-section';const p=document.createElement('p');p.textContent=`初回案内：${t.title} — ${t.body}`;d.append(p);button('確認・閉じる',()=>ack(id),false,d);root.prepend(d)}
