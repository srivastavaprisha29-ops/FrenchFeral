import test from "node:test";import assert from "node:assert/strict";import {advancedUnits,assessReading,wordCount} from "../curriculum/advanced.mjs";
test("each unit has valid reading and writing activities",()=>{assert.equal(advancedUnits.length,8);assert.equal(new Set(advancedUnits.map(u=>u.id)).size,8);for(const u of advancedUnits){assert.ok(u.text&&u.writing&&u.criteria.length>=3);assert.equal(assessReading(u,u.correct).correct,true);assert.equal(assessReading(u,(u.correct+1)%u.choices.length).correct,false);}});
test("French word counting",()=>{assert.equal(wordCount("J’aime l’histoire de Paris."),4);assert.equal(wordCount("  "),0);assert.equal(wordCount("peut-être"),1);});
test("invalid reading answer",()=>assert.throws(()=>assessReading(advancedUnits[0],99),RangeError));

import {cleanExtended} from "../curriculum/persistence.mjs";
test("all advanced drafts and scores survive sanitization",()=>{const drafts=Object.fromEntries(advancedUnits.map(u=>[u.id,{text:"Mon texte",last:1}]));const results=Object.fromEntries(advancedUnits.map(u=>["reading."+u.id,{score:100,last:1}]));assert.deepEqual(cleanExtended({drafts,results}).drafts,drafts);assert.deepEqual(cleanExtended({drafts,results}).results,results);});
