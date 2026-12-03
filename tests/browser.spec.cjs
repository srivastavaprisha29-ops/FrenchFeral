const {test,expect}=require("@playwright/test");
for(const viewport of [{width:1280,height:900},{width:375,height:812}]){
 test("guest navigation and draft persistence "+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("http://127.0.0.1:8765/");
 for(const name of ["Lessons","Grammar","Listening","Paris","Advanced","Review","Dashboard"]){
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
