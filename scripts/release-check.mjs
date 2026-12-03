import {readFile,stat} from "node:fs/promises";
import assert from "node:assert/strict";
import {gzipSync} from "node:zlib";
const root=new URL("../",import.meta.url);
const worker=await readFile(new URL("dist/server/index.js",root),"utf8");
const match=worker.match(/^const assets = (.+);\n/);
assert.ok(match,"Missing packaged assets");
const assets=JSON.parse(match[1]);
const report=[];
for(const [name,encoded] of Object.entries(assets)){
 const bytes=Buffer.from(encoded,"base64");
 assert.deepEqual(bytes,await readFile(new URL(name.slice(1),root)),name);
 const limit=name.endsWith(".webp")?1024*1024:name.endsWith(".html")?256*1024:128*1024;
 assert.ok(bytes.length<=limit,name+" exceeds asset budget");
 report.push({asset:name,bytes:bytes.length,gzip:gzipSync(bytes).length});
}
for(const name of ["index.html","curriculum/progression.mjs","curriculum/placement.mjs","curriculum/vocabulary.mjs"])assert.ok(assets["/"+name],name);
for(const name of Object.keys(assets).filter(n=>n.endsWith(".mjs")||n.endsWith(".html"))){
 const source=Buffer.from(assets[name],"base64").toString();
 for(const m of source.matchAll(/from\s+["'](\.\.?\/[^"']+)["']/g)){
 const target=new URL(m[1],"https://example.test"+name).pathname;
 assert.ok(assets[target],name+" missing dependency "+target);
 }
}
const bytes=(await stat(new URL("dist/server/index.js",root))).size;
assert.ok(bytes<=8*1024*1024,"Worker exceeds proposed 8 MiB package budget");
console.log(JSON.stringify({workerBytes:bytes,workerGzipBytes:gzipSync(worker).length,assets:report},null,2));
