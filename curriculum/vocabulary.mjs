import {lessons} from "./content.mjs";
import {recordAttempt} from "./mastery.mjs";
import {gradeGrammar} from "./grammar.mjs";
export const deck=lessons.flatMap(l=>l.vocab.map(([fr,en],i)=>({id:"v"+l.id+"-"+i,fr,en,level:l.level})));
export function nextWord(state,level,now=Date.now()){
 const eligible=deck.filter(w=>w.level<=level);
 return eligible.filter(w=>state[w.id]?.due<=now).sort((a,b)=>state[a.id].due-state[b.id].due)[0]??eligible.find(w=>!state[w.id])??null;
}
export function gradeWord(word,direction,value){return gradeGrammar(value,[direction==="fr"?word.fr:word.en]);}
export function attemptWord(state,id,correct,now=Date.now()){if(!deck.some(w=>w.id===id))throw new RangeError("Unknown word");return recordAttempt(state,id,correct,now);}
