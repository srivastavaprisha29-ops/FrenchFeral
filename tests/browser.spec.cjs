const {test,expect}=require("@playwright/test");
for(const viewport of [{width:1280,height:900},{width:375,height:812}]){
 test("guest navigation and draft persistence "+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/");
 for(const name of ["Lessons","Grammar","Vocabulary","Placement","Listening","Paris","Advanced","Review","Dashboard"]){
 await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name,exact:true}).click();
 await expect(page.locator("nav button[aria-current=page]")).toHaveText(name);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 }
 await page.getByRole("button",{name:"Advanced",exact:true}).click();
 await page.locator("#advanced-draft").fill("Bonjour, je souhaite étudier à Paris.");
 await page.reload();
 await page.getByRole("button",{name:"Advanced",exact:true}).click();
 await expect(page.locator("#advanced-draft")).toHaveValue("Bonjour, je souhaite étudier à Paris.");
 expect(errors).toEqual([]);
 });
}

test("learning exercises and restored results",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/");
 const nav=name=>page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name,exact:true}).click();
 const content=await page.evaluate(async()=>({phrases:(await import("/curriculum/listening.mjs")).listeningPhrases,scenes:(await import("/curriculum/immersion.mjs")).scenarios,units:(await import("/curriculum/advanced.mjs")).advancedUnits}));
 await nav("Grammar");
 for(const [i,v] of ["suis","es","est","sommes","êtes","sont"].entries())await page.locator("#conj-"+i).fill(v);
 await page.getByRole("button",{name:"Check conjugation"}).click();
 await expect(page.locator("[data-feedback='0']")).toHaveText("Correct");
 await nav("Listening");
 await page.locator("#dictation-answer").fill(content.phrases[0].fr);
 await page.getByRole("button",{name:"Check dictation"}).click();
 await expect(page.locator("#listen-feedback")).toContainText("100%");
 await nav("Paris");
 await page.getByRole("button",{name:"Start conversation"}).first().click();
 for(const node of content.scenes[0].nodes){
 const index=node.choices.findIndex(c=>c.correct===true);
 if(index<0)throw Error("Missing correct scenario choice");
 await page.locator('button[data-action="scene-choice"][data-value="'+index+'"]').click();
 }
 await expect(page.locator("#app")).toContainText("Conversation complete");
 await nav("Advanced");
 await page.locator('input[name="choice"][value="'+content.units[0].correct+'"]').check();
 await page.getByRole("button",{name:"Check comprehension"}).click();
 await expect(page.locator("#advanced-feedback")).toContainText("Correct.");
 await page.reload();await nav("Dashboard");
 await expect(page.locator("#app")).toContainText("Recent skill results");
 await expect(page.locator("#app")).toContainText("reading");
 await expect(page.locator("#app")).toContainText("immersion");
 await expect(page.locator("#app")).toContainText("listening");
 expect(errors).toEqual([]);
});
test("complete guest lesson",async({page})=>{
 await page.goto("http://127.0.0.1:8765/");
 await page.getByRole("navigation").getByRole("button",{name:"Lessons",exact:true}).click();
 await page.locator('button[data-action="start"]').first().click();
 await page.getByRole("button",{name:"Read the dialogue →"}).click();
 await page.getByRole("button",{name:"Try the checkpoint →"}).click();
 await page.locator('form textarea[name="answer"],form input[name="answer"]').first().fill("Bonjour");
 await page.locator('form button[type="submit"],form button.button').first().click();
 await page.locator('button[data-action="next"]').first().click();
 await page.locator('form[data-form="response"] textarea').fill("Bonjour, je suis étudiante.");
 await page.getByRole("button",{name:"Submit response"}).click();
 await page.getByRole("button",{name:"Finish session →"}).click();
 await expect(page.locator("#app")).toContainText("Session complete");
});

