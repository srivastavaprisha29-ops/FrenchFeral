import test from "node:test";import assert from "node:assert/strict";import {cleanExtended,mergeExtendedDelta} from "../curriculum/persistence.mjs";
const id="present.parler.0";const g=(attempts,correct,last)=>({grammar:{[id]:{attempts,correct,last,due:last,streak:0}}});
test("concurrent attempts add only local delta",()=>{const result=mergeExtendedDelta(g(3,2,30),g(2,1,10),g(3,1,20));assert.equal(result.grammar[id].attempts,4);assert.equal(result.grammar[id].correct,2);assert.equal(result.grammar[id].last,30);});
test("unchanged snapshot does not replay counters",()=>assert.deepEqual(mergeExtendedDelta(g(3,2,30),g(2,1,10),g(2,1,10)),cleanExtended(g(3,2,30))));
test("invalid entries removed",()=>assert.deepEqual(cleanExtended({grammar:{"invalid":{}},results:{"reading.email":{score:101,last:1}}}),cleanExtended(null)));
test("unchanged local draft cannot replace remote draft",()=>{const draft=(text,last)=>({drafts:{email:{text,last}}});assert.equal(mergeExtendedDelta(draft("remote",20),draft("old",10),draft("old",10)).drafts.email.text,"remote");});
