const persons=["je","tu","il/elle","nous","vous","ils/elles"];
const endings={er:["e","es","e","ons","ez","ent"],ir:["is","is","it","issons","issez","issent"],re:["s","s","","ons","ez","ent"]};
const irregular={"être":["suis","es","est","sommes","êtes","sont"],avoir:["ai","as","a","avons","avez","ont"],aller:["vais","vas","va","allons","allez","vont"],faire:["fais","fais","fait","faisons","faites","font"],prendre:["prends","prends","prend","prenons","prenez","prennent"]};
const regular={parler:"er",aimer:"er",travailler:"er",finir:"ir",choisir:"ir",attendre:"re",vendre:"re",habiter:"er"};
export const verbs=Object.freeze([...Object.keys(irregular),...Object.keys(regular)]);
export function conjugate(verb,person){
 if(!Number.isInteger(person)||person<0||person>5||!verbs.includes(verb))throw new RangeError("Unsupported verb or person");
 return irregular[verb]?.[person]??verb.slice(0,-2)+endings[regular[verb]][person];
}
export function conjugationExercises(verb){return persons.map((person,i)=>({id:"present."+verb+"."+i,prompt:person+" — "+verb,answer:conjugate(verb,i),explanation:"Present tense: "+person+" → "+conjugate(verb,i)}));}
export function gradeGrammar(value,answers){
 const tidy=s=>String(s).normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/,"").trim().replace(/\s+/g," ");
 const actual=tidy(value);
 return Boolean(actual)&&answers.some(a=>tidy(a)===actual);
}
