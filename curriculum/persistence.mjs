export function cleanExtended(raw){
 const out={grammar:{},results:{},drafts:{}};
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
 const time=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
 for(const [id,v] of Object.entries(raw?.grammar||{}).slice(0,546)){
 if(!/^(present|passe-compose|imparfait|futur-proche|futur-simple|conditionnel|subjonctif)\.(être|avoir|aller|faire|prendre|parler|aimer|travailler|finir|choisir|attendre|vendre|habiter)\.[0-5]$/u.test(id)||!v||!count(v.attempts)||!v.attempts||!count(v.correct)||v.correct>v.attempts||!count(v.streak)||v.streak>5||!time(v.last)||!time(v.due))continue;
 out.grammar[id]={attempts:v.attempts,correct:v.correct,streak:v.streak,last:v.last,due:v.due};
 }
 for(const [id,v] of Object.entries(raw?.results||{}).slice(0,40)){
 if(!/^(listening|immersion|reading)\.[a-z-]{1,24}$/.test(id)||!v||!count(v.score)||v.score>100||!time(v.last))continue;
 out.results[id]={score:v.score,last:v.last};
 }
 for(const id of ["research","email","argument","professional"]){const v=raw?.drafts?.[id];if(v&&typeof v.text==="string"&&time(v.last))out.drafts[id]={text:v.text.slice(0,5000),last:v.last};}
 return out;
}
export function mergeExtended(remote,local){
 const a=cleanExtended(remote),b=cleanExtended(local);
 for(const group of ["grammar","results","drafts"])for(const [id,v] of Object.entries(b[group]))if(!a[group][id]||v.last>=a[group][id].last)a[group][id]=v;
 return a;
}
