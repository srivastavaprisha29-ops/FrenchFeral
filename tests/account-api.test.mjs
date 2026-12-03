import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
const schema=readFileSync(new URL("../drizzle/0000_learner_progress.sql",import.meta.url),"utf8")+readFileSync(new URL("../drizzle/0001_extended_progress.sql",import.meta.url),"utf8");
const source=readFileSync(new URL("../curriculum/persistence.mjs",import.meta.url),"utf8").replaceAll("export function ","function ")+ "\n"+readFileSync(new URL("../worker/index.mjs",import.meta.url),"utf8");
const worker=(await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"))).default;
test("account isolation, stale writes, reset and deletion",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(schema);
 const env={DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
 const call=(user,method="GET",body,learner=user)=>worker.fetch(new Request("https://example.test/api/progress",{method,headers:{...(user?{"oai-authenticated-user-email":user+"@example.test","oai-authenticated-user-id":user}:{}),Origin:"https://example.test","X-Learner":learner||"","Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})}),env);
 try{
 assert.equal((await call(null)).status,401);
 const initial={revision:0,generation:"",progress:{total:4,passed:2,extended:{drafts:{email:{text:"private",last:1}}}}};
 assert.equal((await call("a","PUT",initial,"b")).status,403);
 const created=await call("a","PUT",initial);assert.equal(created.status,200);const row=await created.json();
 assert.equal((await (await call("b")).json()).progress,null);
 assert.equal((await call("a","PUT",initial)).status,409);
 const reset=await (await call("a","PUT",{revision:row.revision,generation:row.generation,reset:true})).json();
 assert.notEqual(reset.generation,row.generation);assert.equal(reset.progress.total,0);assert.deepEqual(reset.progress.extended.drafts,{});
 assert.equal((await call("a","DELETE",{revision:row.revision,generation:row.generation})).status,409);
 assert.equal((await call("a","DELETE",{revision:reset.revision,generation:reset.generation})).status,200);
 assert.equal((await (await call("a")).json()).progress,null);
 }finally{db.close();}
});
