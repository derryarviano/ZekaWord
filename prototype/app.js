const app=document.querySelector('#app'),modal=document.querySelector('#parent-dialog');

const SCREENS=['landing','home','letters','phonics','match','reward'];

const params=new URLSearchParams(location.search);

let stored={};try{stored=JSON.parse(localStorage.getItem('woph-five-screens'))||{}}catch{}

const previewOnly=params.get('preview')==='1';let previewReady=false;try{previewReady=localStorage.getItem('woph-preview-ready')==='1'}catch{}

const state={screen:SCREENS.includes(params.get('screen'))?params.get('screen'):(previewOnly&&previewReady?'home':'landing'),letter:null,lang:['id','en'].includes(params.get('lang'))?params.get('lang'):(stored.lang==='id'?'id':'en'),matched:false,heard:false,feedback:'',speaking:false};

if(state.screen==='phonics'||state.screen==='match'||state.screen==='reward')state.letter=params.get('letter')==='m'?'m':'a';

const DATA={id:{a:{word:'apel',picture:'apple',distractor:'fish',distractorLabel:'ikan'},m:{word:'mata',picture:'eyes',distractor:'apple',distractorLabel:'apel'}},en:{a:{word:'apple',picture:'apple',distractor:'fish',distractorLabel:'fish'},m:{word:'moon',picture:'moon',distractor:'apple',distractorLabel:'apple'}}};

const item=()=>DATA[state.lang][state.letter||'a'];

const en=()=>state.lang==='en';

const ph=name=>`<span class="ph" aria-hidden="true">${PHOSPHOR[name]}</span>`;

const brand=()=>`<button class="brand pressable" data-action="home" aria-label="Beranda WOPH"><img src="assets/woph-logotype.svg?v=approved-contours-2" alt="WOPH by zeka"></button>`;

function header(){return `<header class="app-header">${brand()}<button class="icon-button pressable" data-action="parents" aria-label="Area orang tua terkunci">${ph('lock-key')}</button></header>`}

function stageHeader(step){return `<header class="stage-header"><button class="icon-button pressable" data-action="back" aria-label="Kembali">${ph('arrow-left')}</button><div class="step-progress" role="progressbar" aria-label="Langkah belajar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${step}">${[1,2,3].map(n=>`<span class="${n<=step?'done':''}"></span>`).join('')}</div></header>`}

function primary(action,text,disabled=false){return `<button class="primary pressable" data-action="${action}" ${disabled?'disabled':''}>${text}${ph(({home:'house','to-phonics':'speaker-high','to-match':'hand-tap'})[action]||'arrow-right')}</button>`}

function footer(action,text,disabled=false,note=''){return `<footer class="footer">${primary(action,text,disabled)}${note?`<p class="button-hint">${note}</p>`:''}</footer>`}

function previewPreferences(){let preferences={};for(const [storage,key]of [['sessionStorage','woph-welcome'],['localStorage','woph-preview-profile']])try{const value=JSON.parse(window[storage].getItem(key)||'{}');if(value&&typeof value==='object'&&!Array.isArray(value))Object.assign(preferences,value)}catch{}return preferences}

function home(){const preferences=previewPreferences(),profile=WophPreviewFamily?.current();return WophDiscovery.home({language:state.lang,profileId:profile?.id||'local-preview',name:profile?(profile.nickname||(en()?'Little explorer':'Teman kecil')):(preferences.nickname||(en()?'Little explorer':'Teman kecil'))})}

function letters(){return `<div class="screen screen-enter">${stageHeader(0)}<main class="content"><h1 class="page-title">Pilih hurufmu</h1><p class="page-subtitle">Ketuk satu, yuk.</p><div class="letter-grid" role="group" aria-label="Pilihan huruf">${['a','m'].map(l=>`<button class="letter-card pressable ${state.letter===l?'selected':''}" data-letter="${l}" aria-label="Huruf ${l}" aria-pressed="${state.letter===l}"><span class="learning-letter">${l}</span>${state.letter===l?`<span class="selected-check">${ph('check')}</span>`:''}</button>`).join('')}</div><div class="coach">${wopi()}<p role="status">${state.letter?`Kamu pilih ${state.letter}.<br>Ayo dengarkan!`:'Wopi temani,<br>pelan-pelan saja.'}</p></div></main>${footer('to-phonics','Dengarkan',!state.letter)}</div>`}

