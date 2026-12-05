import test from "node:test";
import assert from "node:assert/strict";
import {conjugate,conjugationExercises,gradeGrammar,verbs} from "../curriculum/grammar.mjs";
test("regular and irregular present",()=>{assert.equal(conjugate("finir",3),"finissons");assert.equal(conjugate("attendre",2),"attend");assert.equal(conjugate("être",4),"êtes");assert.equal(conjugate("prendre",5),"prennent");assert.throws(()=>conjugate("partir",0));});
test("six exercises per supported verb",()=>{assert.equal(verbs.length,13);for(const v of verbs)assert.equal(conjugationExercises(v).length,6);});
test("strict accents and accepted variants",()=>{assert.equal(gradeGrammar("etes",["êtes"]),false);assert.equal(gradeGrammar("J’ai.",["j'ai"]),true);assert.equal(gradeGrammar("oui",["non","oui"]),true);});

test("additional tenses and agreement",()=>{assert.equal(conjugate("être",0,"imparfait"),"étais");assert.equal(conjugate("aller",5,"passe-compose",true),"sont allées");assert.equal(conjugate("faire",3,"futur-simple"),"ferons");assert.equal(conjugate("prendre",3,"subjonctif"),"prenions");assert.equal(conjugate("avoir",4,"conditionnel"),"auriez");assert.equal(conjugate("finir",0,"futur-proche"),"vais finir");assert.equal(conjugate("vendre",2,"passe-compose"),"a vendu");});

test("formal singular and plural vous agreement",()=>{const q=conjugationExercises("aller","passe-compose")[4];for(const a of ["êtes allé","êtes allée","êtes allés","êtes allées"])assert.ok(gradeGrammar(a,q.answers));assert.equal(gradeGrammar("êtes aller",q.answers),false);assert.equal(gradeGrammar("êtes allé",conjugationExercises("aller","passe-compose")[3].answers),false);});
