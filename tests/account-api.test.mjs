import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
const schema=readFileSync(new URL("../drizzle/0000_learner_progress.sql",import.meta.url),"utf8")+readFileSync(new URL("../drizzle/0001_extended_progress.sql",import.meta.url),"utf8");
const source=readFileSync(new URL("../curriculum/persistence.mjs",import.meta.url),"utf8").replaceAll("export function ","function ")+ "\n"+readFileSync(new URL("../worker/index.mjs",import.meta.url),"utf8");
const worker=(await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"))).default;
test("account isolation, stale writes, reset and deletion",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(schema);
 const env={TRUST_CHATGPT_IDENTITY:"true",DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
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

import {mergeExtendedDelta} from "../curriculum/persistence.mjs";
test("two clients resolve revision conflict without losing vocabulary attempts",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(schema);
 const env={TRUST_CHATGPT_IDENTITY:"true",DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
 const call=(method="GET",body)=>worker.fetch(new Request("https://example.test/api/progress",{method,headers:{"oai-authenticated-user-email":"a@example.test","oai-authenticated-user-id":"a",Origin:"https://example.test","X-Learner":"a","Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})}),env);
 const entry=(attempts,correct,last)=>({attempts,correct,last,streak:correct?1:0,due:last});
 try{
 const initial=await (await call("PUT",{revision:0,generation:"",progress:{extended:{vocabulary:{"v0-0":entry(1,1,1)}}}})).json();
 const a={...initial.progress,extended:{...initial.progress.extended,vocabulary:{"v0-0":entry(2,2,2)}}};
 const b={...initial.progress,extended:{...initial.progress.extended,vocabulary:{"v0-0":entry(2,1,3)}}};
 const request=progress=>({revision:initial.revision,generation:initial.generation,progress});
 assert.equal((await call("PUT",request(a))).status,200);
 assert.equal((await call("PUT",request(b))).status,409);
 const current=await (await call()).json();
 const merged={...current.progress,extended:mergeExtendedDelta(current.progress.extended,initial.progress.extended,b.extended)};
 const retry={revision:current.revision,generation:current.generation,progress:merged};
 assert.equal((await call("PUT",retry)).status,200);
 assert.equal((await call("PUT",retry)).status,409);
 const saved=await (await call()).json();
 assert.equal(saved.progress.extended.vocabulary["v0-0"].attempts,3);
 assert.equal(saved.progress.extended.vocabulary["v0-0"].correct,2);
 const reset=await (await call("PUT",{revision:saved.revision,generation:saved.generation,reset:true})).json();
 assert.deepEqual(reset.progress.extended.vocabulary,{});
 assert.equal((await call("PUT",retry)).status,409);
 }finally{db.close();}
});

test("operation receipt survives intervening writes and is isolated by account",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(schema);
 const env={TRUST_CHATGPT_IDENTITY:"true",DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
 const call=(user,body)=>worker.fetch(new Request("https://example.test/api/progress",{method:body?"PUT":"GET",headers:{"oai-authenticated-user-email":user+"@example.test","oai-authenticated-user-id":user,Origin:"https://example.test","X-Learner":user,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})}),env);
 try{
 const operation=crypto.randomUUID();
 const request={revision:0,generation:"",operation,progress:{total:1,passed:1}};
 const first=await (await call("a",request)).json();
 const second=await (await call("a",{revision:first.revision,generation:first.generation,operation:crypto.randomUUID(),progress:{total:2,passed:2}})).json();
 const replay=await (await call("a",request)).json();
 assert.equal(replay.replayed,true);assert.equal(replay.revision,second.revision);assert.equal(replay.progress.total,2);
 const other=await (await call("b",request)).json();assert.equal(other.replayed,undefined);assert.equal(other.progress.total,1);
 const reset=await (await call("a",{revision:second.revision,generation:second.generation,reset:true})).json();
 assert.equal(reset.progress.total,0);assert.equal((await call("a",request)).status,409);
 }finally{db.close();}
});

test("API security headers and malformed request boundaries",async()=>{
 const env={TRUST_CHATGPT_IDENTITY:"true",DB:{prepare(){throw Error("Rejected requests must not access database");}}};
 const call=(body,headers={})=>worker.fetch(new Request("https://example.test/api/progress",{method:"PUT",headers:{"oai-authenticated-user-email":"a@example.test","oai-authenticated-user-id":"a",Origin:"https://example.test","X-Learner":"a","Content-Type":"application/json",...headers},body}),env);
 const valid=JSON.stringify({revision:0,generation:"",progress:{}});
 for(const [body,headers,status] of [[valid,{Origin:"https://other.test"},403],[valid,{"Content-Type":"application/json-malicious"},415],["{",{},400],[JSON.stringify({revision:-1,generation:""}),{},400],[JSON.stringify({revision:0,generation:"",draft:"é".repeat(140000)}),{},413]]){
 const response=await call(body,headers);assert.equal(response.status,status);
 assert.equal(response.headers.get("X-Frame-Options"),"DENY");
 assert.equal(response.headers.get("Referrer-Policy"),"no-referrer");
 assert.equal(response.headers.get("Cache-Control"),"private, no-store");
 assert.match(response.headers.get("Content-Security-Policy"),/frame-ancestors 'none'/);
 }
});

test("deletion invalidates initial and later writes while allowing fresh progress",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(schema);
 const env={TRUST_CHATGPT_IDENTITY:"true",DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
 const call=(method,body)=>worker.fetch(new Request("https://example.test/api/progress",{method,headers:{"oai-authenticated-user-email":"a@example.test","oai-authenticated-user-id":"a",Origin:"https://example.test","X-Learner":"a","Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})}),env);
 try{
 const initial={revision:0,generation:"",operation:crypto.randomUUID(),progress:{total:1,extended:{drafts:{email:{text:"private",last:1}}}}};
 const row=await (await call("PUT",initial)).json();
 const later={revision:row.revision,generation:row.generation,progress:{total:2}};
 const deleted=await (await call("DELETE",later)).json();
 assert.equal(deleted.progress,null);assert.notEqual(deleted.generation,row.generation);
 assert.equal(db.prepare("SELECT progress FROM learner_progress").get().progress,"null");
 assert.equal((await call("PUT",initial)).status,409);
 assert.equal((await call("PUT",later)).status,409);
 const fresh=await call("PUT",{revision:deleted.revision,generation:deleted.generation,progress:{total:1}});
 assert.equal(fresh.status,200);assert.equal((await fresh.json()).progress.total,1);
 }finally{db.close();}
});

test("independent Worker rejects forged hosting identity headers",async()=>{
 const headers={"oai-authenticated-user-email":"victim@example.test","oai-authenticated-user-id":"victim"};
 const env={DB:{prepare(){throw Error("Unauthenticated request accessed DB");}}};
 const session=await worker.fetch(new Request("https://example.test/api/session",{headers}),env);
 assert.deepEqual(await session.json(),{user:null});
 const progress=await worker.fetch(new Request("https://example.test/api/progress",{headers}),env);
 assert.equal(progress.status,401);
});
