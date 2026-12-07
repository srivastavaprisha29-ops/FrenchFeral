import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {canonicalIdentity,finalizeIdentityLink} from "../worker/identity.mjs";
test("linking preserves canonical progress and rejects conflicts and replay",async()=>{
 const db=new DatabaseSync(":memory:");
 for(const name of ["0000_learner_progress","0001_extended_progress","0002_oauth_sessions","0003_multi_provider_auth","0004_link_intents"])db.exec(readFileSync(new URL("../drizzle/"+name+".sql",import.meta.url),"utf8"));
 const D1={prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})};}};},async batch(statements){db.exec("BEGIN");try{const results=[];for(const s of statements)results.push(await s.run());db.exec("COMMIT");return results;}catch(e){db.exec("ROLLBACK");throw e;}}};
 const now=1000;
 db.prepare("INSERT INTO auth_sessions VALUES(?,?,?)").run("owner","github:123",2000);
 db.prepare("INSERT INTO auth_sessions VALUES(?,?,?)").run("candidate","google:456",2000);
 db.prepare("INSERT INTO learner_progress(user_id,revision,generation,imported_guest,progress) VALUES(?,?,?,?,?)").run("github:123",1,"original",0,"{}");
 const intent=(token,subject,proven=1,expires=2000)=>db.prepare("INSERT INTO auth_link_intents VALUES(?,?,?,?,?,?,?)").run(token,"owner","github:123","google",subject,proven,expires);
 try{
 intent("first","456");
 assert.equal(await finalizeIdentityLink(D1,"first","wrong",now),false);
 assert.equal(await finalizeIdentityLink(D1,"first","owner",now),true);
 assert.equal(await canonicalIdentity(D1,"google","456"),"github:123");
 assert.equal(await finalizeIdentityLink(D1,"first","owner",now),false);
 assert.equal(db.prepare("SELECT count(*) n FROM auth_sessions WHERE token_hash='candidate'").get().n,0);
 assert.equal(db.prepare("SELECT generation FROM learner_progress WHERE user_id='github:123'").get().generation,"original");
 db.prepare("INSERT INTO learner_progress(user_id,revision,generation,imported_guest,progress) VALUES(?,?,?,?,?)").run("google:789",1,"other",0,"{}");
 intent("conflict","789");assert.equal(await finalizeIdentityLink(D1,"conflict","owner",now),false);
 intent("expired","999",1,999);assert.equal(await finalizeIdentityLink(D1,"expired","owner",now),false);
 intent("unproven","999",0);assert.equal(await finalizeIdentityLink(D1,"unproven","owner",now),false);
 assert.equal(await canonicalIdentity(D1,"google","789"),"google:789");
 }finally{db.close();}
});
