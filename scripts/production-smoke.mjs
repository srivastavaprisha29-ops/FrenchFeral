// Usage: node scripts/production-smoke.mjs https://your-deployed-site
import assert from "node:assert/strict";
const origin=new URL(process.argv[2]||"");
assert.equal(origin.protocol,"https:","Use the HTTPS production origin");
assert.equal(origin.pathname,"/");assert.equal(origin.search,"");assert.equal(origin.hash,"");assert.equal(origin.username,"");assert.equal(origin.password,"");
async function get(path){return fetch(new URL(path,origin),{redirect:"error",signal:AbortSignal.timeout(15000)});}
const home=await get("/");assert.equal(home.status,200);assert.match(home.headers.get("content-type")||"",/text\/html/);assert.match(await home.text(),/FrenchFeral/);
for(const name of ["content","engine","grammar","mastery","dashboard","daily-plan","listening","immersion","advanced","persistence","vocabulary","placement","progression"]){
 const r=await get("/curriculum/"+name+".mjs");assert.equal(r.status,200,name);assert.match(r.headers.get("content-type")||"",/javascript/,name);assert.ok((await r.text()).length>0,name);
}
const session=await get("/api/session");assert.equal(session.status,200);assert.equal((await session.json()).user,null);assert.match(session.headers.get("cache-control")||"",/no-store/);
const progress=await get("/api/progress");assert.equal(progress.status,401);assert.match(progress.headers.get("cache-control")||"",/no-store/);
assert.equal((await get("/nonexistent-release-smoke-path")).status,404);
console.log("PASS: public HTML, 13 curriculum modules, anonymous session, protected progress and 404. Authenticated sync and migration are not covered.");
