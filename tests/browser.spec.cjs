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
