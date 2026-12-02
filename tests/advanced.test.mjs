import test from "node:test";import assert from "node:assert/strict";import {advancedUnits,assessReading,wordCount} from "../curriculum/advanced.mjs";
test("each unit has valid reading and writing activities",()=>{assert.equal(advancedUnits.length,4);assert.equal(new Set(advancedUnits.map(u=>u.id)).size,4);for(const u of advancedUnits){assert.ok(u.text&&u.writing&&u.criteria.length>=3);assert.equal(assessReading(u,u.correct).correct,true);assert.equal(assessReading(u,(u.correct+1)%u.choices.length).correct,false);}});
test("French word counting",()=>{assert.equal(wordCount("J’aime l’histoire de Paris."),4);assert.equal(wordCount("  "),0);assert.equal(wordCount("peut-être"),1);});
test("invalid reading answer",()=>assert.throws(()=>assessReading(advancedUnits[0],99),RangeError));
