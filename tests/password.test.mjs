import test from "node:test";
import assert from "node:assert/strict";
import {hashPassword,verifyPassword,normalizeEmail,validPassword} from "../worker/password.mjs";
test("password hashes use independent salts and reject wrong credentials",async()=>{
 const password="a long unique password";
 const a=await hashPassword(password),b=await hashPassword(password);
 assert.notEqual(a.salt,b.salt);
 assert.notEqual(a.password_hash,b.password_hash);
 assert.equal(await verifyPassword(password,a),true);
 assert.equal(await verifyPassword("a different password",a),false);
 assert.equal(await verifyPassword(password,{...a,salt:"invalid"}),false);
});
test("credential input boundaries",async()=>{
 assert.equal(normalizeEmail(" Test@Example.COM "),"test@example.com");
 assert.equal(normalizeEmail("invalid"),null);
 assert.equal(validPassword("short"),false);
 assert.equal(validPassword("😀".repeat(65)),false);
 await assert.rejects(hashPassword("short"));
});
