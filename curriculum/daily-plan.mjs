import {verbs,tenses} from "./grammar.mjs";
import {revisionQueue} from "./mastery.mjs";
export function dailyPlan({lessons,level,weakIds=[],mastery={},dailyId,dailyComplete=false,now=Date.now()}){
 const eligible=lessons.filter(l=>l.level<=level);
 const weak=eligible.filter(l=>weakIds.includes(l.id)).slice(0,2);
 const groups=new Map();
 for(const id of revisionQueue(mastery,now)){
 const [tense,verb]=id.split(".");
 if(!tenses.includes(tense)||!verbs.includes(verb))continue;
 const key=tense+"."+verb;
 if(!groups.has(key))groups.set(key,{id,tense,verb,count:0});
 groups.get(key).count++;
 }
 const tasks=weak.map(l=>({kind:"review",id:l.id,title:l.title,minutes:2}));
 for(const g of [...groups.values()].slice(0,2))tasks.push({kind:"grammar",id:g.id,title:g.verb+" — "+g.tense,minutes:3,due:g.count});
 const lesson=eligible.find(l=>l.id===dailyId);
 if(lesson&&!dailyComplete)tasks.push({kind:"lesson",id:lesson.id,title:lesson.title,minutes:8});
 if(!groups.size&&!Object.keys(mastery).length)tasks.push({kind:"grammar",id:"present.être.0",title:"être — present",minutes:3,due:0});
 return {tasks,minutes:tasks.reduce((n,t)=>n+t.minutes,0)};
}
