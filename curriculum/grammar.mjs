const persons=["je","tu","il/elle","nous","vous","ils/elles"];
const endings={er:["e","es","e","ons","ez","ent"],ir:["is","is","it","issons","issez","issent"],re:["s","s","","ons","ez","ent"]};
const irregular={"être":["suis","es","est","sommes","êtes","sont"],avoir:["ai","as","a","avons","avez","ont"],aller:["vais","vas","va","allons","allez","vont"],faire:["fais","fais","fait","faisons","faites","font"],prendre:["prends","prends","prend","prenons","prenez","prennent"]};
const regular={parler:"er",aimer:"er",travailler:"er",finir:"ir",choisir:"ir",attendre:"re",vendre:"re",habiter:"er"};
export const verbs=Object.freeze([...Object.keys(irregular),...Object.keys(regular)]);
function present(verb,person){
 if(!Number.isInteger(person)||person<0||person>5||!verbs.includes(verb))throw new RangeError("Unsupported verb or person");
 return irregular[verb]?.[person]??verb.slice(0,-2)+endings[regular[verb]][person];
}
export const tenses=Object.freeze(["present","passe-compose","imparfait","futur-proche","futur-simple","conditionnel","subjonctif"]);
const futureStems={"être":"ser",avoir:"aur",aller:"ir",faire:"fer"};
const participles={"être":"été",avoir:"eu",aller:"allé",faire:"fait",prendre:"pris"};
const subj={"être":["sois","sois","soit","soyons","soyez","soient"],avoir:["aie","aies","ait","ayons","ayez","aient"],aller:["aille","ailles","aille","allions","alliez","aillent"],faire:["fasse","fasses","fasse","fassions","fassiez","fassent"]};
const imperfectEnd=["ais","ais","ait","ions","iez","aient"];
export function conjugate(verb,person,tense="present",feminine=false,plural=person>=3){
 const p=present(verb,person);
 if(!tenses.includes(tense))throw new RangeError("Unsupported tense");
 const stem=verb==="être"?"ét":present(verb,3).slice(0,-3);
 const future=futureStems[verb]??(verb.endsWith("re")?verb.slice(0,-1):verb);
 switch(tense){
 case "present":return p;
 case "imparfait":return stem+imperfectEnd[person];
 case "futur-proche":return present("aller",person)+" "+verb;
 case "futur-simple":return future+["ai","as","a","ons","ez","ont"][person];
 case "conditionnel":return future+imperfectEnd[person];
 case "passe-compose":{
 const pp=participles[verb]??verb.slice(0,-2)+({er:"é",ir:"i",re:"u"}[regular[verb]]);
 return present(verb==="aller"?"être":"avoir",person)+" "+pp+(verb==="aller"?(feminine?"e":"")+(plural?"s":""):"");
 }
 case "subjonctif":return subj[verb]?.[person]??((person===3||person===4)?stem:present(verb,5).slice(0,-3))+["e","es","e","ions","iez","ent"][person];
 }
}
export function conjugationExercises(verb,tense="present"){return persons.map((person,i)=>{const answer=conjugate(verb,i,tense);return {id:tense+"."+verb+"."+i,prompt:person+" — "+verb,answer,answers:[...new Set([answer,conjugate(verb,i,tense,true),...(verb==="aller"&&tense==="passe-compose"&&i===4?[conjugate(verb,i,tense,false,false),conjugate(verb,i,tense,true,false)]:[])])],explanation:tense+": "+person+" → "+answer};});}
export function gradeGrammar(value,answers){
 const tidy=s=>String(s).normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/,"").trim().replace(/\s+/g," ");
 const actual=tidy(value);
 return Boolean(actual)&&answers.some(a=>tidy(a)===actual);
}
