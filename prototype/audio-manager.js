/* Home music only. Lesson speech has an independent audio path. */
(function(root){
 const clamp=v=>Math.max(0,Math.min(1,Number.isFinite(Number(v))?Number(v):.4));
 const selectVoice=(voices,code)=>{const locale=code==='id'?'id-id':'en-us',match=voices.filter(v=>v.lang?.toLowerCase().split(/[-_]/)[0]===code);return match.find(v=>v.lang?.toLowerCase().replace('_','-')===locale&&v.localService)||match.find(v=>v.lang?.toLowerCase().replace('_','-')===locale)||match.find(v=>v.localService&&v.default)||match.find(v=>v.localService)||match.find(v=>v.default)||match[0]};
 // Wait for local clip indexes; cancelling invalidates queued speech.
 function createDispatcher(ready,record,device,stop){let serial=0;return {speak(u){const ticket=++serial;Promise.resolve(ready).catch(()=>{}).then(()=>{if(ticket!==serial)return;try{if(!record(u))device(u)}catch{u.onerror?.({error:'unavailable'})}})},cancel(){serial++;stop()}}}
 const allowed=s=>s.enabled&&s.level>0&&s.unlocked&&s.home&&!s.blocked&&s.visible;
 if(typeof module!=='undefined'&&module.exports)module.exports={clamp,allowed,selectVoice,createDispatcher};
 if(typeof document==='undefined')return;
 // Android WebView may not expose browser speech synthesis. Supply the minimal
 // utterance interface while routing playback to Android's on-device TTS.
 if(root.AndroidWoph?.speak){
  if(!root.SpeechSynthesisUtterance)root.SpeechSynthesisUtterance=function(text){this.text=text;this.lang='en-US'};
  if(!('speechSynthesis' in root))root.speechSynthesis={cancel(){},getVoices(){return []}};
 }
 const narrationBase=new URL('assets/audio/narrator/',document.currentScript.src).href;
 let clips={},guideClips={},expandedClips={},pilotClips={},spoken=null,clipTicket=0;const pilotKey='woph-piper-preview-v1';let pilotEnabled=false;try{pilotEnabled=localStorage.getItem(pilotKey)==='1'}catch{}
 const indexesReady=Promise.race([Promise.all([fetch(narrationBase+'expanded-manifest.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).then(value=>{if(value&&typeof value==='object')expandedClips=value}).catch(()=>{}),fetch(narrationBase+'manifest.json').then(r=>r.ok?r.json():{}).then(value=>{if(value&&typeof value==='object')clips=value}).catch(()=>{}),fetch(narrationBase+'piper-preview-manifest.json').then(r=>r.ok?r.json():{}).then(value=>{if(value&&typeof value==='object')pilotClips=value}).catch(()=>{}),fetch(narrationBase+'guide-manifest.json').then(r=>r.ok?r.json():{}).then(value=>{if(value&&typeof value==='object')guideClips=value}).catch(()=>{})]),new Promise(resolve=>setTimeout(resolve,1500))]);
 let nativeUtterance=null,nativeSerial=0;
 root.wophNativeAudioEvent=(id,status)=>{if(!nativeUtterance||nativeUtterance.id!==id)return;const u=nativeUtterance.utterance;if(status==='start')u.onstart?.();else{nativeUtterance=null;if(status==='error')u.onerror?.({error:'unavailable'});else if(status==='done')u.onend?.()}};
 root.wophNativeAudioError=()=>{if(nativeUtterance)root.wophNativeAudioEvent(nativeUtterance.id,'error')};
 function stopNarration(){clipTicket++;nativeUtterance=null;root.AndroidWoph?.stopAudio();if(spoken){spoken.pause();spoken.src='';spoken=null}root.speechSynthesis?.cancel()}
 function recorded(u){const language=u.lang?.toLowerCase().startsWith('id')?'id':'en',text=u.text.trim(),key=language+'|'+text,wholeWord=/^[a-z]+[.,!?]?$/i.test(text)?language+'|'+text.replace(/[.,!?]$/,'').toLowerCase():null,file=expandedClips[key]||(wholeWord?expandedClips[wholeWord]:null)||guideClips[key]||clips[key]||(pilotEnabled?(pilotClips[key]||(wholeWord?pilotClips[wholeWord]:null)):null);if(!file||!/^[-a-z0-9]+\.mp3$/.test(file))return false;
  stopNarration();const ticket=clipTicket;let fellBack=false;const fallback=()=>{if(ticket!==clipTicket||fellBack)return;fellBack=true;spoken?.pause();speakDevice(u)};spoken=new Audio(narrationBase+file);spoken.onended=()=>{if(ticket===clipTicket&&!fellBack)u.onend?.()};spoken.onerror=fallback;spoken.play().then(()=>{if(ticket===clipTicket&&!fellBack)u.onstart?.()}).catch(error=>{if(error?.name==='NotAllowedError'){if(ticket===clipTicket)u.onerror?.({error:'not-allowed'})}else fallback()});return true;
 }
 function speakDevice(u){if(root.AndroidWoph?.speak){const id='woph-'+(++nativeSerial),language=u.lang?.toLowerCase().startsWith('id')?'id':'en';nativeUtterance={id,utterance:u};if(root.AndroidWoph.speakWithId)root.AndroidWoph.speakWithId(u.text,language,id);else{root.AndroidWoph.speak(u.text,language);u.onstart?.()}}else if(root.speechSynthesis?.speak)root.speechSynthesis.speak(u);else u.onerror?.({error:'unavailable'})}
 // Prefer an installed voice in the requested language. If none is available,
 // the device decides whether it can speak the requested language.
 const dispatcher=createDispatcher(indexesReady,recorded,speakDevice,stopNarration);
 root.WophNarrator={cancel:dispatcher.cancel,recorded,speak:dispatcher.speak,prepare(utterance,language){
  const code=language==='id'?'id':'en',voices=root.speechSynthesis?.getVoices?.()||[];
  const preferred=selectVoice(voices,code);
  if(preferred)utterance.voice=preferred;
  // Wopi's provisional device voice: a small lift, never a squeaky speed effect.
  utterance.lang=language==='id'?'id-ID':'en-US';utterance.rate=.85;utterance.pitch=1.06;
  return utterance;
 }};
 function piperMarkup(en){return `<section class="piper-preview-panel" data-ui-lang="${en?'en':'id'}"><h3>${en?'Local preview voices':'Suara lokal preview'}</h3><p>${en?'English and Indonesian learning recordings play locally. These are preview voices; final character narration still needs review.':'Rekaman belajar Inggris dan Indonesia diputar secara lokal. Ini suara preview; narator karakter akhir masih perlu ditinjau.'}</p><button type="button" data-piper="sample-en">${en?'Hear English':'Dengarkan Inggris'}</button><button type="button" data-piper="sample-id">${en?'Hear Indonesian':'Dengarkan Indonesia'}</button><p class="piper-status" role="status"></p></section>`}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-piper]');if(!b)return;e.stopImmediatePropagation();const panel=b.closest('.piper-preview-panel'),note=panel?.querySelector('.piper-status'),en=panel?.dataset.uiLang!=='id',say=(a,z)=>en?a:z;if(b.dataset.piper.startsWith('sample')){const sampleLanguage=b.dataset.piper==='sample-id'?'id':'en',file=expandedClips[sampleLanguage+'|'+(sampleLanguage==='id'?'halo':'hello')];if(!file){if(note)note.textContent=say('The sample is not available yet.','Contoh suara belum tersedia.');return}dispatcher.cancel();const ticket=clipTicket;spoken=new Audio(narrationBase+file);spoken.onerror=()=>{if(ticket===clipTicket&&note)note.textContent=say('Could not play the sample.','Contoh suara belum dapat diputar.')};spoken.play().then(()=>{if(ticket===clipTicket&&note)note.textContent=sampleLanguage==='id'?say('Playing the Indonesian sample.','Memutar contoh suara Indonesia.'):say('Playing the English sample.','Memutar contoh suara Inggris.')}).catch(()=>{if(ticket===clipTicket&&note)note.textContent=say('Could not play the sample.','Contoh suara belum dapat diputar.')});return}if(!Object.keys(pilotClips).length){if(note)note.textContent=say('Trial clips are unavailable.','Rekaman percobaan belum tersedia.');return}const next=!pilotEnabled;try{localStorage.setItem(pilotKey,next?'1':'0');pilotEnabled=next;b.setAttribute('aria-pressed',String(next));b.textContent=next?say('Trial voice on','Suara percobaan aktif'):say('Use trial English voice','Gunakan suara Inggris percobaan');if(note)note.textContent=next?say('Selected English words now use the trial voice.','Sebagian kata Inggris kini memakai suara percobaan.'):say('The device voice will be used.','Suara perangkat akan digunakan.')}catch{if(note)note.textContent=say('Could not save the setting.','Pengaturan belum dapat disimpan.')}} ,true);
 const base=new URL('assets/',document.currentScript.src).href,key='woph-music-v1';
 let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const state={enabled:saved.enabled!==false,level:clamp(saved.level??.4),unlocked:false,home:false,blocked:true,visible:!document.hidden};
 const audio=document.createElement('audio');audio.id='woph-bgm';audio.loop=true;audio.preload='none';audio.setAttribute('aria-hidden','true');document.body.append(audio);
 let homeMusicTrack='woph-home-bgm-v2.mp3';
 let pending=false,generation=0,failed=false;
 const t=(en,id)=>root.WophDiscovery?.language==='id'?id:en;
 function save(){try{localStorage.setItem(key,JSON.stringify({enabled:state.enabled,level:state.level}))}catch{}}
 function status(){const note=document.getElementById('music-status');if(note)note.textContent=failed?t('Music could not start. Tap Resume music to try again.','Musik belum bisa dimulai. Ketuk Putar musik untuk mencoba lagi.'):!state.enabled||!state.level?t('Music is off. Learning voices remain on.','Musik mati. Suara belajar tetap aktif.'):t('Music plays on Home and pauses during activities.','Musik diputar di beranda dan dijeda selama aktivitas.');document.querySelectorAll('[data-music="open"]').forEach(b=>b.setAttribute('aria-label',t('Background music settings','Pengaturan musik latar')))}
 function sync(){
  state.home=!!document.querySelector('.everyday-home');
  state.blocked=!!document.querySelector('dialog[open]:not(#woph-music-settings)')||!!document.querySelector('.woph-welcome');state.visible=!document.hidden;
  audio.volume=state.level*.3;
  if(!allowed(state)){generation++;audio.pause();status();return}
  if(!audio.getAttribute('src'))audio.src=base+'audio/'+homeMusicTrack;
  if(audio.paused&&!pending){const ticket=generation;pending=true;audio.play().then(()=>{failed=false;if(ticket!==generation||!allowed(state))audio.pause()}).catch(e=>{if(e.name!=='AbortError')failed=true}).finally(()=>{pending=false;status();if(ticket!==generation&&allowed(state))sync()})}status();
 }
 let beatContext=null,beatIndex=0;const beatPool=Array.from({length:4},()=>{const a=new Audio(new URL('assets/audio/sfx/drum-dung-v1.mp3',document.currentScript.src).href);a.preload='auto';a.volume=.8;a.hidden=true;a.dataset.wophSfx='drum';document.body.append(a);return a});
 async function beatFallback(){try{const Type=root.AudioContext||root.webkitAudioContext;if(!Type)return;beatContext ||= new Type();if(beatContext.state==='suspended')await beatContext.resume();const now=beatContext.currentTime,osc=beatContext.createOscillator(),gain=beatContext.createGain();osc.type='sine';osc.frequency.setValueAtTime(185,now);osc.frequency.exponentialRampToValueAtTime(90,now+.16);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.25,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+.3);osc.connect(gain);gain.connect(beatContext.destination);osc.start(now);osc.stop(now+.32)}catch{}}
 function playBeat(){try{const sample=beatPool[beatIndex++%beatPool.length];sample.currentTime=0;return sample.play().then(()=>true).catch(()=>beatFallback())}catch{return beatFallback()}}
 function pauseForQuestion(){state.blocked=true;generation++;audio.pause()}
 function open(){let d=document.getElementById('woph-music-settings');if(!d){d=document.createElement('dialog');d.id='woph-music-settings';d.className='music-panel';document.body.append(d)}
  d.innerHTML=`<form method="dialog"><button class="music-close" aria-label="${t('Close','Tutup')}">${root.WophVisuals.image('close')}</button></form><img class="music-art" src="${base}ui-3d/music-v2.webp" alt=""><h1>${t('A little music','Musik kecil kita')}</h1><p>${t('Soft music for little discoveries.','Musik lembut untuk penemuan kecil.')}</p><label for="music-volume">${t('Music volume','Volume musik')} <output id="music-level">${Math.round(state.level*100)}%</output></label><input id="music-volume" type="range" min="0" max="100" step="5" value="${Math.round(state.level*100)}"><button class="music-toggle" data-music="toggle">${t(state.enabled?'Turn music off':'Resume music',state.enabled?'Matikan musik':'Putar musik')}</button><p id="music-status" role="status"></p>`;d.showModal();status();
 }
 document.addEventListener('pointerdown',e=>{if(e.isTrusted){state.unlocked=true;sync()}},true);
 document.addEventListener('keydown',e=>{if(e.isTrusted){state.unlocked=true;sync()}},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-music]');if(!b)return;e.stopImmediatePropagation();if(b.dataset.music==='open')open();else{state.enabled=!state.enabled;if(state.enabled&&!state.level)state.level=.4;save();b.textContent=t(state.enabled?'Turn music off':'Resume music',state.enabled?'Matikan musik':'Putar musik');const range=document.getElementById('music-volume');if(range)range.value=state.level*100;document.getElementById('music-level').textContent=Math.round(state.level*100)+'%';sync()}},true);
 document.addEventListener('input',e=>{if(e.target.id!=='music-volume')return;state.level=clamp(e.target.value/100);state.enabled=state.level>0;save();document.getElementById('music-level').textContent=Math.round(state.level*100)+'%';document.querySelector('[data-music="toggle"]').textContent=t(state.enabled?'Turn music off':'Resume music',state.enabled?'Matikan musik':'Putar musik');sync()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)dispatcher.cancel();sync()});root.addEventListener('pagehide',()=>{dispatcher.cancel();pauseForQuestion()});root.addEventListener('pageshow',sync);
 document.addEventListener('close',event=>{if(event.target.matches?.('.discovery-dialog'))dispatcher.cancel()},true);
 document.addEventListener('close',sync,true);
 new MutationObserver(records=>{if(records.every(r=>r.target.closest?.('#woph-music-settings')||r.target.id==='music-status'))return;sync()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 audio.addEventListener('error',()=>{failed=true;status()});
 root.WophAudio={pauseForQuestion,sync,piperMarkup,playBeat,setHomeMusicTrack(track){if(track==='woph-home-bgm-v2.mp3'&&track!==homeMusicTrack){homeMusicTrack=track;audio.removeAttribute('src');audio.load();sync()}},getState:()=>({...state,playing:!audio.paused,failed,piperEnabled:pilotEnabled,piperReady:Object.keys(pilotClips).length>0})};sync();
})(typeof window!=='undefined'?window:globalThis);
