import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,readdirSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const source=["curriculum/persistence.mjs","worker/password.mjs","worker/email-auth.mjs","worker/identity.mjs","worker/link-email.mjs"].map(p=>read(p).replaceAll("export ","")).join("\n")+"\n"+read("worker/index.mjs");
const worker=(await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"))).default;
const origin="https://frenchferal.srivastavaprisha29.workers.dev";
test("enabled linking requires two proofs, preserves session and resolves candidate identity",async()=>{
 const db=new DatabaseSync(":memory:");
 for(const p of readdirSync(new URL("../drizzle/",import.meta.url)).filter(p=>p.endsWith(".sql")).sort())db.exec(read("drizzle/"+p));
 const DB={prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};},async batch(stmts){db.exec("BEGIN");try{const result=[];for(const s of stmts)result.push(await s.run());db.exec("COMMIT");return result;}catch(e){db.exec("ROLLBACK");throw e;}}};
 const env={DB,AUTH_LINKING_ENABLED:"true",GITHUB_CLIENT_ID:"test",GITHUB_CLIENT_SECRET:"test",GOOGLE_CLIENT_ID:"test",GOOGLE_CLIENT_SECRET:"test",RESEND_API_KEY:"test",AUTH_FROM_EMAIL:"test@example.com"};
 const session="a".repeat(64),hash=Buffer.from(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(session))).toString("hex");
 db.prepare("INSERT INTO auth_sessions VALUES(?,?,?)").run(hash,"github:123",Date.now()+600000);
 const cookie="__Host-ff_session="+session;
 const post=(action,body)=>worker.fetch(new Request(origin+"/api/auth/link/"+action,{method:"POST",headers:{Origin:origin,Cookie:cookie,"Content-Type":"application/json"},body:JSON.stringify(body)}),env);
 const original=globalThis.fetch;
 let delivered;globalThis.fetch=async(url,options)=>{if(url.includes("access_token")||url.includes("oauth2.googleapis.com/token"))return Response.json({access_token:"mock"});if(url==="https://api.github.com/user")return Response.json({id:123});if(url==="https://api.github.com/user/emails")return Response.json([{primary:true,verified:true,email:"owner@example.com"}]);if(url.includes("userinfo"))return Response.json({sub:"456",email_verified:true,email:"candidate@example.com"});if(url==="https://api.resend.com/emails"){delivered=JSON.parse(options.body).text.match(/[a-f0-9]{64}/)[0];return Response.json({id:"mock"});}throw Error("Unexpected provider");};
 try{
 const start=await post("start",{provider:"google"});assert.equal(start.status,200);const {token}=await start.json();
 assert.equal((await post("oauth-proof",{token,provider:"google",stage:"candidate"})).status,409);
 for(const [provider,stage] of [["github","owner"],["google","candidate"]]){
 const proof=await post("oauth-proof",{token,provider,stage});assert.equal(proof.status,200);
 const target=new URL((await proof.json()).url),state=target.searchParams.get("state"),google=provider==="google";
 const path=google?"/api/auth/google/callback":"/api/auth/callback";
 const response=await worker.fetch(new Request(origin+path+"?code=mock&state="+state,{headers:{Cookie:cookie+"; "+(google?"__Host-ff_google_state":"__Host-ff_state")+"="+state}}),env);
 assert.equal(response.status,303);assert.ok(!response.headers.get("Set-Cookie").includes("__Host-ff_session"));
 assert.equal((await post("challenge",{token,code:"0".repeat(64)})).status,400);
 assert.equal((await post("challenge",{token,code:delivered})).status,200);
 assert.equal((await post("challenge",{token,code:delivered})).status,400);
 }
 assert.deepEqual(await (await post("status",{token})).json(),{ownerProven:true,candidateProven:true});
 assert.equal((await post("confirm",{token})).status,200);
 assert.equal(db.prepare("SELECT user_id FROM auth_identities WHERE provider='google' AND subject='456'").get().user_id,"github:123");
 assert.equal((await post("confirm",{token})).status,400);
 assert.equal(db.prepare("SELECT user_id FROM auth_sessions WHERE token_hash=?").get(hash).user_id,"github:123");
 env.AUTH_IDENTITY_SCHEMA_READY="true";
 env.AUTH_LINKING_ENABLED="false";
 const login=await worker.fetch(new Request(origin+"/api/auth/google/login"),env);
 const loginState=new URL(login.headers.get("Location")).searchParams.get("state");
 const linked=await worker.fetch(new Request(origin+"/api/auth/google/callback?code=mock&state="+loginState,{headers:{Cookie:"__Host-ff_google_state="+loginState}}),env);
 assert.equal(linked.status,303);
 const linkedToken=linked.headers.get("Set-Cookie").match(/__Host-ff_session=([a-f0-9]{64})/)[1];
 const linkedHash=Buffer.from(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(linkedToken))).toString("hex");
 assert.equal(db.prepare("SELECT user_id FROM auth_sessions WHERE token_hash=?").get(linkedHash).user_id,"github:123");
 env.AUTH_LINKING_ENABLED="true";
 for(const mode of ["missing-proof","disabled","cancelled"]){
 // Simulate a new rate-limit window for each independent scenario.
 db.exec("UPDATE auth_rate_limits SET expires=0");
 const {token}=await (await post("start",{provider:"google"})).json();
 const proof=await post("oauth-proof",{token,provider:"github",stage:"owner"});assert.equal(proof.status,200);
 const state=new URL((await proof.json()).url).searchParams.get("state");
 if(mode==="missing-proof")db.exec("DELETE FROM auth_link_oauth_states");
 if(mode==="disabled")env.AUTH_LINKING_ENABLED="false";
 if(mode==="cancelled")assert.equal((await post("cancel",{token})).status,200);
 const response=await worker.fetch(new Request(origin+"/api/auth/callback?code=mock&state="+state,{headers:{Cookie:cookie+"; __Host-ff_state="+state}}),env);
 assert.equal(response.status,mode==="cancelled"?400:403);
 assert.ok(!(response.headers.get("Set-Cookie")||"").includes("__Host-ff_session"));
 assert.equal(db.prepare("SELECT user_id FROM auth_sessions WHERE token_hash=?").get(hash).user_id,"github:123");
 env.AUTH_LINKING_ENABLED="true";
 }
 }finally{globalThis.fetch=original;db.close();}
});
