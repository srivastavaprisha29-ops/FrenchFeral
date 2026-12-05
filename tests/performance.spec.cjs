const {test,expect}=require("@playwright/test");
for(const profile of [{name:"desktop",width:1440,height:900,cpu:1},{name:"mobile-emulated",width:375,height:812,cpu:4}]){
 test("local performance "+profile.name,async({page},info)=>{
 await page.setViewportSize({width:profile.width,height:profile.height});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send("Emulation.setCPUThrottlingRate",{rate:profile.cpu});
 await cdp.send("Network.enable");await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
 const samples=[];
 for(let i=0;i<3;i++){
 await page.goto("http://127.0.0.1:8765/",{waitUntil:"load"});
 await expect(page.locator("#app h1")).toBeVisible();
 const metrics=await page.evaluate(()=>{const n=performance.getEntriesByType("navigation")[0];return {loadMs:n.loadEventEnd,domContentLoadedMs:n.domContentLoadedEventEnd,transferBytes:performance.getEntriesByType("resource").reduce((s,r)=>s+r.transferSize,0)+n.transferSize};});
 const views=[];
 for(const name of ["Grammar","Vocabulary","Placement","Listening","Paris","Advanced","Dashboard"]){
 const start=Date.now();await page.getByRole("navigation").getByRole("button",{name,exact:true}).click();await expect(page.locator("#app h1")).toBeVisible();views.push({name,ms:Date.now()-start});
 }
 samples.push({...metrics,views});
 }
 await info.attach("performance-"+profile.name,{body:JSON.stringify({profile,samples},null,2),contentType:"application/json"});
 for(const s of samples){expect(s.transferBytes).toBeLessThan(1024*1024);expect(s.loadMs).toBeGreaterThan(0);expect(s.loadMs).toBeLessThan(2000);for(const v of s.views)expect(v.ms).toBeLessThan(1000);}
 });
}
