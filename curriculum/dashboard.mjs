import {verbs,tenses} from "./grammar.mjs";
import {revisionQueue} from "./mastery.mjs";
const DAY=86400000;
export function summarizeGrammar(state,now=Date.now()){
 const valid=Object.fromEntries(Object.entries(state).filter(([id])=>{const [t,v,p]=id.split(".");return tenses.includes(t)&&verbs.includes(v)&&/^[0-5]$/.test(p);}));
 const entries=Object.values(valid);
 const topics=tenses.map(tense=>{
 const forms=Object.entries(valid).filter(([id])=>id.startsWith(tense+".")).map(([,v])=>v);
 const attempts=forms.reduce((n,v)=>n+v.attempts,0),correct=forms.reduce((n,v)=>n+v.correct,0);
 return {tense,attempts,accuracy:attempts?Math.round(100*correct/attempts):null,practiced:forms.length,total:verbs.length*6,due:forms.filter(v=>v.due<=now).length};
 });
 const due=revisionQueue(valid,now);
 const calendar=Array.from({length:7},(_,i)=>({day:i,count:entries.filter(v=>i===0?v.due<now+DAY:v.due>=now+i*DAY&&v.due<now+(i+1)*DAY).length}));
 return {practiced:entries.length,total:verbs.length*tenses.length*6,due:due.length,topics,calendar,recommendation:due[0]??null};
}
export function curriculumProgress(lessons,studied,checked){
 return [1,2,3].map((level,i)=>{const group=lessons.filter(l=>l.level===level);return {level:["A1","A2","B1"][i],total:group.length,studied:group.filter(l=>studied(l.id)).length,passed:group.filter(l=>checked(l.id)).length};});
}
