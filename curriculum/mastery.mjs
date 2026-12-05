const DAY=86400000;
export const intervals=[0,1,3,7,14,30];
export function recordAttempt(state,id,correct,now=Date.now()){
 const old=Object.hasOwn(state,id)?state[id]:{};
 const streak=correct?Math.min(5,(old.streak||0)+1):0;
 return {...state,[id]:{attempts:(old.attempts||0)+1,correct:(old.correct||0)+Number(correct),streak,due:now+intervals[streak]*DAY,last:now}};
}
export function revisionQueue(state,now=Date.now()){
 return Object.entries(state).filter(([,v])=>v.due<=now).sort((a,b)=>a[1].streak-b[1].streak||a[1].due-b[1].due||a[0].localeCompare(b[0])).map(([id])=>id);
}
export function masteryScore(entry){return entry?.attempts?Math.round(100*entry.correct/entry.attempts):null;}
export function loadMastery(storage){
 try{const raw=JSON.parse(storage.getItem("frenchferal.grammar.v1")||"{}");return Object.fromEntries(Object.entries(raw||{}).filter(([id,v])=>/^[a-z-]+\.[\p{L}]+\.[0-5]$/u.test(id)&&v&&Number.isSafeInteger(v.attempts)&&v.attempts>0&&Number.isSafeInteger(v.correct)&&v.correct>=0&&v.correct<=v.attempts&&Number.isInteger(v.streak)&&v.streak>=0&&v.streak<=5&&Number.isFinite(v.due)&&Number.isFinite(v.last)));}catch{return {};}
}
export function saveMastery(storage,state){try{storage.setItem("frenchferal.grammar.v1",JSON.stringify(state));return true;}catch{return false;}}
