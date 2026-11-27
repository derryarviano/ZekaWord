/* Real MP3 decoding and lesson transitions; no microphone or family data. */
const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const output='artifacts/audio-repair-20261118';
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  window.reviewPlayback=[];
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){this.playbackRate=4;if(this.src.includes('/narrator/'))reviewPlayback.push(this.src);return play.call(this)};
  window.AndroidWoph={stopAudio(){},speak(){},speakWithId(text,lang,id){setTimeout(()=>window.wophNativeAudioEvent?.(id,'done'),1)}};
 });
 await page.goto('http://127.0.0.1:4173/?screen=home&lang=en');
 await page.waitForFunction(()=>window.WophLiteracyPlayer&&window.WophSyllablePlayer);
 const open=async(lang,word)=>{
  await page.evaluate(({lang,word})=>{
   WophLiteracyCore.planCourse=course=>({...course,rounds:course.rounds.filter(r=>r.word===word)});
   WophLiteracyPlayer.open('blending',{language:lang,profileId:'audio-review'});
  },{lang,word});
 };
 const close=()=>page.locator('[data-lit="close"]').first().click();
 const rows=[];
 for(const lang of ['en','id']){
  const words=await page.evaluate(lang=>WophLiteracyContent.makeCourse('blending',lang).rounds.map(r=>r.word),lang);
  for(const word of words){
   await open(lang,word);
   const count=await page.locator('[data-lit-blend]').count();
   for(let i=0;i<count;i++){
    const button=page.locator(`[data-lit-blend="${i}"]`);
    if(i+1<count)assert.equal(await page.locator(`[data-lit-blend="${i+1}"]`).isDisabled(),true);
    await button.click();
    await page.waitForFunction(i=>document.querySelector(`[data-lit-blend="${i}"]`)?.classList.contains('done'),i);
   }
   assert.equal(await page.locator('[data-lit-choice]').count(),3);
   rows.push({lang,word,sounds:count});
   if(word===words.at(-1))await page.screenshot({path:`${output}/blending-${lang}.png`});
   await close();
  }
 }
 // A fast drag across neighbours must keep all sounds, rather than interrupting
 // the first sound or silently losing the later letters.
 await open('en','cat');
 const boxes=[];
 for(let i=0;i<3;i++)boxes.push(await page.locator(`[data-lit-blend="${i}"]`).boundingBox());
 await page.mouse.move(boxes[0].x+boxes[0].width/2,boxes[0].y+boxes[0].height/2);
 await page.mouse.down();
 for(const box of boxes.slice(1))await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await page.mouse.up();
 await page.waitForFunction(()=>document.querySelectorAll('[data-lit-choice]').length===3);
 await close();
 // A missing MP3 cannot advance the learning state; retry must remain possible.
 await page.route('**/narrator/learn-*.mp3',route=>route.abort());
 await open('en','cat');
 await page.locator('[data-lit-blend="0"]').click();
 await page.waitForFunction(()=>document.querySelector('.lit-status')?.textContent.includes('try its sound again'));
 assert.equal(await page.locator('[data-lit-blend="0"]').getAttribute('aria-busy'),null);
 assert.equal(await page.locator('[data-lit-blend="1"]').isDisabled(),true);
 await page.unroute('**/narrator/learn-*.mp3');
 await page.locator('[data-lit-blend="0"]').click();
 await page.waitForFunction(()=>document.querySelector('[data-lit-blend="0"]').classList.contains('done'));
 await close();
 // Pausing/closing during audio invalidates its completion callback.
 await open('id','buku');
 await page.evaluate(()=>{document.querySelector('[data-lit-blend="0"]').click();document.dispatchEvent(new Event('woph:pause-learning'))});
 await page.waitForTimeout(400);
 assert.equal(await page.locator('[data-lit-blend="0"]').getAttribute('aria-busy'),null);
 assert.equal(await page.locator('[data-lit-blend="1"]').isDisabled(),true);
 await page.locator('[data-lit-blend="0"]').click();
 await close();
 await page.waitForTimeout(300);
 assert.equal(await page.locator('#woph-literacy-player').count(),0);
 assert.deepEqual(errors,[]);
 const report={rows,sounds:rows.reduce((sum,r)=>sum+r.sounds,0),continuousDrag:true,failedClipRecovery:true,pauseCancellation:true,closeCancellation:true,pageErrors:errors,scope:'Browser MP3 decoding and transitions; not human listening'};
 fs.writeFileSync(`${output}/phonics-runtime.json`,JSON.stringify(report,null,2));
 console.log(JSON.stringify({words:rows.length,sounds:report.sounds,recovery:true,pause:true,errors}));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
