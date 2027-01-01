export const tabs=[['cafe','営業'],['money','経営'],['schedule','勤務'],['exchange','交流'],['records','記録']];
export function commonModel(v,entered,panel,tab,eventStop=false){const s=v.state;const dedicated=['annualReport','ending'].includes(s?.progress.phase)||eventStop;const visible=!!(entered&&s&&v.status==='ready'&&!panel&&!dedicated);const r=s?.reputation.reputation;const rank=r>=90?'S':r>=70?'A':r>=30?'B':r>=15?'C':'D';return {visible,tab,summary:s?`${s.progress.date} ｜ ¥${s.funds.toLocaleString('ja-JP')} ｜ 評判 ${rank} ｜ ${s.progress.completedBusinessDays}/314日`:''};}

export const menuItems=[['settings','設定'],['help','遊び方'],['data','保存管理'],['about','作品情報'],['title','タイトルへ'],['close','閉じる']];

// UI-only guard: includes the time spent waiting for confirmation.
export function actionGate(){let active=false;return {get active(){return active},async run(fn){if(active)return false;active=true;try{await fn();return true}finally{active=false}}}}
export function noticeModel(v,local=''){return v.status==='failed'?{kind:'critical',message:v.error||'保存に失敗しました。再試行または緊急書き出しを行ってください。'}:{kind:'normal',message:local||v.error||''}}
export function buttonKind(label){return ['データ初期化'].includes(label)?'danger':['1日進行','次へ','進行する','続きから','はじめから','再試行','経営準備を終了','エンディングへ','一年間の営業を終了'].includes(label)?'primary':'secondary'}
