const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const out=path.join(process.cwd(),'flutter/qa');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:1});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4184',{waitUntil:'networkidle',timeout:60000});
 await page.waitForTimeout(4000);
 await page.screenshot({path:path.join(out,'welcome-phone.png')});
 const placeholder=page.locator('flt-semantics-placeholder');if(await placeholder.count())await placeholder.evaluate(e=>e.click());
 await page.waitForTimeout(1000);
 fs.writeFileSync(path.join(out,'runtime.json'),JSON.stringify({errors,semantics:await page.locator('body').innerText()},null,2));
 const explore=page.getByRole('button',{name:/Explore Flutter preview/});
 if(await explore.count()){await explore.click();await page.waitForTimeout(1500);await page.screenshot({path:path.join(out,'home-phone.png')});}
 await browser.close();console.log(JSON.stringify({out,errors}));
})().catch(e=>{console.error(e);process.exitCode=1;});
