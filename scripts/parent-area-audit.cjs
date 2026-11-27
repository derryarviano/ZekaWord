/* Local synthetic UI acceptance. No family account, receipt or checkout used. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.cwd(),out=path.join(root,'artifacts/parent-area-audit-20261125');fs.mkdirSync(out,{recursive:true});
const offers=[
 {basePlanId:'monthly',offerToken:'monthly-base',phases:[{formattedPrice:'Rp 10.000',billingPeriod:'P1M',recurrenceMode:1}]},
 {basePlanId:'monthly',offerToken:'monthly-trial',phases:[{formattedPrice:'Gratis',billingPeriod:'P7D',recurrenceMode:2},{formattedPrice:'Rp 10.000',billingPeriod:'P1M',recurrenceMode:1}]},
 {basePlanId:'six-months',offerToken:'six',phases:[{formattedPrice:'Rp 30.000',billingPeriod:'P6M',recurrenceMode:1}]},
 {basePlanId:'annual',offerToken:'year',phases:[{formattedPrice:'Rp 49.000',billingPeriod:'P1Y',recurrenceMode:1}]}
];
const app=fs.readFileSync('app/app.js','utf8').replace(/\ninitialize\(\);/, '\nwindow.__qa={state,render,billingState,beginBillingOperation,finishBillingOperation,refreshBillingPanel,api};');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const results=[];
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE:',e.message)});
  await page.clock.install();
  await page.route('http://woph-audit.local/**',async route=>{
   const url=new URL(route.request().url());
   if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/parent-area.css"><main id="app"></main><dialog id="dialog"></dialog><script src="/premium-access.js"></script><script src="/app.js"></script>'});
   if(url.pathname==='/app.js')return route.fulfill({contentType:'text/javascript',body:app});
   let p=url.pathname==='/premium-access.js'?'prototype/premium-access.js':url.pathname.startsWith('/assets/')?'prototype'+url.pathname:'app'+url.pathname;
   p=path.resolve(root,p);if(!p.startsWith(root+path.sep)||!fs.existsSync(p))return route.fulfill({status:404,body:''});
   return route.fulfill({path:p});
  });
  await page.goto('http://woph-audit.local/');
  await page.evaluate(()=>{
   window.PHOSPHOR={'arrow-left':'<svg viewBox="0 0 24 24"><path d="M14 5L7 12l7 7M7 12h13" fill="none" stroke="currentColor" stroke-width="2"/></svg>'};window.restoreCalls=0;window.purchaseCalls=0;
   window.AndroidWoph={subscriptionCatalog(){},purchasePlan(){purchaseCalls++},restorePurchases(){restoreCalls++},stopAudio(){},stopListening(){},acknowledgePurchase(){}};
   window.qaAccount={id:'synthetic-parent',email:'parent@example.test',parentUnlocked:true,profiles:[{id:'a',nickname:'Alex'},{id:'b',nickname:'Sam'},{id:'c',nickname:'Rani'}],billingMode:'google',premium:false,premiumUntil:0,testerAccessEnabled:false};
   window.qaApiMode='ok';window.fetch=async(url,options={})=>{
    if(qaApiMode==='hang')return new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError'))));
    if(qaApiMode==='offline')throw Error('offline');
    const body=String(url).endsWith('/me')?qaAccount:{ok:true};return {ok:true,status:200,json:async()=>body};
   };
  });
  for(const language of ['en','id'])for(const width of [320,390,768,1024]){
   await page.setViewportSize({width,height:width>=768?768:844});
   await page.evaluate(({language,offers})=>{
    const q=__qa;q.state.me={...qaAccount};q.state.profile=null;q.state.screen='parents';q.state.onboard.uiLanguage=language;q.state.billing=null;q.render();
    return wophNativeBilling({type:'catalog',productId:'woph_family',offers});
   },{language,offers});
   await page.locator('[data-parent-section="family-plans"]').click();
   assert.equal(await page.locator('.parent-premium-page').count(),1);
   assert.equal(await page.locator('.google-plan').count(),3);
   assert.equal(await page.locator('[name=billing-offer]:checked').count(),0);
   assert.equal(await page.locator('[data-action=subscribe-plan]').isDisabled(),true);
   await page.locator('[name=billing-offer][value="monthly-trial"]').check();
   assert.equal(await page.locator('[data-action=subscribe-plan]').isEnabled(),true);
   assert.match(await page.locator('#billing-selection').textContent(),/10.000/);
   assert.equal(await page.locator('[data-action=subscribe-plan]').getAttribute('disabled'),null);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
   assert.equal(overflow,false,`overflow ${language}/${width}`);
   const radioSize=await page.locator('.google-plan input').first().boundingBox();assert.ok(radioSize.width>=24&&radioSize.width<30);
   const labelSize=await page.locator('.google-plan').first().boundingBox();assert.ok(labelSize.height>=48);
   assert.equal(await page.evaluate(()=>purchaseCalls),0);
   await page.screenshot({path:path.join(out,`${language}-${width}-plans.png`),fullPage:true});
   const fromParents=(await page.locator('#google-billing-panel').innerHTML()).replaceAll(' style=""','');
   await page.evaluate(()=>{__qa.state.familyOfferReturn='entry';__qa.state.screen='familyOffer';__qa.render()});
   assert.equal((await page.locator('#google-billing-panel').innerHTML()).replaceAll(' style=""',''),fromParents,'entry and parent checkout must be identical');
   await page.screenshot({path:path.join(out,`${language}-${width}-entry.png`),fullPage:true});
   results.push({language,width,threePlans:true,noDefaultSelection:true,noOverflow:true});
  }
  // Native store never calls back: UI must recover without altering entitlement.
  await page.evaluate(()=>{__qa.state.me.premium=true;__qa.state.me.premiumUntil=Date.now()/1000+3600;qaAccount={...__qa.state.me};__qa.refreshBillingPanel()});
  await page.locator('[data-action=restore]').click();
  assert.equal(await page.locator('[data-action=restore]').isDisabled(),true);
  await page.clock.fastForward(30001);
  assert.equal(await page.locator('[data-action=restore]').isEnabled(),true);
  assert.equal(await page.evaluate(()=>__qa.state.me.premium),true);
  assert.match(await page.locator('.billing-message').textContent(),/jangan membeli ulang|do not buy again/);
  // Successful native receipt event is reverified by the authenticated API.
  await page.locator('[data-action=restore]').click();
  await page.evaluate(()=>wophNativeBilling({type:'purchase',purchaseToken:'synthetic-receipt'}));
  assert.equal(await page.locator('[data-action=restore]').isEnabled(),true);
  assert.match(await page.locator('.billing-message').textContent(),/berhasil dipulihkan|Purchases restored/);
  await page.screenshot({path:path.join(out,'active-restored.png'),fullPage:true});
  // API that never completes must abort and allow a retry.
  await page.evaluate(()=>{qaApiMode='hang';window.timeoutResolved=false;__qa.api('me').catch(()=>timeoutResolved=true)});
  await page.clock.fastForward(20001);await page.waitForFunction(()=>timeoutResolved);
  await page.evaluate(()=>qaApiMode='ok');
  // Unavailable offers, cancellation and a pending payment never grant access.
  await page.evaluate(()=>{__qa.state.me.premium=false;__qa.state.me.premiumUntil=0;__qa.state.billing=null;__qa.refreshBillingPanel();return wophNativeBilling({type:'catalog',productId:'woph_family',offers:[]})});
  assert.equal(await page.locator('[data-action=subscribe-plan]').count(),0);
  assert.equal(await page.locator('[data-action=billing-refresh]').isEnabled(),true);
  await page.screenshot({path:path.join(out,'no-offers.png'),fullPage:true});
  for(const code of ['purchase-pending','purchase-canceled','restore-empty','store-unavailable']){
   await page.evaluate(code=>{__qa.beginBillingOperation('restore');return wophNativeBilling({type:'status',code})},code);
   assert.equal(await page.evaluate(()=>__qa.state.me.premium),false);
   assert.equal(await page.locator('[data-action=restore]').isEnabled(),true);
   assert.ok((await page.locator('.billing-message').textContent()).length>8);
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(out,'acceptance.json'),JSON.stringify({synthetic:true,results,entryAndParentCheckoutIdentical:true,nativeTimeoutRecovery:true,receiptReverification:true,apiTimeout:true,emptyCanceledPendingAndUnavailableCovered:true,actualMoneyCharged:false,realDeviceRestoreProven:false},null,2));
  console.log('8 responsive language/width cases; three plans, explicit selection, timeout recovery, verified restore, API abort passed.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
