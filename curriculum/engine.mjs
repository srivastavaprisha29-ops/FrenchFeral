import { lessons, grammarChapters } from "./content.mjs";

// IDs are content identities, not numeric array positions. Keep legacyLessonId for v1 progress.
const levelMap = Object.freeze({1:"A1",2:"A2",3:"B1"});
// Future B2 content must be added explicitly; the current corpus ends at B1.
const slug = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const grammarConcept = chapter => "grammar."+slug(chapter[1]);
export const curriculum = Object.freeze(lessons.map((lesson,index)=>Object.freeze({
  id:"lesson."+String(index+1).padStart(2,"0")+"."+slug(lesson.fr),
  legacyLessonId:lesson.id,
  cefr:levelMap[lesson.level],
  title:lesson.title,
  conceptIds:Object.freeze(["communication."+slug(lesson.title), ...lesson.vocab.map(([word])=>"vocabulary."+slug(word))]),
  prerequisites:index===0||index===12||index===18||index===24?Object.freeze([]):Object.freeze([ "lesson."+String(index).padStart(2,"0")+"."+slug(lessons[index-1].fr) ]),
  exerciseId:"exercise.lesson."+String(index+1).padStart(2,"0")
})));
export const grammarConcepts = Object.freeze(grammarChapters.map((chapter,index)=>Object.freeze({
 id:grammarConcept(chapter),
 cefr:index<7?"A1":index<14?"A2":"B1",
 title:chapter[1],
 prerequisites:index===0?Object.freeze([]):Object.freeze([grammarConcept(grammarChapters[index-1])])
})));
export const exerciseBank = Object.freeze([
 ...lessons.map((lesson,index)=>Object.freeze({id:curriculum[index].exerciseId,kind:"lesson-checkpoint",legacyLessonId:lesson.id,cefr:curriculum[index].cefr,conceptIds:curriculum[index].conceptIds,prompt:lesson.prompt,answers:Object.freeze([...lesson.answers])})),
 ...grammarChapters.flatMap((chapter,index)=>chapter[4].map(([prompt,answer],q)=>Object.freeze({id:"exercise.grammar."+String(index+1).padStart(2,"0")+"."+String(q+1).padStart(2,"0"),kind:"grammar",cefr:grammarConcepts[index].cefr,conceptIds:Object.freeze([grammarConcepts[index].id]),prompt,answers:Object.freeze([answer])})))
]);
// Use Unicode-aware canonical normalization, accents ignored (existing lesson policy).
export function normalizeAnswer(value){return String(value??"").normalize("NFD").toLocaleLowerCase("fr").replace(/\p{M}/gu,"").replace(/[’‘]/g,"'").replace(/[^\p{L}\p{N}]+/gu," ").trim();}
export function evaluateAnswer(answer,exercise){
 if(!exercise || !Array.isArray(exercise.answers) || !exercise.answers.length)throw new Error("Exercise requires accepted answers");
 const actual=normalizeAnswer(answer);
 return {correct:Boolean(actual)&&exercise.answers.some(expected=>normalizeAnswer(expected)===actual),exerciseId:exercise.id,conceptIds:exercise.conceptIds??[]};
}
export function validateCurriculum(items=curriculum,exercises=exerciseBank){
 const errors=[], ids=new Set(), conceptIds=new Set(grammarConcepts.map(x=>x.id));
 for(const item of items){if(ids.has(item.id))errors.push("Duplicate lesson "+item.id);ids.add(item.id);if(!["A1","A2","B1","B2"].includes(item.cefr))errors.push("Invalid CEFR "+item.id);if(!item.conceptIds?.length)errors.push("Missing concepts "+item.id);for(const id of item.conceptIds??[])conceptIds.add(id);}
 for(const item of items){for(const prerequisite of item.prerequisites??[])if(!ids.has(prerequisite))errors.push("Unknown prerequisite "+prerequisite);}
 const exerciseIds=new Set();for(const item of exercises){if(exerciseIds.has(item.id))errors.push("Duplicate exercise "+item.id);exerciseIds.add(item.id);if(!item.answers?.length)errors.push("Missing accepted answers "+item.id);for(const conceptId of item.conceptIds??[])if(!conceptIds.has(conceptId))errors.push("Unknown concept "+conceptId);}
 return errors;
}
