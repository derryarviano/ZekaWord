const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.addInitScript(()=>{
  window.bookAudioReview={played:[],ended:[],fallback:[]};
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){this.playbackRate=8;if(this.src.includes('/narrator/')){bookAudioReview.played.push(this.src);this.addEventListener('ended',()=>bookAudioReview.ended.push(this.src),{once:true})}return play.call(this)};
  window.AndroidWoph={stopAudio(){},speak(){},speakWithId(text){bookAudioReview.fallback.push(text)}};
 });
 await page.goto('http://127.0.0.1:4173/?screen=home&lang=en');
 const rows=[];
 for(const language of ['en','id']){
  await page.evaluate(language=>WophLiteracyPlayer.open('my-book',{language,profileId:'audio-review'}),language);
  for(let step=0;step<3;step++){
   await page.locator('[data-lit-book="0"]').click();
   await page.locator('[data-lit="book-next"]').click();
  }
  const lines=await page.locator('.lit-book-cover p').allTextContents();
  assert.equal(lines.length,3);
  await page.evaluate(()=>{bookAudioReview={played:[],ended:[],fallback:[]}});
  await page.locator('[data-lit="listen"]').first().click();
  await page.waitForFunction(()=>bookAudioReview.ended.length===3);
  const audio=await page.evaluate(()=>({...bookAudioReview}));
  assert.equal(audio.played.length,3);assert.deepEqual(audio.fallback,[]);
  rows.push({language,lines,...audio});
  await page.locator('[data-lit="listen"]').first().click();
  await page.waitForTimeout(10);
  await page.locator('[data-lit="close"]').first().click();
  const count=await page.evaluate(()=>bookAudioReview.played.length);
  await page.waitForTimeout(1000);
  assert.equal(await page.evaluate(()=>bookAudioReview.played.length),count);
 }
 fs.writeFileSync('artifacts/audio-repair-20261118/book-runtime.json',JSON.stringify({rows,cancelledSequenceStops:true},null,2));
 console.log('Both composed books played three local sentences in order; closing cancelled the sequence.');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
