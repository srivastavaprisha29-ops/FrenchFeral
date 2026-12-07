import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const worker=(await import("data:text/javascript;base64,"+Buffer.from(read("curriculum/persistence.mjs").replaceAll("export function ","function ")+"\n"+read("worker/index.mjs")).toString("base64"))).default;
const origin="https://frenchferal.srivastavaprisha29.workers.dev";
test("OAuth state is browser-bound, single-use; sessions expire and logout revokes",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(read("drizzle/0002_oauth_sessions.sql"));
 const env={GITHUB_CLIENT_ID:"test",GITHUB_CLIENT_SECRET:"test",DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
 const call=(path,headers={},method="GET")=>worker.fetch(new Request(origin+path,{headers,method}),env);
 const original=globalThis.fetch;
 globalThis.fetch=async(url,options)=>{
 if(url==="https://github.com/login/oauth/access_token"){assert.ok(JSON.parse(options.body).code_verifier);return Response.json({access_token:"test-token"});}
 if(url==="https://api.github.com/user")return Response.json({id:123});
 throw Error("Unexpected fetch");
 };
 try{
 const login=await call("/api/auth/login");assert.equal(login.status,303);
 const target=new URL(login.headers.get("Location"));assert.equal(target.hostname,"github.com");assert.equal(target.searchParams.get("code_challenge_method"),"S256");
 const state=target.searchParams.get("state"),cookie="__Host-ff_state="+state;
 const callback="/api/auth/callback?code=test&state="+state;
 assert.equal((await call(callback)).status,400);
 const success=await call(callback,{Cookie:cookie});assert.equal(success.status,303);
 assert.equal((await call(callback,{Cookie:cookie})).status,400);
 const session=success.headers.get("Set-Cookie").match(/__Host-ff_session=([a-f0-9]{64})/)[1];
 const headers={Cookie:"__Host-ff_session="+session};
 assert.deepEqual(await (await call("/api/session",headers)).json(),{user:{id:"github:123"},authAvailable:true});
 assert.equal((await call("/api/auth/logout",headers,"POST")).status,403);
 assert.equal((await call("/api/auth/logout",{...headers,Origin:origin},"POST")).status,200);
 assert.deepEqual(await (await call("/api/session",headers)).json(),{user:null,authAvailable:true});
 db.prepare("INSERT INTO auth_sessions VALUES(?,?,?)").run(Buffer.from(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(session))).toString("hex"),"github:123",Date.now()-1);
 assert.deepEqual(await (await call("/api/session",headers)).json(),{user:null,authAvailable:true});
 }finally{globalThis.fetch=original;db.close();}
});

test("unconfigured independent deployment remains guest accessible",async()=>{
 const env={};
 const session=await worker.fetch(new Request(origin+"/api/session"),env);
 assert.deepEqual(await session.json(),{user:null,authAvailable:false});
 assert.equal((await worker.fetch(new Request(origin+"/api/auth/login"),env)).status,503);
 assert.equal((await worker.fetch(new Request(origin+"/api/progress"),env)).status,401);
});

test("production origin ignores legacy identity even if mistakenly enabled",async()=>{
 const headers={"oai-authenticated-user-email":"victim@example.test","oai-authenticated-user-id":"victim"};
 const env={TRUST_CHATGPT_IDENTITY:"true"};
 const session=await worker.fetch(new Request(origin+"/api/session",{headers}),env);
 assert.deepEqual(await session.json(),{user:null,authAvailable:false});
 assert.equal((await worker.fetch(new Request(origin+"/api/progress",{headers}),env)).status,401);
});

test("Google OAuth uses isolated state and stable provider identity",async()=>{
 const db=new DatabaseSync(":memory:");db.exec(read("drizzle/0002_oauth_sessions.sql"));
 const env={GOOGLE_CLIENT_ID:"google-test",GOOGLE_CLIENT_SECRET:"secret",GITHUB_CLIENT_ID:"github-test",GITHUB_CLIENT_SECRET:"secret",DB:{prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};}}};
 const call=(path,headers={})=>worker.fetch(new Request(origin+path,{headers}),env);
 const original=globalThis.fetch;
 globalThis.fetch=async(url,options)=>{
 if(url==="https://oauth2.googleapis.com/token"){assert.equal(options.body.get("grant_type"),"authorization_code");assert.ok(options.body.get("code_verifier"));return Response.json({access_token:"test"});}
 if(url==="https://openidconnect.googleapis.com/v1/userinfo")return Response.json({sub:"12345"});
 throw Error("Unexpected fetch");
 };
 try{
 const login=await call("/api/auth/google/login");assert.equal(login.status,303);
 const target=new URL(login.headers.get("Location"));assert.equal(target.hostname,"accounts.google.com");
 const state=target.searchParams.get("state"),query="?code=test&state="+state;
 assert.equal((await call("/api/auth/callback"+query,{Cookie:"__Host-ff_state="+state})).status,400);
 const headers={Cookie:"__Host-ff_google_state="+state};
 const success=await call("/api/auth/google/callback"+query,headers);assert.equal(success.status,303);
 assert.equal((await call("/api/auth/google/callback"+query,headers)).status,400);
 const token=success.headers.get("Set-Cookie").match(/__Host-ff_session=([a-f0-9]{64})/)[1];
 assert.deepEqual(await (await call("/api/session",{Cookie:"__Host-ff_session="+token})).json(),{user:{id:"google:12345"},authAvailable:true,googleAvailable:true});
 }finally{globalThis.fetch=original;db.close();}
});
