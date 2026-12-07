import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const worker=(await import("data:text/javascript;base64,"+Buffer.from(read("curriculum/persistence.mjs").replaceAll("export function ","function ")+"\n"+read("worker/password.mjs").replaceAll("export ","")+"\n"+read("worker/email-auth.mjs")+"\n"+read("worker/index.mjs")).toString("base64"))).default;
const origin="https://frenchferal.srivastavaprisha29.workers.dev";
test("mailbox owner controls password, reset revokes sessions and requests are throttled",async()=>{
 const db=new DatabaseSync(":memory:");
 db.exec(read("drizzle/0002_oauth_sessions.sql"));db.exec(read("drizzle/0003_multi_provider_auth.sql"));
 const D1={prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};},async batch(statements){db.exec("BEGIN");try{const results=[];for(const s of statements)results.push(await s.run());db.exec("COMMIT");return results;}catch(e){db.exec("ROLLBACK");throw e;}}};
 const env={DB:D1,RESEND_API_KEY:"mock",AUTH_FROM_EMAIL:"test@example.test"};
 const email="learner@example.test",password="mailbox owner password",old="attacker chosen password",replacement="replacement password";
 let code;const original=globalThis.fetch;
 globalThis.fetch=async(url,options)=>{assert.equal(url,"https://api.resend.com/emails");code=JSON.parse(options.body).text.match(/[a-f0-9]{64}/)[0];return Response.json({id:"mock"});};
 const call=(action,body={},headers={})=>worker.fetch(new Request(origin+"/api/auth/email/"+action,{method:"POST",headers:{Origin:origin,"Content-Type":"application/json",...headers},body:JSON.stringify({email,...body})}),env);
 try{
 assert.equal((await call("register",{password:old})).status,200);
 assert.equal((await call("login",{password:old})).status,401);
 const verifyCode=code;
 assert.equal((await call("verify",{password,token:verifyCode})).status,200);
 assert.equal((await call("login",{password:old})).status,401);
 const login=await call("login",{password});assert.equal(login.status,200);
 const cookie=login.headers.get("Set-Cookie").split(";")[0];
 const session=()=>worker.fetch(new Request(origin+"/api/session",{headers:{Cookie:cookie}}),env);
 assert.ok((await (await session()).json()).user);
 assert.equal((await call("forgot")).status,200);
 assert.equal((await call("reset",{password:replacement,token:code})).status,200);
 assert.equal((await (await session()).json()).user,null);
 assert.equal((await call("login",{password:replacement})).status,200);
 assert.equal((await call("login",{password:replacement})).status,429);
 assert.equal((await call("forgot",{},{Origin:"https://evil.test"})).status,403);
 }finally{globalThis.fetch=original;db.close();}
});
