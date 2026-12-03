import {lessons} from "./content.mjs";
import {recordAttempt} from "./mastery.mjs";
import {gradeGrammar} from "./grammar.mjs";
export const deck=lessons.flatMap(l=>l.vocab.map(([fr,en],i)=>({id:"v"+l.id+"-"+i,fr,en,level:l.level})));
export function nextWord(state,level,now=Date.now()){
 const eligible=deck.filter(w=>w.level<=level);
 return eligible.filter(w=>state[w.id]?.due<=now).sort((a,b)=>state[a.id].due-state[b.id].due)[0]??eligible.find(w=>!state[w.id])??null;
}
const alternatives={"enchanté / enchantée":["enchanté","enchantée"],"je suis allé(e)":["je suis allé","je suis allée"],"ne… pas":["ne pas","ne ... pas"],"a return ticket":["a round-trip ticket","a round trip ticket"],"the tap":["the faucet"],"to go":["takeaway","to take away"],"for here":["to have here"],"yet":["however","nevertheless"],"to postpone":["to reschedule"],"to verify":["to check"]};
export function gradeWord(word,direction,value){if(!["fr","en"].includes(direction))return false;const expected=word[direction];return gradeGrammar(value,[expected,...(alternatives[expected]??[])]);}
export function attemptWord(state,id,correct,now=Date.now()){if(!deck.some(w=>w.id===id))throw new RangeError("Unknown word");return recordAttempt(state,id,correct,now);}
