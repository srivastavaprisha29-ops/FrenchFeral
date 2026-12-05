export function cleanExtended(raw){
 const out={grammar:{},vocabulary:{},results:{},drafts:{}};
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
 const time=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
 for(const [id,v] of Object.entries(raw?.grammar||{}).slice(0,546)){
 if(!/^(present|passe-compose|imparfait|futur-proche|futur-simple|conditionnel|subjonctif)\.(être|avoir|aller|faire|prendre|parler|aimer|travailler|finir|choisir|attendre|vendre|habiter)\.[0-5]$/u.test(id)||!v||!count(v.attempts)||!v.attempts||!count(v.correct)||v.correct>v.attempts||!count(v.streak)||v.streak>5||!time(v.last)||!time(v.due))continue;
 out.grammar[id]={attempts:v.attempts,correct:v.correct,streak:v.streak,last:v.last,due:v.due};
 }
 for(const [id,v] of Object.entries(raw?.vocabulary||{}).slice(0,200)){
 if(!/^v(?:[0-9]|[12][0-9])-[0-9]$/.test(id)||!v||!count(v.attempts)||!v.attempts||!count(v.correct)||v.correct>v.attempts||!count(v.streak)||v.streak>5||!time(v.last)||!time(v.due))continue;
 out.vocabulary[id]={attempts:v.attempts,correct:v.correct,streak:v.streak,last:v.last,due:v.due};
 }
 for(const [id,v] of Object.entries(raw?.results||{}).slice(0,40)){
 if(!/^(listening|immersion|reading|placement)\.[a-z-]{1,24}$/.test(id)||!v||!count(v.score)||v.score>100||!time(v.last))continue;
 out.results[id]={score:v.score,last:v.last};
 }
 for(const id of ["research","email","argument","professional","transport","media","culture","internship"]){const v=raw?.drafts?.[id];if(v&&typeof v.text==="string"&&time(v.last))out.drafts[id]={text:v.text.slice(0,5000),last:v.last};}
 return out;
}
export function mergeExtended(remote,local){
 const a=cleanExtended(remote),b=cleanExtended(local);
 for(const group of ["grammar","vocabulary","results","drafts"])for(const [id,v] of Object.entries(b[group]))if(!a[group][id]||v.last>=a[group][id].last)a[group][id]=v;
 return a;
}

export function mergeExtendedDelta(remote,before,after,importing=false){
 const a=cleanExtended(remote),b=cleanExtended(before),c=cleanExtended(after);
 for(const group of ["grammar","vocabulary"])for(const [id,v] of Object.entries(c[group])){
 const old=b[group][id],r=a[group][id];
 if(JSON.stringify(old)===JSON.stringify(v))continue;
 if(importing){if(!r||v.last>r.last)a[group][id]=v;continue;}
 const attempts=Math.max(0,v.attempts-(old?.attempts||0)),correct=Math.max(0,v.correct-(old?.correct||0));
 if(!attempts)continue;
 const latest=!r||v.last>=r.last?v:r;
 const total=Math.min(1000000000,(r?.attempts||0)+attempts);
 a[group][id]={...latest,attempts:total,correct:Math.min(total,(r?.correct||0)+Math.min(attempts,correct))};
 }
 for(const group of ["results","drafts"])for(const [id,v] of Object.entries(c[group])){
 if(JSON.stringify(b[group][id])===JSON.stringify(v))continue;
 if(!a[group][id]||v.last>=a[group][id].last)a[group][id]=v;
 }
 return a;
}