function phonics(){const d=item();return `<div class="screen screen-enter">${stageHeader(1)}<main class="content"><h1 class="page-title">Dengar dan ucapkan</h1><div class="phonics-stage"><span class="learning-letter" aria-label="Huruf ${state.letter}">${state.letter}</span><button class="sound-button pressable" data-action="sound" aria-label="Dengarkan kata ${d.word}">${ph('speaker-high')}</button></div><button class="word-example pressable" data-action="sound" aria-label="Dengarkan ${d.word}">${illustration(d.picture)}<span class="word"><span class="initial">${d.word[0]}</span>${d.word.slice(1)}</span></button><p class="sound-status" role="status">${state.feedback||'Ketuk suara atau gambarnya.'}</p></main>${footer('to-match','Ayo cocokkan',false)}</div>`}

function choice(kind,label,isAnswer){return `<button class="picture-card pressable" data-answer="${isAnswer}" aria-label="Gambar ${label}" ${state.matched?'disabled':''}>${illustration(kind)}${state.matched&&isAnswer?`<span class="selected-check">${ph('check')}</span>`:''}</button>`}

function match(){const d=item();return `<div class="screen screen-enter">${stageHeader(2)}<main class="content"><h1 class="page-title">Mana gambarnya?</h1><div class="word-prompt"><span class="word">${d.word}</span><button class="icon-button pressable" data-action="sound" aria-label="Dengarkan kata ${d.word}">${ph('speaker-high')}</button></div><div class="picture-choices" aria-label="Pilihan gambar">${choice(d.distractor,d.distractorLabel,false)}${choice(d.picture,d.word,true)}</div><div class="feedback">${wopi()}<p role="status" class="${state.matched?'success':''}">${state.feedback||'Dengarkan, lalu ketuk gambarnya.'}</p></div></main>${footer('to-reward','Lanjut',!state.matched)}</div>`}

function reward(){return `<div class="screen screen-enter">${header()}<main class="content reward-content"><div class="reward-medal celebrate-once" aria-label="Satu bintang untuk usahamu">${ph('star')}</div><h1 class="page-title">Hebat,<br>sudah mencoba!</h1><p class="page-subtitle">Satu bintang untuk usahamu.</p>${wopi('wopi-reward')}</main>${footer('home','Selesai')}</div>`}

function render(){if(state.screen==='landing'){WophWelcome.mount(app,{previewOnly,onComplete:preferences=>location.assign('http://127.0.0.1:4180/?auth='+preferences.authMode+'#welcome='+encodeURIComponent(JSON.stringify(preferences))),onContinueWithoutAccount:preferences=>{state.lang=preferences.language;try{localStorage.setItem('woph-preview-profile',JSON.stringify({nickname:preferences.nickname||''}));localStorage.setItem('woph-five-screens',JSON.stringify({lang:state.lang}));if(previewOnly)localStorage.setItem('woph-preview-ready','1')}catch{}go('home')},onSignIn:()=>location.assign('http://127.0.0.1:4180/?auth=login')});return}app.onclick=null;app.innerHTML=({home,letters,phonics,match,reward})[state.screen]();document.documentElement.lang=state.lang;if(state.screen==='match'&&state.matched)document.querySelector('[data-answer="true"]').classList.add('correct')}

function stopSound(){if(window.WophNarrator)window.WophNarrator.cancel();else if('speechSynthesis'in window)speechSynthesis.cancel();state.speaking=false}

function go(screen){stopSound();state.screen=screen;state.feedback='';render();window.scrollTo(0,0);document.querySelector('h1')?.setAttribute('tabindex','-1')}

function sayWord(){

 if(!('speechSynthesis'in window)){state.feedback='Suara belum tersedia. Orang tua bisa membacakan.';render();return}

 stopSound();state.heard=true;state.speaking=true;

 const u=new SpeechSynthesisUtterance(item().word);u.lang=en()?'en-US':'id-ID';u.rate=.75;

 const el=document.querySelector('.sound-status');if(el)el.textContent='Dengarkan, lalu coba ucapkan.';

 const button=document.querySelector('.sound-button');button?.classList.add('feedback-pulse');

 u.onend=u.onerror=()=>{state.speaking=false;button?.classList.remove('feedback-pulse')};speechSynthesis.speak(u);

}

