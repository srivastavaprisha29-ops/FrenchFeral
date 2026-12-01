import test from "node:test";
import assert from "node:assert/strict";
import {conjugate,conjugationExercises,gradeGrammar,verbs} from "../curriculum/grammar.mjs";
test("regular and irregular present",()=>{assert.equal(conjugate("finir",3),"finissons");assert.equal(conjugate("attendre",2),"attend");assert.equal(conjugate("être",4),"êtes");assert.equal(conjugate("prendre",5),"prennent");assert.throws(()=>conjugate("partir",0));});
test("six exercises per supported verb",()=>{assert.equal(verbs.length,13);for(const v of verbs)assert.equal(conjugationExercises(v).length,6);});
test("strict accents and accepted variants",()=>{assert.equal(gradeGrammar("etes",["êtes"]),false);assert.equal(gradeGrammar("J’ai.",["j'ai"]),true);assert.equal(gradeGrammar("oui",["non","oui"]),true);});