test("placement and vocabulary survive guest reload",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/");
 const nav=name=>page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name,exact:true}).click();
 const questions=await page.evaluate(async()=> (await import("/curriculum/placement.mjs")).questions);
 await nav("Placement");
 for(const q of questions)await page.locator('input[name="placement-'+q.id+'"][value="'+q.correct+'"]').check();
 await page.getByRole("button",{name:"Get recommendation"}).click();
 await expect(page.locator("#placement-result")).toContainText("B2");
 await nav("Vocabulary");
 const id=await page.locator('form[data-form="vocabulary"]').getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect(page.locator("#vocab-feedback")).toContainText("Correct.");
 await page.reload();await nav("Vocabulary");
 await expect(page.locator('form[data-form="vocabulary"]')).not.toHaveAttribute("data-word",id);
 await expect(page.locator("#app")).toContainText("1/");
 await nav("Dashboard");
 await expect(page.locator("#app")).toContainText("Recommended: B2");
 expect(errors).toEqual([]);
});

test("vocabulary incorrect recall remains due and can recover",async({page})=>{
 await page.goto("http://127.0.0.1:8765/");
 await page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 const form=page.locator('form[data-form="vocabulary"]');
 const id=await form.getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill("incorrect test response");
 await page.getByRole("button",{name:"Check word"}).click();
 await expect(page.locator("#vocab-feedback")).toContainText("Review:");
 await expect(form.locator("button")).toBeDisabled();
 await page.locator("#vocab-next").click();
 await expect(form).toHaveAttribute("data-word",id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect(page.locator("#vocab-feedback")).toContainText("Correct.");
 await page.locator("#vocab-next").click();
 await expect(form).not.toHaveAttribute("data-word",id);
});
test("B2 conversation supports incorrect answer recovery",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/");
 const scenes=await page.evaluate(async()=> (await import("/curriculum/immersion.mjs")).scenarios);
 const scene=scenes.find(s=>s.level==="B2");
 await page.getByRole("navigation").getByRole("button",{name:"Paris",exact:true}).click();
 await page.locator('button[data-action="scene"][data-value="'+scene.id+'"]').click();
 const choice=i=>page.locator('button[data-action="scene-choice"][data-value="'+i+'"]');
 for(const [i,node] of scene.nodes.entries()){
 if(i===0){await choice(node.choices.findIndex(c=>!c.correct)).click();await expect(choice(node.choices.findIndex(c=>c.correct))).toBeVisible();}
 await choice(node.choices.findIndex(c=>c.correct)).click();
 }
 await expect(page.locator("#app")).toContainText("Conversation complete");
 await page.reload();
 await page.getByRole("navigation").getByRole("button",{name:"Dashboard",exact:true}).click();
 await expect(page.locator("#app")).toContainText("80%");
 expect(errors).toEqual([]);
});

for(const fail of [false,true])test("legacy mastery migration preserves data on storage failure "+fail,async({page})=>{
 await page.addInitScript(fail=>{
 const legacy={"present.être.0":{attempts:2,correct:1,streak:0,due:1,last:1}};
 localStorage.setItem("frenchferal.grammar.v1",JSON.stringify(legacy));
 if(fail){const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==="frenchferal.v1")throw new Error("Simulated quota failure");return original.call(this,k,v);};}
 },fail);
 await page.goto("http://127.0.0.1:8765/");
 await expect(page.locator("#app h1")).toBeVisible();
 const state=await page.evaluate(()=>({legacy:localStorage.getItem("frenchferal.grammar.v1"),current:JSON.parse(localStorage.getItem("frenchferal.v1")||"{}")}));
 if(fail)expect(state.legacy).not.toBeNull();
 else{expect(state.legacy).toBeNull();expect(state.current.extended.grammar["present.être.0"].attempts).toBe(2);}
});

test("authenticated lost acknowledgement survives reload without duplicate vocabulary attempt",async({page})=>{
 const origin="https://frenchferal.test";
 let row={revision:0,generation:"",progress:null,imported_guest:false},lost=false;
 await page.route(origin+"/**",async route=>{
 const req=route.request(),path=new URL(req.url()).pathname;
 if(path==="/api/session")return route.fulfill({json:{user:{id:"test-learner"}}});
 if(path==="/api/progress"){
 if(req.method()==="GET")return route.fulfill({json:row});
 const body=req.postDataJSON();
 if(row.progress?.syncOperations?.includes(body.operation))return route.fulfill({json:{...row,replayed:true}});
 if(body.revision!==row.revision||body.generation!==row.generation)return route.fulfill({status:409,json:{}});
 row={revision:row.revision+1,generation:row.generation||"test-generation",imported_guest:false,progress:{...body.progress,syncOperations:[...(row.progress?.syncOperations||[]),body.operation]}};
 if(!lost){lost=true;return route.abort("failed");}
 return route.fulfill({json:row});
 }
 const response=await route.fetch({url:"http://127.0.0.1:8765"+path});
 return route.fulfill({response});
 });
 await page.goto(origin+"/");
 await page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 const form=page.locator('form[data-form="vocabulary"]');
 await expect(form).toBeVisible();
 const id=await form.getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect.poll(()=>lost).toBe(true);
 await page.reload();
 await page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 await expect(form).not.toHaveAttribute("data-word",id);
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem("frenchferal.pending.v1.test-learner"))).toBeNull();
 expect(row.progress.extended.vocabulary[id].attempts).toBe(1);
});