function respond(button){if(state.matched)return;document.querySelectorAll('.retry').forEach(e=>e.classList.remove('retry'));

 if(button.dataset.answer==='true'){state.matched=true;state.feedback='Ketemu! Itu '+item().word+'.';button.classList.add('correct','feedback-pulse');button.insertAdjacentHTML('beforeend',`<span class="selected-check">${ph('check')}</span>`);document.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);document.querySelector('[data-action="to-reward"]').disabled=false;

 }else{state.feedback='Coba yang satunya, ya.';button.classList.add('retry')}

 const feedback=document.querySelector('.feedback p');feedback.textContent=state.feedback;feedback.classList.toggle('success',state.matched);

}

let holdTimeout=null,holdFrame=null,holdStart=0;

function clearHold(){clearTimeout(holdTimeout);cancelAnimationFrame(holdFrame);holdTimeout=null;document.querySelector('.hold-button')?.style.setProperty('--hold',0)}

function closeModal(){clearHold();stopSound();modal.close()}

function parents(){stopSound();WophFamilyLock.openGate(modal,()=>parentSettings(),false,en());}

function parentSettings(){clearHold();const family=WophPreviewFamily?.read(),active=WophPreviewFamily?.current();modal.innerHTML=`<div class="dialog-header"><h2 id="parent-title">${en()?'Parent notebook':'Catatan orang tua'}</h2><button class="icon-button pressable" data-action="close-modal" aria-label="${en()?'Close parent area':'Tutup area orang tua'}">${ph('x')}</button></div>${WophFamilyLock.settingsMarkup(en())}${WophAudio.piperMarkup(en())}<section class="family-profiles"><h3>${en()?'Child profiles on this device':'Profil anak di perangkat ini'}</h3><p>${en()?'Choose a child to see their own local play history. This preview has no online account.':'Pilih anak untuk melihat catatan bermainnya di perangkat ini. Preview ini belum memiliki akun online.'}</p><div class="language-options">${(family?.profiles||[]).map(p=>`<button type="button" class="language-choice ${p.id===family.active?'selected':''}" data-preview-profile="${WophDiscovery.esc(p.id)}" aria-pressed="${p.id===family.active}">${WophDiscovery.esc(p.nickname||(en()?'Little explorer':'Teman kecil'))}</button>`).join('')}</div><form id="preview-add-profile" class="parent-name-form"><label for="preview-add-nickname">${en()?'Add a child':'Tambah anak'}</label><input id="preview-add-nickname" name="nickname" maxlength="30" required autocomplete="off"><button class="primary" type="submit">${en()?'Add profile':'Tambah profil'}</button><p class="preview-profile-status" role="status"></p></form></section><form id="preview-name-form" class="parent-name-form"><label for="preview-nickname">${en()?'Name on Home':'Nama di beranda'}</label><input id="preview-nickname" name="nickname" maxlength="30" value="${WophDiscovery.esc(active?.nickname||'')}" autocomplete="off"><small>${en()?'Optional nickname, saved on this device.':'Nama panggilan opsional, disimpan di perangkat ini.'}</small><button class="primary" type="submit">${en()?'Save name':'Simpan nama'}</button><p id="preview-name-status" role="status"></p></form>${WophDiscovery.reportMarkup({profileId:active?.id||'local-preview',language:state.lang})}<h3>${en()?'Course language':'Bahasa materi'}</h3><div class="language-options">${[['en','English'],['id','Bahasa Indonesia']].map(([id,name])=>`<button class="language-choice pressable ${state.lang===id?'selected':''}" data-lang="${id}" aria-pressed="${state.lang===id}">${name}${state.lang===id?ph('check'):''}</button>`).join('')}</div><p class="legal-note">${en()?'Speech uses device voices or the optional English trial. Pronunciation assessment is not available in this preview.':'Ucapan memakai suara perangkat atau suara Inggris percobaan jika diaktifkan. Penilaian pengucapan belum tersedia pada pratinjau ini.'}</p>`}

