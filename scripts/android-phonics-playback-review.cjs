/* Connect only to the separately installed com.zeka.woph.dev WebView. */
const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:9225');
 try{
 const page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://appassets.androidplatform.net'));
 assert.ok(page,'Local preview WebView required');
 await page.goto('https://appassets.androidplatform.net/?screen=home&lang=en');
 await page.waitForFunction(()=>window.WophDiscovery&&window.WophSyllablePlayer);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.evaluate(()=>{
  window.phoneAudioReview={events:[],media:[],nativeEvents:[]};
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   if(!this.__phoneAudioTracked){
    this.__phoneAudioTracked=true;phoneAudioReview.media.push(this);
    for(const event of ['playing','ended','error'])this.addEventListener(event,()=>{
     if(this.src.endsWith('.mp3'))phoneAudioReview.events.push({event,source:this.src,duration:this.duration,error:this.error?.code||null});
    });
   }
   return play.call(this);
  };
  const native=window.wophNativeAudioEvent;
  window.wophNativeAudioEvent=(id,status)=>{phoneAudioReview.nativeEvents.push({id,status});native(id,status)};
 });
 const idle=()=>page.waitForFunction(()=>phoneAudioReview.media.every(a=>a.id==='woph-bgm'||a.paused||a.ended||!a.src.endsWith('.mp3')),{},{timeout:20000});
 const rows=[];
 for(const [language,word]of [['en','hello'],['en','puppy'],['id','buku'],['id','ikan'],['id','topi']]){
  await page.evaluate(({language,word})=>WophSyllablePlayer.open({language,previewWord:word,profileId:'audio-review'}),{language,word});
  await idle();
  const count=await page.locator('[data-syl-part]').count();
  for(let i=0;i<count;i++){
   await page.locator(`[data-syl-part="${i}"]`).click();
   await page.waitForFunction(i=>document.querySelector(`[data-syl-part="${i}"]`)?.classList.contains('heard'),i,{timeout:15000});
  }
  await idle();
  assert.equal(await page.locator('[data-syl="practice"]').isDisabled(),false);
  assert.equal(await page.locator('#woph-bgm').evaluate(a=>a.paused),true);
  await page.screenshot({path:`artifacts/audio-repair-20261118/android-${language}-${word}.png`});
  rows.push({kind:'syllables',language,word,parts:count});
  await page.locator('[data-syl="close"]').click();
 }
 for(const [language,word]of [['en','cat'],['id','buku']]){
  await page.evaluate(({language,word})=>{
   WophLiteracyCore.planCourse=course=>({...course,rounds:course.rounds.filter(r=>r.word===word)});
   WophLiteracyPlayer.open('blending',{language,profileId:'audio-review'});
  },{language,word});
  await idle();
  const count=await page.locator('[data-lit-blend]').count();
  for(let i=0;i<count;i++){
   await page.locator(`[data-lit-blend="${i}"]`).click();
   await page.waitForFunction(i=>document.querySelector(`[data-lit-blend="${i}"]`)?.classList.contains('done'),i,{timeout:15000});
  }
  await idle();
  assert.equal(await page.locator('[data-lit-choice]').count(),3);
  rows.push({kind:'blending',language,word,sounds:count});
  await page.locator('[data-lit="close"]').first().click();
 }
 const state=await page.evaluate(()=>({events:phoneAudioReview.events,nativeEvents:phoneAudioReview.nativeEvents,remainingSpeech:phoneAudioReview.media.filter(a=>a.id!=='woph-bgm'&&!a.paused&&!a.ended&&a.src.endsWith('.mp3')).length}));
 assert.deepEqual(errors,[]);
 assert.equal(state.events.filter(e=>e.event==='error').length,0);
 assert.equal(state.nativeEvents.length,0,'Selected material should use local recordings');
 assert.equal(state.remainingSpeech,0);
 const report={scope:'Physical Android preview, normal playback speed; browser playing/ended events do not certify pronunciation quality',rows,...state,pageErrors:errors};
 fs.writeFileSync('artifacts/audio-repair-20261118/android-runtime.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({activities:rows.length,playing:state.events.filter(e=>e.event==='playing').length,ended:state.events.filter(e=>e.event==='ended').length,nativeFallbackEvents:state.nativeEvents.length,errors}));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