test("uncommitted offline attempt merges with concurrent device progress after reload",async({page})=>{
 const origin="https://frenchferal.test";
 let row={revision:1,generation:"existing",progress:{total:0,passed:0},imported_guest:false},blocked=true,failed=false;
 await page.route(origin+"/**",async route=>{
 const req=route.request(),path=new URL(req.url()).pathname;
 if(path==="/api/session")return route.fulfill({json:{user:{id:"offline-learner"}}});
 if(path==="/api/progress"){
 if(req.method()==="GET")return route.fulfill({json:row});
 if(blocked){failed=true;return route.abort("failed");}
 const body=req.postDataJSON();
 if(body.revision!==row.revision||body.generation!==row.generation)return route.fulfill({status:409,json:{}});
 row={...row,revision:row.revision+1,progress:{...body.progress,syncOperations:[...(row.progress?.syncOperations||[]),body.operation]}};
 return route.fulfill({json:row});
 }
 return route.fulfill({response:await route.fetch({url:"http://127.0.0.1:8765"+path})});
 });
 await page.goto(origin+"/");
 await page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 const form=page.locator('form[data-form="vocabulary"]');
 await expect(form).toBeVisible();
 const id=await form.getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect.poll(()=>failed).toBe(true);
 row={...row,revision:2,progress:{total:3,passed:2}};
 blocked=false;
 await page.reload();
 await expect.poll(()=>row.progress.extended?.vocabulary?.[id]?.attempts).toBe(1);
 expect(row.progress.total).toBe(3);
 expect(row.progress.passed).toBe(2);
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem("frenchferal.pending.v1.offline-learner"))).toBeNull();
});

test("offline checkpoint remains isolated across authenticated account changes",async({page})=>{
 const origin="https://frenchferal.test";
 let user="learner-a",failed=false,blocked=true;
 const rows={"learner-a":{revision:1,generation:"a",progress:{total:0},imported_guest:false},"learner-b":{revision:1,generation:"b",progress:{total:0},imported_guest:false}};
 await page.route(origin+"/**",async route=>{
 const req=route.request(),path=new URL(req.url()).pathname;
 if(path==="/api/session")return route.fulfill({json:{user:{id:user}}});
 if(path==="/api/progress"){
 const row=rows[user];
 if(req.method()==="GET")return route.fulfill({json:row});
 if(blocked){failed=true;return route.abort("failed");}
 const body=req.postDataJSON();
 if(body.revision!==row.revision||body.generation!==row.generation)return route.fulfill({status:409,json:{}});
 rows[user]={...row,revision:row.revision+1,progress:{...body.progress,syncOperations:[body.operation]}};
 return route.fulfill({json:rows[user]});
 }
 return route.fulfill({response:await route.fetch({url:"http://127.0.0.1:8765"+path})});
 });
 const nav=()=>page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 await page.goto(origin+"/");await nav();
 const form=page.locator('form[data-form="vocabulary"]');
 await expect(form).toBeVisible();
 const id=await form.getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect.poll(()=>failed).toBe(true);
 user="learner-b";blocked=false;
 await page.reload();await nav();
 await expect(form).toHaveAttribute("data-word",id);
 expect(rows["learner-b"].revision).toBe(1);
 expect(await page.evaluate(()=>localStorage.getItem("frenchferal.pending.v1.learner-a"))).not.toBeNull();
 user="learner-a";
 await page.reload();
 await expect.poll(()=>rows["learner-a"].progress.extended?.vocabulary?.[id]?.attempts).toBe(1);
 expect(rows["learner-b"].revision).toBe(1);
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem("frenchferal.pending.v1.learner-a"))).toBeNull();
});

