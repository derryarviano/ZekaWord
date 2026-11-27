const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const source=fs.readFileSync('app/app.js','utf8');
const gate=source.slice(source.indexOf('async function parentGate('),source.indexOf('\nasync function deleteData('));
const api=source.slice(source.indexOf('async function api('),source.indexOf('\nfunction toast('));
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage({viewport:{width:360,height:740}});
  for(const lang of ['en','id']){
   await page.setContent('<dialog id="dialog"></dialog>');
   await page.evaluate(({gate,api,lang})=>{
    window.dialog=document.querySelector('dialog');window.state={me:{parentUnlocked:false}};
    window.ui=(id,en)=>lang==='id'?id:en;window.ph=()=>'';window.esc=x=>x;
    window.stopAudio=()=>{};window.refreshProgress=async()=>{};window.toast=()=>{};
    window.setScreen=()=>{};window.success=0;window.qaStatus=403;window.calls=0;
    window.fetch=async()=>{calls++;if(qaStatus==='offline')throw Error('network');
      if(qaStatus==='pending')return new Promise(()=>{});
      return {ok:qaStatus===200,status:qaStatus,json:async()=>qaStatus===200?{ok:true}:{error:'raw server error'}};};
    window.eval(api+'\n'+gate);parentGate(()=>success++);
   },{gate,api,lang});
   for(const status of [403,429,401,'offline']){
    await page.evaluate(s=>window.qaStatus=s,status);
    await page.locator('#gate-password').fill('synthetic-wrong-password');
    await page.locator('#gate-form button[type=submit]').click();
    await page.waitForFunction(()=>!document.querySelector('#gate-form button[type=submit]').disabled);
    assert.equal(await page.locator('dialog').evaluate(x=>x.open),true);
    assert.equal(await page.evaluate(()=>success),0);
    assert.ok((await page.locator('#gate-error').textContent()).length>12);
    assert.ok(!(await page.locator('#gate-error').textContent()).includes('raw server error'));
    assert.equal(await page.locator('.gate-close').isEnabled(),true);
   }
   await page.locator('#gate-password').fill('synthetic-correct-password');
   assert.equal(await page.locator('#gate-error').textContent(),'');
   await page.evaluate(()=>window.qaStatus=200);
   await page.locator('#gate-form button[type=submit]').click();
   await page.waitForFunction(()=>success===1);
   assert.equal(await page.locator('dialog').evaluate(x=>x.open),false);
   assert.equal(await page.locator('#gate-password').inputValue(),'');
   console.log(lang+': wrong password, rate limit, expired session, offline, correction and successful retry passed');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
