import test from "node:test";import assert from "node:assert/strict";import {scenarios,respond} from "../curriculum/immersion.mjs";
test("all scenarios have unique IDs and reachable endings",()=>{assert.equal(scenarios.length,11);assert.equal(new Set(scenarios.map(s=>s.id)).size,11);for(const s of scenarios){let n=0;for(let i=0;i<s.nodes.length;i++){const node=s.nodes[n];const wrong=node.choices.findIndex(c=>!c.correct);assert.equal(respond(s,n,wrong).next,n);const good=respond(s,n,node.choices.findIndex(c=>c.correct));assert.equal(good.correct,true);assert.ok(good.feedback);n=good.next;}assert.equal(n,null);}});
test("invalid response rejected",()=>assert.throws(()=>respond(scenarios[0],0,99),RangeError));

import {cleanExtended} from "../curriculum/persistence.mjs";
test("B2 conversations contain extended turns and persist results",()=>{const b2=scenarios.filter(s=>s.level==="B2");assert.equal(b2.length,4);assert.ok(b2.every(s=>s.nodes.length===4));const results=Object.fromEntries(b2.map(s=>["immersion."+s.id,{score:100,last:1}]));assert.deepEqual(cleanExtended({results}).results,results);});
