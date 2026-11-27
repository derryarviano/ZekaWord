const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const pageErrors=[],httpErrors=[];
 p.on('pageerror',e=>pageErrors.push(e.message));
 p.on('response',r=>{if(r.status()>=400&&r.url().includes('/audio/'))httpErrors.push({url:r.url(),status:r.status()})});
 await p.addInitScript(()=>{
  window.audioAudit={recorded:[],fallback:[],failures:[]};
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   this.playbackRate=8;
   if(this.src)window.audioAudit.recorded.push(this.src);
   const result=play.call(this);
   result.catch(error=>{if(!['AbortError','NotAllowedError'].includes(error.name))window.audioAudit.failures.push({source:this.src,error:error.name})});
   return result;
  };
  window.AndroidWoph={stopAudio(){},stopListening(){},speak(){},
   speakWithId(text,language,id){
    window.audioAudit.fallback.push({text,language});
    setTimeout(()=>{window.wophNativeAudioEvent?.(id,'start');window.wophNativeAudioEvent?.(id,'done')},10);
   }
  };
 });
 await p.goto('http://127.0.0.1:4173/?screen=home&lang=en');
 await p.mouse.click(180,220);await p.waitForTimeout(250);
 const rows=[];
 const engines=await p.evaluate(()=>WophDiscovery.games().map(g=>g.id));
 for(const language of ['en','id']){
  await p.evaluate(language=>WophDiscovery.language=language,language);
  for(const engine of engines){
   await p.evaluate(()=>{audioAudit.recorded=[];audioAudit.fallback=[];audioAudit.failures=[]});
   await p.evaluate(id=>WophDiscovery.play(id),engine);
   await p.waitForTimeout(900);
   const automatic=await p.evaluate(()=>({...audioAudit,bgmPaused:document.querySelector('#woph-bgm').paused}));
   const replay=p.locator('dialog[open] header button').filter({has:p.locator('.woph-ui-glyph[src*="sound"]')});
   if(await replay.count())await replay.first().click();
   await p.waitForTimeout(350);
   const after=await p.evaluate(()=>({...audioAudit,bgmPaused:document.querySelector('#woph-bgm').paused}));
   rows.push({language,engine,automatic,afterReplay:after});
   assert.equal(after.bgmPaused,true,engine);
   await p.evaluate(()=>{const d=document.querySelector('dialog[open]');d?.dispatchEvent(new Event('cancel',{cancelable:true}));if(d?.open)d.close()});
  }
 }
 await p.waitForTimeout(300);
 const bgm=await p.locator('#woph-bgm').evaluate(a=>({paused:a.paused,loop:a.loop,volume:a.volume,duration:a.duration,src:a.currentSrc}));
 assert.equal(bgm.paused,false);assert.equal(bgm.loop,true);
 await p.locator('#woph-bgm').evaluate(a=>a.currentTime=a.duration-.1);
 await p.waitForTimeout(400);
 const loopTime=await p.locator('#woph-bgm').evaluate(a=>a.currentTime);
 assert(loopTime<10);
 const failures=rows.filter(r=>r.afterReplay.failures.length);
 const fallbacks=rows.filter(r=>r.afterReplay.fallback.length);
 const report={scope:'Initial and replay paths in 22 engines per language, accelerated playback with simulated native TTS callbacks. Not a listening review or physical Android test.',rows,bgm,loopTime,failures,httpErrors,pageErrors};
 fs.writeFileSync('artifacts/audio-repair-20261118/engine-runtime.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({tested:rows.length,failures:failures.length,httpErrors,pageErrors,bgm,loopBoundaryPassed:loopTime<10,deviceFallbacks:fallbacks.map(r=>({language:r.language,engine:r.engine,texts:r.afterReplay.fallback.map(x=>x.text)}))},null,2));
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
