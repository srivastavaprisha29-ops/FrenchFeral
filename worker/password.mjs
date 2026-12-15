const encoder = new TextEncoder();
const hex = bytes => Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");
const unhex = value => Uint8Array.from(value.match(/../g),x=>parseInt(x,16));
export function normalizeEmail(value){
 if(typeof value!=="string")return null;
 const email=value.trim().toLowerCase();
 return email.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:null;
}
export function validPassword(value){
 return typeof value==="string" && Array.from(value).length>=15 && encoder.encode(value).length<=256;
}
async function derive(password,salt){
 const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:unhex(salt),iterations:600000},key,256)));
}
export async function hashPassword(password){
 if(!validPassword(password))throw new Error("Invalid password length");
 const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
 return {salt,password_hash:"pbkdf2-sha256:600000:"+await derive(password,salt)};
}
export async function verifyPassword(password,record){
 if(!validPassword(password)||!record||! /^[a-f0-9]{32}$/.test(record.salt)||! /^pbkdf2-sha256:600000:[a-f0-9]{64}$/.test(record.password_hash))return false;
 const actual=await derive(password,record.salt),expected=record.password_hash.split(":")[2];
 let difference=0;
 for(let i=0;i<64;i++)difference|=actual.charCodeAt(i)^expected.charCodeAt(i);
 return difference===0;
}
