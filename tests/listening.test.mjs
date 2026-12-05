import test from "node:test";import assert from "node:assert/strict";import {transcriptMatch,recognitionConstructor,listeningPhrases} from "../curriculum/listening.mjs";
test("punctuation and apostrophes normalize",()=>assert.equal(transcriptMatch("J’aime Paris !","j'aime paris").similarity,100));
test("missing words reduce score",()=>assert.equal(transcriptMatch("je parle français","je parle").similarity,67));
test("empty and extra words",()=>{assert.equal(transcriptMatch("bonjour","").similarity,0);assert.equal(transcriptMatch("bonjour","bonjour ici là").similarity,0);});
test("browser fallback",()=>{assert.equal(recognitionConstructor({}),null);const C=()=>{};assert.equal(recognitionConstructor({webkitSpeechRecognition:C}),C);assert.equal(listeningPhrases.length,5);});
