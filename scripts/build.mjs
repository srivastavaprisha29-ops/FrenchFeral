import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const sources = ["index.html","account.js","curriculum/content.mjs","curriculum/engine.mjs","curriculum/grammar.mjs","curriculum/mastery.mjs","curriculum/dashboard.mjs","curriculum/daily-plan.mjs","curriculum/listening.mjs","curriculum/immersion.mjs","curriculum/advanced.mjs","curriculum/persistence.mjs","curriculum/vocabulary.mjs","curriculum/placement.mjs","curriculum/progression.mjs","cafe.webp","campus.webp","library.webp","metro.webp","paper.webp","paris-collage.webp"];
const assets = Object.fromEntries(await Promise.all(sources.map(async name => {
  const file = await readFile(new URL(name,root));
  return ["/"+name,file.toString("base64")];
})));
const dist = new URL("dist/server/",root);
await mkdir(dist,{recursive:true});
const worker = await readFile(new URL("worker/index.mjs",root),"utf8");
const persistence=(await readFile(new URL("curriculum/persistence.mjs",root),"utf8")).replaceAll("export function ","function ");
const password=(await readFile(new URL("worker/password.mjs",root),"utf8")).replaceAll("export ","");
const emailAuth=await readFile(new URL("worker/email-auth.mjs",root),"utf8");
const identity=(await readFile(new URL("worker/identity.mjs",root),"utf8")).replaceAll("export ","");
const linkAuth=await readFile(new URL("worker/link-email.mjs",root),"utf8");
await writeFile(new URL("index.js",dist),"const assets = "+JSON.stringify(assets)+";\n"+persistence+"\n"+password+"\n"+emailAuth+"\n"+identity+"\n"+linkAuth+"\n"+worker);