test("authenticated storage failure retains in-memory attempt for retry",async({page})=>{
 const origin="https://frenchferal.test";
 let row={revision:1,generation:"existing",progress:{total:0},imported_guest:false},blocked=true,failed=false;
 await page.addInitScript(()=>{
 const original=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(k.startsWith("frenchferal.pending."))throw new Error("Simulated quota failure");return original.call(this,k,v);};
 });
 await page.route(origin+"/**",async route=>{
 const req=route.request(),path=new URL(req.url()).pathname;
 if(path==="/api/session")return route.fulfill({json:{user:{id:"quota-learner"}}});
 if(path==="/api/progress"){
 if(req.method()==="GET")return route.fulfill({json:row});
 if(blocked){failed=true;return route.abort("failed");}
 const body=req.postDataJSON();
 if(body.revision!==row.revision||body.generation!==row.generation)return route.fulfill({status:409,json:{}});
 row={...row,revision:row.revision+1,progress:{...body.progress,syncOperations:[body.operation]}};
 return route.fulfill({json:row});
 }
 return route.fulfill({response:await route.fetch({url:"http://127.0.0.1:8765"+path})});
 });
 await page.goto(origin+"/");
 await page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 const form=page.locator('form[data-form="vocabulary"]');
 await expect(form).toBeVisible();
 const id=await form.getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect.poll(()=>failed).toBe(true);
 await page.getByRole("navigation").getByRole("button",{name:"Account",exact:true}).click();
 await expect(page.getByRole("button",{name:"Retry sync"})).toBeVisible();
 blocked=false;
 await page.getByRole("button",{name:"Retry sync"}).click();
 await expect.poll(()=>row.progress.extended?.vocabulary?.[id]?.attempts).toBe(1);
 expect(row.revision).toBe(2);
});

test("same-account tabs contend for lock and recover after owner closes",async({context,page})=>{
 const origin="https://frenchferal.test";
 const row={revision:1,generation:"lock-test",progress:{total:0},imported_guest:false};
 await context.route(origin+"/**",async route=>{
 const path=new URL(route.request().url()).pathname;
 if(path==="/api/session")return route.fulfill({json:{user:{id:"lock-learner"}}});
 if(path==="/api/progress")return route.fulfill({json:row});
 return route.fulfill({response:await route.fetch({url:"http://127.0.0.1:8765"+path})});
 });
 const nav=(p,name)=>p.getByRole("navigation").getByRole("button",{name,exact:true}).click();
 await page.goto(origin+"/");await nav(page,"Vocabulary");
 await expect(page.locator('form[data-form="vocabulary"]')).toBeVisible();
 const second=await context.newPage();
 await second.goto(origin+"/");await nav(second,"Account");
 await expect(second.locator("#app")).toContainText("This account is open in another tab");
 await nav(second,"Vocabulary");
 await expect(second.locator('form[data-form="vocabulary"]')).toHaveCount(0);
 await page.close();
 await nav(second,"Account");
 await second.getByRole("button",{name:"Retry connection"}).click();
 await nav(second,"Vocabulary");
 await expect(second.locator('form[data-form="vocabulary"]')).toBeVisible();
});

for(const mode of ["unsupported","constructor","denied","success","cancel"])test("speech lifecycle: "+mode,async({page})=>{
 await page.addInitScript(mode=>{
 window.speechAborts=0;
 const C=mode==="unsupported"?undefined:class{
 constructor(){if(mode==="constructor")throw Error("Unavailable");}
 start(){if(mode==="denied")setTimeout(()=>this.onerror?.({error:"not-allowed"}),10);
 if(mode==="success")setTimeout(()=>{this.onresult?.({results:[[{transcript:window.expectedSpeech}]]});this.onend?.();},10);}
 abort(){window.speechAborts++;}
 };
 Object.defineProperty(window,"SpeechRecognition",{configurable:true,value:C});
 Object.defineProperty(window,"webkitSpeechRecognition",{configurable:true,value:C});
 },mode);
 await page.goto("http://127.0.0.1:8765/");
 const nav=name=>page.getByRole("navigation").getByRole("button",{name,exact:true}).click();
 await nav("Listening");
 await page.locator("#listen-mode").selectOption("repeat");
 const start=page.locator("#speech-start");
 if(mode==="unsupported"){
 await expect(start).toBeDisabled();
 await expect(page.locator("#app")).toContainText("Automatic speech recognition is unavailable");
 await page.locator("#listen-mode").selectOption("dictation");
 await expect(page.locator("#dictation-answer")).toBeVisible();return;
 }
 await page.evaluate(async()=>{window.expectedSpeech=(await import("/curriculum/listening.mjs")).listeningPhrases[0].fr;});
 await start.click();
 if(mode==="constructor")await expect(page.locator("#listen-feedback")).toContainText("could not initialize");
 if(mode==="denied")await expect(page.locator("#listen-feedback")).toContainText("Microphone permission denied");
 if(mode==="success")await expect(page.locator("#listen-feedback")).toContainText("Word match: 100%");
 if(mode==="cancel"){await nav("Vocabulary");expect(await page.evaluate(()=>window.speechAborts)).toBe(1);}
});

