import test from "node:test";import assert from "node:assert/strict";
import {deck,nextWord,gradeWord,attemptWord} from "../curriculum/vocabulary.mjs";
import {cleanExtended,mergeExtendedDelta} from "../curriculum/persistence.mjs";
test("unique deck and level eligibility",()=>{assert.equal(new Set(deck.map(w=>w.id)).size,deck.length);assert.equal(nextWord({},1,0).level,1);});
test("correct and incorrect recall schedule",()=>{const w=nextWord({},1,0);assert.ok(gradeWord(w,"fr",w.fr));assert.ok(gradeWord(w,"en",w.en));assert.equal(gradeWord(w,"fr","wrong"),false);const s=attemptWord({},w.id,true,0);assert.equal(s[w.id].due,86400000);assert.notEqual(nextWord(s,1,0).id,w.id);const failed=attemptWord(s,w.id,false,1);assert.equal(nextWord(failed,1,1).id,w.id);assert.deepEqual(cleanExtended({vocabulary:failed}).vocabulary,failed);assert.deepEqual(mergeExtendedDelta({}, {}, {vocabulary:s}).vocabulary,s);});
test("all deck entries persist",()=>{const vocabulary=Object.fromEntries(deck.map(w=>[w.id,attemptWord({},w.id,true,0)[w.id]]));assert.deepEqual(cleanExtended({vocabulary}).vocabulary,vocabulary);});

test("authored gender variants and regional English equivalents",()=>{for(const [fr,en,dir,answer] of [["enchanté / enchantée","pleased to meet you","fr","enchantée"],["je suis allé(e)","I went","fr","je suis allée"],["un aller-retour","a return ticket","en","a round-trip ticket"],["le robinet","the tap","en","the faucet"]])assert.ok(gradeWord({fr,en},dir,answer));assert.equal(gradeWord({fr:"enchanté / enchantée",en:"pleased to meet you"},"fr","enchante"),false);});