modal.addEventListener('cancel',clearHold);

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;

 if(b.dataset.previewProfile){try{WophPreviewFamily.choose(b.dataset.previewProfile);render();parentSettings()}catch{}return}

 if(b.dataset.letter){state.letter=b.dataset.letter;render();return}

 if(b.dataset.answer!==undefined){respond(b);return}

 if(b.dataset.lang){state.lang=b.dataset.lang;const languageUrl=new URL(location.href);languageUrl.searchParams.set('lang',state.lang);history.replaceState(null,'',languageUrl);try{localStorage.setItem('woph-five-screens',JSON.stringify({lang:state.lang}))}catch{}state.letter=null;state.matched=false;go('home');parentSettings();return}

 switch(b.dataset.action){

 case'home':go('home');break;case'start':state.letter=null;state.matched=false;go('letters');break;

 case'back':go(({letters:'home',phonics:'letters',match:'phonics'})[state.screen]||'home');break;

 case'word-sound':state.letter=state.letter||'a';go('phonics');break;case'to-phonics':if(state.letter)go('phonics');break;case'sound':sayWord();break;

 case'to-match':state.matched=false;go('match');break;case'to-reward':if(state.matched)go('reward');break;

 case'parents':parents();break;case'close-modal':closeModal();break;

 }

});

// Test-only capture harness reads measurements through postMessage; no extra app UI.

function publishAudit(){if(parent===window)return;const screen=document.querySelector('.screen,.woph-welcome');if(!screen)return;parent.postMessage({type:'woph-audit',screen:state.screen,viewport:{width:innerWidth,height:innerHeight},content:{width:document.documentElement.scrollWidth,height:screen.scrollHeight,scrollHeight:document.documentElement.scrollHeight,clientWidth:document.documentElement.clientWidth},controls:[...document.querySelectorAll('button')].map(b=>({name:b.getAttribute('aria-label')||b.textContent.trim(),width:Math.round(b.getBoundingClientRect().width),height:Math.round(b.getBoundingClientRect().height)})),letters:[...document.querySelectorAll('.learning-letter')].map(e=>({text:e.textContent,size:getComputedStyle(e).fontSize,family:getComputedStyle(e).fontFamily})),fontsLoaded:document.fonts.check('34px Fredoka')&&(!document.querySelector('.word,.learning-letter')||document.fonts.check('96px Andika'))},location.origin)}

const auditObserver=new MutationObserver(()=>requestAnimationFrame(publishAudit));auditObserver.observe(app,{childList:true,subtree:true});document.fonts.ready.then(()=>requestAnimationFrame(publishAudit));

window.addEventListener('pagehide',stopSound);render();WophFamilyLock.start({isPlaying:()=>state.screen!=='landing',language:()=>state.lang,openSettings:()=>{if(!modal.open)modal.showModal();parentSettings()}});if(previewOnly)WophSplash.show();

if(['word-board','syllable-read','tracing','spelling','twins','uppercase','lowercase','shapes','speech','digits',...Object.keys(window.WophLiteracyContent?.objectives||{})].includes(params.get('activity')))WophDiscovery.play(params.get('activity'));

modal.addEventListener('submit',e=>{if(e.target.id==='preview-add-profile'){e.preventDefault();const name=new FormData(e.target).get('nickname');try{WophPreviewFamily.add(name);render();parentSettings()}catch(error){const note=e.target.querySelector('.preview-profile-status');if(note)note.textContent=error.message==='limit'?(en()?'Maximum three profiles.':'Maksimal tiga profil.'):(en()?'Could not save profile.':'Profil belum dapat disimpan.')}return}if(e.target.id!=='preview-name-form')return;e.preventDefault();const nickname=String(new FormData(e.target).get('nickname')||'').trim().slice(0,30);let saved=true;try{WophPreviewFamily.rename(nickname);if(WophPreviewFamily.current().id==='local-preview')localStorage.setItem('woph-preview-profile',JSON.stringify({nickname}))}catch{saved=false}if(saved){render();document.querySelector('#preview-name-status').textContent=en()?'Name saved.':'Nama tersimpan.'}else document.querySelector('#preview-name-status').textContent=en()?'Device storage is unavailable. The name was not saved.':'Penyimpanan perangkat belum tersedia. Nama belum tersimpan.'});

