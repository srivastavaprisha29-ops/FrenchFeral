import test from "node:test";
import assert from "node:assert/strict";
import { lessons, grammarChapters } from "../curriculum/content.mjs";
import { curriculum, exerciseBank, evaluateAnswer, validateCurriculum } from "../curriculum/engine.mjs";

test("existing numeric lesson IDs remain stable", () => {
  assert.equal(lessons.length, 30);
  assert.deepEqual(lessons.map(lesson => lesson.id), Array.from({length:30}, (_,i)=>i));
});
test("curriculum and exercises have stable unique identifiers and valid prerequisites", () => {
  assert.deepEqual(validateCurriculum(curriculum, exerciseBank), []);
  assert.equal(exerciseBank.length, lessons.length + grammarChapters.reduce((n,chapter)=>n+chapter[4].length,0));
  assert.equal(new Set(exerciseBank.map(item=>item.id)).size,exerciseBank.length);
});
test("legacy three stages map to an honest CEFR pathway", () => {
  assert.deepEqual([...new Set(curriculum.map(item=>item.cefr))], ["A1","A2","B1"]);
  assert.ok(curriculum.every(item=>item.conceptIds.length));
});
test("normalization accepts punctuation and apostrophe variants but not different words", () => {
  const item=exerciseBank.find(item=>item.kind==="lesson-checkpoint" && item.legacyLessonId===0);
  assert.equal(evaluateAnswer("Où est la salle 204?",item).correct,true);
  assert.equal(evaluateAnswer("Ou est la salle 204 !",item).correct,true);
  assert.equal(evaluateAnswer("Où est la salle 205 ?",item).correct,false);
});
test("unanswered and unknown exercise are not accepted",()=>{
  assert.equal(evaluateAnswer("",exerciseBank[0]).correct,false);
  assert.throws(()=>evaluateAnswer("oui",{id:"no",answers:[]}),/accepted answers/);
});

test("new A1 lessons preserve original IDs",()=>{assert.equal(lessons[0].title,"Finding your classroom");assert.equal(lessons.slice(12,18).length,6);assert.ok(lessons.slice(12,18).every(l=>l.level===1&&l.vocab.length>=3&&l.answers.length));});

test("A2 additions preserve existing IDs",()=>{assert.equal(lessons[12].title,"Introducing yourself");assert.equal(lessons.slice(18,24).length,6);assert.ok(lessons.slice(18,24).every(l=>l.level===2&&l.vocab.length>=3&&l.answers.length));});

test("B1 additions preserve existing IDs",()=>{assert.equal(lessons[18].title,"Booking a train journey");assert.equal(lessons.slice(24).length,6);assert.ok(lessons.slice(24).every(l=>l.level===3&&l.vocab.length>=3&&l.answers.length));});
