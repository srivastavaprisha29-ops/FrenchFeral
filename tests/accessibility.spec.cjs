const {test,expect}=require("@playwright/test");
const {AxeBuilder}=require("@axe-core/playwright");
const views=["Today","Lessons","Grammar","Vocabulary","Placement","Listening","Paris","Advanced","Review","Dashboard","Account"];
test("keyboard skip link and navigation focus",async({page})=>{
 await page.goto("http://127.0.0.1:8765/");
 await page.keyboard.press("Tab");
 await expect(page.locator(".skip-link")).toBeFocused();
 await page.keyboard.press("Enter");
 await expect(page.locator("#app")).toBeFocused();
 await page.getByRole("navigation").getByRole("button",{name:"Vocabulary",exact:true}).click();
 await expect(page.locator("#app")).toBeFocused();
});
for(const width of [320,768,1440])test("responsive learning views "+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto("http://127.0.0.1:8765/");
 for(const name of views){
 await page.getByRole("navigation").getByRole("button",{name,exact:true}).click();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name).toBe(true);
 }
});
test("WCAG automated audit across learning views",async({page},info)=>{
 await page.goto("http://127.0.0.1:8765/");
 const findings=[];
 for(const name of views){
 await page.getByRole("navigation").getByRole("button",{name,exact:true}).click();
 const r=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
 findings.push({view:name,violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>n.target)}))});
 }
 await info.attach("accessibility-audit",{body:JSON.stringify(findings,null,2),contentType:"application/json"});
 expect(findings.flatMap(v=>v.violations.filter(x=>x.impact==="critical").map(x=>({view:v.view,...x})))).toEqual([]);
});