test("packaged worker CSP permits application and blocks injected inline scripts",async({page,context})=>{
 const {execFileSync}=require("node:child_process");
 const {readFileSync}=require("node:fs");
 execFileSync(process.execPath,["scripts/build.mjs"]);
 const source=readFileSync("dist/server/index.js","utf8");
 const worker=(await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"))).default;
 await context.route("https://csp.frenchferal.test/**",async route=>{
 const response=await worker.fetch(new Request(route.request().url()),{});
 await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:Buffer.from(await response.arrayBuffer())});
 });
 const response=await page.goto("https://csp.frenchferal.test/");
 expect(response.headers()["content-security-policy"]).toContain("sha256-");
 await page.getByRole("navigation",{name:"Main navigation"}).getByRole("button",{name:"Vocabulary",exact:true}).click();
 await expect(page.locator('form[data-form="vocabulary"]')).toBeVisible();
 await page.evaluate(()=>{const script=document.createElement("script");script.textContent="window.injectedScriptExecuted=true";document.body.append(script);});
 expect(await page.evaluate(()=>window.injectedScriptExecuted)).toBeUndefined();
});

test("signed-in deletion clears learner content and permits fresh practice",async({page})=>{
 const origin="https://frenchferal.test";
 let row={revision:1,generation:"before-delete",imported_guest:true,progress:{version:2,total:3,passed:2,extended:{drafts:{email:{text:"Private draft",last:1}}}}};
 await page.route(origin+"/**",async route=>{
 const req=route.request(),path=new URL(req.url()).pathname;
 if(path==="/api/session")return route.fulfill({json:{user:{id:"delete-learner"}}});
 if(path==="/api/progress"){
 if(req.method()==="GET")return route.fulfill({json:row});
 const body=req.postDataJSON();
 if(body.revision!==row.revision||body.generation!==row.generation)return route.fulfill({status:409,json:{}});
 if(req.method()==="DELETE")row={revision:row.revision+1,generation:"after-delete",imported_guest:false,progress:null};
 else row={...row,revision:row.revision+1,progress:{...body.progress,syncOperations:[body.operation]}};
 return route.fulfill({json:row});
 }
 return route.fulfill({response:await route.fetch({url:"http://127.0.0.1:8765"+path})});
 });
 const nav=name=>page.getByRole("navigation").getByRole("button",{name,exact:true}).click();
 await page.goto(origin+"/");await nav("Account");
 const del=page.getByRole("button",{name:"Delete synced data"});
 await expect(del).toBeVisible();
 page.once("dialog",d=>d.accept());
 await del.click();
 await expect.poll(()=>row.progress).toBeNull();
 await expect(page.locator("#app")).toContainText("Synced data deleted.");
 await page.reload();await nav("Vocabulary");
 const form=page.locator('form[data-form="vocabulary"]');
 await expect(form).toBeVisible();
 const id=await form.getAttribute("data-word");
 const word=await page.evaluate(async id=>(await import("/curriculum/vocabulary.mjs")).deck.find(w=>w.id===id),id);
 await page.locator("#vocab-answer").fill(word.fr);
 await page.getByRole("button",{name:"Check word"}).click();
 await expect.poll(()=>row.progress?.extended?.vocabulary?.[id]?.attempts).toBe(1);
 expect(row.generation).toBe("after-delete");
 expect(row.progress.extended?.drafts?.email).toBeUndefined();
});
