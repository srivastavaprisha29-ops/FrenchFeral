import {readFile} from "node:fs/promises";
const report=JSON.parse(await readFile("test-results/audit.json","utf8"));
const audits=[];
function visit(suite){for(const spec of suite.specs||[])for(const test of spec.tests||[])for(const result of test.results||[])for(const a of result.attachments||[]){if(!/^(accessibility-audit|performance-)/.test(a.name))continue;const body=a.body?Buffer.from(a.body,"base64").toString("utf8"):awaitAttachment(a);audits.push({name:a.name,body});}for(const child of suite.suites||[])visit(child);}
function awaitAttachment(a){return a.path?readFile(a.path,"utf8"):null;}
for(const suite of report.suites||[])visit(suite);
const names=new Set();
for(const a of audits){const body=await a.body;if(!body)continue;const data=JSON.parse(body);names.add(a.name);console.log(a.name,JSON.stringify(data));}
for(const name of ["accessibility-audit","performance-desktop","performance-mobile-emulated"])if(!names.has(name))throw Error("Missing audit attachment: "+name);
