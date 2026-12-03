const root=document.querySelector('#app'),dialog=document.querySelector('#dialog');

// New families see the app in their phone's language (main market: Indonesia).
function deviceLanguage(){const l=(navigator.languages?.[0]||navigator.language||'').toLowerCase();return /^(id|in|ms|jv|su)/.test(l)||!l?'id':'en'}
const state={me:null,content:null,version:null,profile:null,progress:null,screen:'auth',tab:'main',world:null,run:null,mission:null,runContent:null,onboard:{step:0,nickname:'',ageBand:'2-3',uiLanguage:deviceLanguage(),language:deviceLanguage(),startingPoint:'unknown'},authMode:'register',authStep:0,authEmail:'',sessionStarted:0,speech:'example',attempts:0,busy:false,preview:false};

let cleanup=()=>{},audio=null,toastTimer=null,idleTimer=null,breakTimer=null;

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const language=()=>state.profile?.settings.language||state.onboard.language;

const english=()=>language()==='en';

const t=(id,en)=>english()?en:id;

const ui=(id,en)=>(state.profile?.settings.uiLanguage||state.onboard.uiLanguage)==='en'?en:id;

const ph=n=>`<span class="ph" aria-hidden="true">${window.PHOSPHOR[n]||window.PHOSPHOR['star']}</span>`;

const char=(name='wopi',cls='')=>`<img class="character ${name} ${cls}" src="/assets/${name==='wopi'?'wopi-professor-v1.webp':'characters/'+name+'-animal-v1.webp'}" alt="${name[0].toUpperCase()+name.slice(1)}" draggable="false">`;

const cast=()=>`<div class="cast">${['wopi','bipi','mimo','lumi'].map(c=>char(c)).join('')}</div>`;

const art=id=>{const w=(state.runContent||state.content)?.words.find(w=>w.id===id);const known={apel:'apple',apple:'apple',ikan:'fish',fish:'fish',mata:'eyes',eyes:'eyes',bulan:'moon',moon:'moon',cat:'cat',kucing:'cat',sun:'sun',matahari:'sun',bus:'bus',api:'fire',ubi:'yam'}[w?.word];const picture=known&&w?.image?.startsWith('/art/')?'/assets/words/'+known+'-3d-v2.webp':w?.image;return `<img class="word-art" src="${esc(picture||'/art/'+encodeURIComponent(id)+'.svg')}" alt="" draggable="false">`};

const button=(action,label,cls='primary',icon='')=>`<button class="${cls}" data-action="${action}">${icon?ph(icon):''}${label}</button>`;

const brand=()=>`<button class="brand" data-action="home" aria-label="WOPH"><img src="/assets/woph-logotype.svg?v=approved-contours-2" alt="WOPH by zeka"></button>`;

const icon=(action,name,label)=>`<button class="icon" data-action="${action}" aria-label="${esc(label)}">${ph(name)}</button>`;

async function api(path,data,options={}){
  const controller=options.signal?null:new AbortController();
  const timeout=controller?setTimeout(()=>controller.abort(),20000):null;
  try{
  let res;
  try{res=await fetch('/api/'+path,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined,credentials:'same-origin',signal:options.signal||controller.signal})}
  catch{throw Error(ui('Koneksi terputus. Periksa internet, lalu coba lagi.','Connection lost. Check your internet and try again.'))}
  const value=await res.json().catch(()=>null);
  if(!res.ok||value===null){
    const error=Error(value?.error||ui('WOPH belum bisa terhubung. Coba lagi sebentar lagi.','WOPH could not connect. Try again in a moment.'));
    error.status=res.status;
    error.details=value?.errors;
    throw error;
  }
  return value;
  }finally{if(timeout)clearTimeout(timeout)}
}

function toast(message){document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.role='status';el.textContent=message;document.body.append(el);clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.remove(),4500)}

function stopAudio(){audio?.pause();audio=null;if(window.WophNarrator)window.WophNarrator.cancel();else if(window.AndroidWoph)window.AndroidWoph.stopAudio();else if('speechSynthesis'in window)speechSynthesis.cancel()}

function closeActivity(){cleanup();cleanup=()=>{};clearTimeout(idleTimer);stopAudio();window.AndroidWoph?.stopListening()}

function setScreen(screen){
 closeActivity();
 state.screen=screen;
 render();
 scrollTo(0,0);
 if(screen!=='welcome'&&!document.querySelector('dialog[open]')){
  const heading=root.querySelector('h1');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 }
 scheduleBreak();
}

const dismissedFamilyOffers=new Set();
function familyOfferSeen(){
 const key=`woph-family-offer-v1:${state.me.id}`;
 try{return dismissedFamilyOffers.has(key)||localStorage.getItem(key)==='1'}catch{return dismissedFamilyOffers.has(key)}
}

function continueFromFamilyOffer(){
 if(billingState().busy)return;
 if(state.familyOfferReturn==='parents'){setScreen('parents');return}
 const key=`woph-family-offer-v1:${state.me.id}`;
 dismissedFamilyOffers.add(key);
 try{localStorage.setItem(key,'1')}catch{}
 if(!state.profile){setScreen(state.me.profiles.length?'profiles':state.pendingWelcome?'confirmProfile':'welcome');return}
 enterChildHome();
}

function showFamilyPlans(){
 const open=()=>{state.familyOfferReturn='parents';setScreen('familyOffer')};
 if(state.me?.parentUnlocked){open();return}
 return parentGate(open);
}

function familyOffer(){
 const fromParents=state.familyOfferReturn==='parents';
 return `<section class="parent-shell parent-dashboard parent-premium-page" aria-labelledby="family-entry-title">
  <header class="premium-page-header"><img src="/assets/woph-logotype.svg" alt="WOPH by zeka" width="112" height="48"><button class="quiet" data-action="family-offer-continue">${fromParents?ui('Kembali','Back'):state.me?.premium?ui('Lanjutkan','Continue'):ui('Lanjut gratis','Continue free')}</button></header>
  <div class="premium-page-intro"><img src="/assets/wopi-professor-v1.webp" alt="" width="88" height="96"><div><h1 id="family-entry-title" tabindex="-1">${ui('Petualangan penuh bersama Wopi','The full adventure with Wopi')}</h1><p>${ui('Semua permainan, dunia, dan cerita WOPH dalam satu paket keluarga.','Every WOPH game, world and story in one family plan.')}</p></div></div>
  ${state.me?.email?`<p class="parent-account-email">${esc(state.me.email)}</p>`:''}
  <section class="panel">${billingSupported()?'<div id="google-billing-panel"></div>':`<h2>WOPH Premium</h2><p>${ui('Penawaran Google Play belum tersedia di perangkat atau akun ini. Kegiatan gratis tetap bisa dimainkan.','Google Play offers are not available on this device or account. Free activities remain available.')}</p><p><a href="mailto:admin@zeka.co.id">${ui('Hubungi bantuan WOPH','Contact WOPH support')}</a></p>`}</section>
  <button class="secondary premium-skip" data-action="family-offer-continue">${fromParents?ui('Kembali ke area orang tua','Back to parent area'):state.me?.premium?ui('Lanjutkan','Continue'):ui('Lanjut dengan Gratis','Continue with Free')}</button>
  <a class="billing-help" href="/privacy.html">${ui('Kebijakan privasi','Privacy policy')}</a>
 </section>`;
}

async function load(){
  window.WophQuestionReports.configure({enabled:false});

  try{state.me=await api('me');

    state.profile=null;

    if(state.me.verificationRequired&&!state.me.emailVerified){setScreen('verifyEmail');return}

    if((state.me.parentalConsent?.required&&!state.me.parentalConsent.accepted)||new URLSearchParams(location.search).has('parent-privacy')){state.consentInfo=await api('parent/consent/status');setScreen('parentConsent');return}

    const [c,reports]=await Promise.all([api('content'),api('question-reports/status').catch(()=>({enabled:false}))]);
    const reportingEnabled=reports.enabled&&(!reports.requiresTestingBuild||window.AndroidWoph?.isClosedTesting?.()===true);
    window.WophQuestionReports.configure({enabled:reportingEnabled,version:c.version,send:report=>api('question-reports',report)});
    window.WophAudio?.setHomeMusicTrack(reports.homeMusicTrack);
    state.content=c.data;state.version=c.version;state.me.premium=c.premium;

    if(state.pendingWelcome)setScreen('confirmProfile');else if(state.me.billingMode==='google'&&!state.me.premium&&!familyOfferSeen()){state.familyOfferReturn='entry';setScreen('familyOffer')}else setScreen(state.me.profiles.length?'profiles':'welcome');

  }catch(e){if(e.status===401){const mode=new URLSearchParams(location.search).get('auth');if(['login','register'].includes(mode)){state.authMode=mode;setScreen('auth')}else setScreen('welcome');}else{root.innerHTML=`<div class="form-panel parent-shell"><h1>WOPH</h1><p class="error">${esc(e.message)}</p>${button('reload',ui('Coba lagi','Try again'))}</div>`}}

}

async function refreshProgress(){if(state.preview)return;if(state.profile)state.progress=await api('profile/'+state.profile.id)}

const currentWord=()=>state.runContent.words.find(w=>w.id===state.mission.wordId);

const wordById=(id,content=state.content)=>content.words.find(w=>w.id===id);

const completed=id=>state.progress?.runs.some(r=>r.mission_id===id&&r.status==='completed');

const free=m=>state.content.config.freeMissionIds.includes(m.id)||m.access==='free';

const locked=m=>!free(m)&&!state.me?.premium;

function status(m){if(completed(m.id))return ['check',ui('Sudah dimainkan','Played')];if(locked(m))return ['lock-key',ui('Paket keluarga','Family pack')];return ['play',ui('Ayo main','Play')]}

function header(){return `<header class="topbar">${brand()}<div class="top-actions">${state.profile?`<button class="profile-chip" data-action="profiles" aria-label="${ui('Ganti profil','Change profile')}"><span class="profile-dot"></span>${esc(state.profile.nickname)}</button>`:''}${icon('parents','lock-key',ui('Area orang tua','Parent area'))}</div></header>`}

function nav(){return `<nav class="bottom-nav" aria-label="${ui('Menu utama','Main navigation')}">${[['main','house',ui('Main','Play')],['letters','ear',ui('Huruf & Kata','Letters & Words')],['stories','speaker-high',ui('Lagu & Cerita','Songs & Stories')],['together','hand-tap',ui('Main Bersama','Play Together')]].map(([id,ic,label])=>`<button class="nav-item ${state.tab===id?'active':''}" data-tab="${id}" aria-current="${state.tab===id?'page':'false'}">${ph(ic)}<span>${label}</span></button>`).join('')}</nav>`}

function auth(){

 const mode=state.authMode,forgot=mode==='forgot',reset=mode==='reset',register=mode==='register',emailStep=!reset&&(forgot||state.authStep===0);

 const heading=emailStep?ui('Email orang tua','Parent email'):reset||register?ui('Buat kata sandi','Create a password'):ui('Masukkan kata sandi','Enter your password');

 return `<section class="woph-welcome auth-portrait"><div class="auth-wrap"><header class="auth-header"><button class="welcome-back" data-action="auth-back" aria-label="${ui('Kembali','Back')}">${ph('arrow-left')}</button><img class="welcome-logo" src="/assets/woph-logotype.svg" alt="WOPH by zeka"></header><div class="auth-mascot">${char('wopi')}<span>${ph('lock-key')}</span></div><p class="auth-eyebrow">${ui('UNTUK ORANG TUA','FOR GROWN-UPS')} · ${emailStep?'1':'2'} / 2</p><h1>${forgot?ui('Lupa kata sandi?','Forgot your password?'):heading}</h1><p class="auth-copy">${emailStep?ui('Satu akun keluarga untuk profil anak dan backup pilihan.','One family account for child profiles and optional backup.'):ui('Minimal 8 karakter. Jangan gunakan nama anak sebagai kata sandi.','At least 8 characters. Avoid using your child’s name as the password.')}</p>${!emailStep&&!reset?`<p class="auth-email-summary">${esc(state.authEmail)} ${button('auth-edit-email',ui('Ubah','Change'),'quiet')}</p>`:''}<form id="auth-form" class="auth-fields">${emailStep?`<label>${ui('Email orang tua','Parent email')}<input type="email" name="email" inputmode="email" enterkeyhint="next" autocapitalize="none" spellcheck="false" autocomplete="username" required maxlength="200" value="${esc(state.authEmail)}" placeholder="you@example.com"></label>`:`<label for="auth-password">${ui('Kata sandi','Password')}</label><div class="auth-password"><input id="auth-password" type="password" name="password" autocomplete="${register||reset?'new-password':'current-password'}" minlength="8" maxlength="200" required><button type="button" data-action="toggle-password" aria-pressed="false" aria-label="${ui('Tampilkan kata sandi','Show password')}">${ui('Lihat','Show')}</button></div>`}<p class="error" id="form-error" role="alert"></p><p id="auth-message" class="auth-message" role="status"></p><button class="welcome-next" type="submit">${forgot?ui('Kirim tautan','Send reset link'):emailStep?ui('Lanjut','Continue'):reset?ui('Simpan kata sandi','Save password'):register?ui('Buat akun orang tua','Create parent account'):ui('Masuk','Sign in')}${ph('arrow-right')}</button></form>${mode==='login'?button('auth-forgot',ui('Lupa kata sandi?','Forgot password?'),'auth-forgot'):''}${button('auth-switch',forgot||reset?ui('Kembali ke masuk','Back to sign in'):register?ui('Sudah punya akun? Masuk','Already have an account? Sign in'):ui('Buat akun baru','Create an account'),'auth-switch')}<a class="auth-privacy" href="/privacy.html">${ui('Privasi & penghapusan akun','Privacy & account deletion')}</a></div></section>`;

}

function verifyEmail(){return `<section class="parent-shell account-entry"><img class="entry-wopi" src="/assets/wopi-professor-v1.webp" alt="Wopi"><h1>${ui('Cek email orang tua, yuk!','Check your parent email')}</h1><p>${ui('Buka tautan verifikasi pada email ini, lalu kembali ke WOPH.','Open the verification link in this email, then return to WOPH.')}</p><p>${esc(state.me.email)}</p><div class="choice-stack">${button('verification-check',ui('Saya sudah verifikasi','I have verified my email'))}${button('verification-send',ui('Kirim ulang verifikasi','Resend verification'),'secondary')}${button('logout',ui('Gunakan akun lain','Use another account'),'quiet')}</div><p role="status" id="verification-status"></p><a href="mailto:admin@zeka.co.id">admin@zeka.co.id</a></section>`}

function parentConsent(){const info=state.consentInfo;const accepted=info.accepted;const lang=state.consentLanguage||state.profile?.settings.uiLanguage||state.onboard.uiLanguage||'en';const copy=(id,en)=>lang==='id'?id:en;const paragraphs=info.notice?.[lang]||[];return `<section class="parent-shell consent-shell"><img class="consent-logo" src="/assets/woph-logotype.svg" alt="WOPH by zeka">${button('consent-language',lang==='id'?'English':'Bahasa Indonesia','quiet')}<p class="auth-eyebrow">${copy('KHUSUS ORANG TUA','FOR PARENTS')}</p><h1>${copy('Pilihan privasi anak Anda','Your child’s privacy choices')}</h1><p>${copy('Baca sebelum membuat profil cloud anak.','Please read before creating a child cloud profile.')}</p><div class="panel consent-copy">${paragraphs.map(text=>`<p>${esc(text)}</p>`).join('')}<a href="/privacy.html">${copy('Baca kebijakan privasi lengkap','Read the full privacy policy')}</a></div><p>${copy('Versi pemberitahuan','Notice version')}: ${esc(info.noticeVersion)}</p>${accepted?`<p class="notice">${copy('Persetujuan tersimpan.','Consent is saved.')} ${copy('Email lanjutan','Follow-up email')}: ${esc(info.confirmationStatus)}</p>${button('consent-back',copy('Kembali ke WOPH','Back to WOPH'),'secondary')}<details class="panel"><summary>${copy('Tarik persetujuan cloud','Withdraw cloud consent')}</summary><p>${copy('Ini menghapus profil cloud anak dan backup akun saat ini. Akun orang tua tetap ada. Salinan lokal perangkat lain tidak otomatis dihapus.','This removes child cloud profiles and the current account backup. Your parent account remains. Local copies on other devices are not automatically removed.')}</p><form id="revoke-consent-form" class="auth-fields"><label class="consent-check"><input type="checkbox" name="confirmDelete" required>${copy('Saya memahami penghapusan data cloud ini permanen.','I understand this cloud-data deletion is permanent.')}</label><label>${copy('Kata sandi orang tua','Parent password')}<input type="password" name="password" autocomplete="current-password" required></label><p id="consent-error" role="alert"></p><button type="submit" class="secondary">${copy('Tarik persetujuan & hapus data cloud anak','Withdraw consent & remove child cloud data')}</button></form></details>`:`<form id="parent-consent-form" class="auth-fields panel"><label class="consent-check"><input type="checkbox" name="guardian" required>${copy('Saya orang tua/wali yang sah, sudah membaca pemberitahuan ini, dan menyetujui praktik data anak yang dijelaskan.','I am the parent or legal guardian, have read this notice, and agree to the child-data practices described.')}</label><p>${copy('Persetujuan ini tidak mengaktifkan backup riwayat lengkap; backup tetap pilihan terpisah.','This does not enable full-history backup; backup remains a separate choice.')}</p><p id="consent-error" class="error" role="alert"></p><button class="primary" type="submit">${copy('Setuju & lanjut','Agree & continue')}</button></form>`}<div class="game-actions">${button('consent-account-delete',copy('Hapus akun tanpa menyetujui','Delete account without agreeing'),'quiet')}${button('logout',copy('Keluar akun','Sign out'),'quiet')}</div><a href="mailto:admin@zeka.co.id">admin@zeka.co.id</a></section>`}

function confirmProfile(){return `<section class="woph-welcome auth-portrait"><div class="auth-wrap"><header class="auth-header"><img class="welcome-logo" src="/assets/woph-logotype.svg" alt="WOPH by zeka"></header><div class="auth-mascot">${char('wopi')}</div><h1>${ui('Profilnya siap!','Ready to discover!')}</h1><p class="auth-copy">${ui('Simpan profil ini untuk mulai bermain.','Save this child profile to start playing.')}</p><form id="welcome-profile-form" class="auth-fields">${state.onboard.nickname?.trim()?`<p class="ready-profile-name">${esc(state.onboard.nickname)}</p><input type="hidden" name="nickname" value="${esc(state.onboard.nickname)}">`:`<label>${ui('Nama panggilan','Nickname')}<input name="nickname" maxlength="30" required></label>`}<p class="auth-copy">${esc(state.onboard.ageBand)} ${ui('tahun','years')} · ${state.onboard.language==='en'?'English':'Bahasa Indonesia'}</p><p class="error" id="profile-error" role="alert"></p><button class="welcome-next" type="submit">${ui('Simpan & mulai','Save & play')}${ph('arrow-right')}</button></form>${state.me.profiles.length?button('existing-profile',ui('Gunakan profil yang sudah ada','Use an existing profile'),'auth-switch'):''}</div></section>`}

const questions=[{title:'Siapa nama panggilannya?',type:'name'}, {title:'Berapa rentang usianya?',key:'ageBand',options:[['2-3','2–3 tahun'],['4-5','4–5 tahun'],['6-7+','6 tahun ke atas']]},{title:'Bahasa untuk orang tua?',key:'uiLanguage',options:[['id','Bahasa Indonesia'],['en','English']]},{title:'Bahasa bermain sesi ini?',key:'language',options:[['id','Bahasa Indonesia'],['en','English']]},{title:'Mulai dari mana?',key:'startingPoint',options:[['unknown','Belum tahu, mulai dari pengenalan'],['first','Belum, mulai dari awal'],['introduced','Sudah pernah bermain huruf']]}];

function onboard(){const q=questions[state.onboard.step],title=ui(q.title,['What shall we call your child?','Which age range?','Language for grown-ups?','Language for this play session?','Where shall we begin?'][state.onboard.step]),labels={'2-3':'2–3 years','4-5':'4–5 years','6-7+':'6 years and up','unknown':'Explore letters together','first':'Start with the first sounds','introduced':'Already curious about letters','id':'Bahasa Indonesia','en':'English'};return `<section class="onboard"><div class="onboard-art"><img src="/assets/woph-logotype.svg?v=approved-contours-2" alt="WOPH by zeka">${cast()}</div><div class="form-panel"><p class="onboard-step">${ui('PROFIL ANAK','CHILD PROFILE')} · ${state.onboard.step+1} / ${questions.length}</p><h1>${title}</h1><p>${q.type==='name'?ui('Cukup nama panggilan. Tidak perlu nama lengkap atau tanggal lahir.','A nickname is enough. No full name or birth date needed.'):ui('Pilihan ini membantu pendampingan. Pilihan dasar gratis; paket keluarga membuka materi lainnya.','These choices help you guide play. A starter selection is free; the family pack opens the rest.')}</p>${q.type==='name'?`<label>${ui('Nama panggilan','Nickname')}<input id="nickname" maxlength="30" value="${esc(state.onboard.nickname)}" autocomplete="off"></label>`:`<div class="choice-stack">${q.options.map(([value,label])=>`<button class="big-choice ${state.onboard[q.key]===value?'selected':''}" data-onboard-value="${value}">${ph(state.onboard[q.key]===value?'check':'star')}<span>${ui(label,labels[value]||label)}</span></button>`).join('')}</div>`}${button('onboard-next',state.onboard.step===questions.length-1?ui('Simpan & mulai','Save & play'):ui('Lanjut','Continue'))}${state.onboard.step?button('onboard-back',ui('Kembali','Back'),'quiet'):''}</div></section>`}

function profiles(){return `<section class="parent-shell account-entry">${header()}<img class="entry-wopi" src="/assets/wopi-professor-v1.webp" alt="Wopi"><h1>${ui('Siapa yang belajar?','Who is learning?')}</h1><p>${ui('Pilih satu profil anak untuk melanjutkan.','Choose a child profile to continue.')}</p>${state.me.backupAvailable?`<section class="panel"><p>${ui('Backup keluarga tersedia. Pulihkan melalui area orang tua sebelum melanjutkan di perangkat ini.','A family backup is available. Restore it in the parent area before continuing on this device.')}</p>${button('restore-progress',ui('Pulihkan progres','Restore progress'),'secondary','lock-key')}</section>`:''}${state.me.testerAccessEnabled&&!state.me.premium?button('tester-access',ui('Aktifkan kode penguji','Activate a tester code'),'secondary','lock-key'):''}<div class="profiles">${state.me.profiles.map((p,n)=>`<button class="profile-card" data-profile="${p.id}">${char(['wopi','bipi','mimo','lumi'][n%4])}<span>${esc(p.nickname)}</span></button>`).join('')}</div>${state.me.profiles.length<3?button('add-profile',ui('Tambah profil','Add profile'),'secondary','lock-key'):`<p>${ui('Maksimal 3 profil anak per akun.','Up to 3 child profiles per account.')}</p>`}</section>`}

function missionCard(m){const [ic,st]=status(m);const w=wordById(m.wordId);return `<button class="activity-card" data-mission="${m.id}"><div class="card-scene">${art(w.id)}${char(m.character)}<span class="card-status">${ph(ic)}${st}</span></div><div class="card-title"><span>${esc(w.word)}</span>${ph('play')}</div></button>`}

function row(title,missions){return `<section class="category"><div class="section-heading"><h2>${title}</h2></div><div class="card-row">${missions.map(missionCard).join('')}</div></section>`}

function nextMission(){const candidates=state.content.missions.filter(m=>m.language===language()&&!locked(m));const active=state.progress?.runs.find(r=>r.status==='active'&&r.language===language());return candidates.find(m=>m.id===active?.mission_id)||candidates.find(m=>!completed(m.id))||candidates[0]}

function home(){

 window.WophPremiumAccess?.configure({premium:state.me.premium,expires:state.me.premiumUntil||0,onParent:()=>showFamilyPlans()});window.WophPremiumAccess?.install(WophDiscovery);

  const missions=state.content.missions.filter(m=>m.language===language());const next=nextMission();let body='';

  const familiarity=state.profile.settings.letterFamiliarity;
  const suggestedTrail={reading:'stories',most:'sounds',some:'sounds','not-yet':'listen'}[familiarity];
  if(state.tab==='main')return WophDiscovery.home({suggestedTrail,assetBase:'/assets/',language:language(),profileId:'profile:'+state.profile.id,name:state.profile.nickname,parentButton:icon('parents','lock-key',ui('Area orang tua','Parent area')),profileButton:true});

  else if(state.tab==='letters')body=`<h1>${ui('Huruf & Kata','Letters & Words')}</h1><p class="notice">${ui('Pilih huruf untuk membantu teman menyelesaikan misi.','Pick a letter and help a friend complete a mission.')}</p><div class="alphabet">${missions.map(m=>`<button class="letter-tile" data-mission="${m.id}" aria-label="${esc(wordById(m.wordId).letter)} — ${esc(wordById(m.wordId).word)}">${wordById(m.wordId).letter}<small>${completed(m.id)?'✓':locked(m)?'•':''}</small></button>`).join('')}</div>`;

  else if(state.tab==='stories')body=`<h1>${ui('Dengar & Ceritakan','Listen & Tell')}</h1><div class="notice">${ui('Kartu cerita pendek memakai kosakata misi. Lagu belum diterbitkan.','Short story cards use mission vocabulary. Songs are not published yet.')}</div>${row(ui('Cerita teman-teman','Friends’ Stories'),missions.filter(m=>!locked(m)).slice(0,4))}`;

  else body=`<h1>${ui('Main Bersama','Play Together')}</h1><p class="notice">${ui('Dampingi anak: dengarkan contoh, lakukan gerakan tracing bersama, lalu bergantian menyebut kata.','Play alongside your child: listen, trace together, then take turns saying the word.')}</p>${row(ui('Bantu teman kita','Help Our Friends'),missions.filter(m=>!locked(m)))}${cast()}`;

  return `<section class="shell">${header()}${body}${nav()}</section>`;

}

function worldArt(world){const fill={home:'#b49add',farm:'#e9a075',garden:'#8dbba1',city:'#8bb9d8'}[world];const drawings={home:'<path d="M30 95L110 25L190 95Z" fill="#aa8bcf"/><rect x="47" y="91" width="127" height="100" rx="12" fill="#ffe2b7"/><path d="M92 190V136Q110 118 128 136V190" fill="#aa8bcf"/><rect x="60" y="108" width="26" height="29" rx="7" fill="#b7deeb"/><rect x="136" y="108" width="26" height="29" rx="7" fill="#b7deeb"/>',farm:'<path d="M29 92L72 44H150L195 92Z" fill="#ffe2b7"/><rect x="43" y="90" width="139" height="101" rx="10" fill="#d98b74"/><path d="M88 191V123H138V191M88 123L138 191M138 123L88 191" stroke="#fff3dc" stroke-width="8"/><rect x="91" y="68" width="40" height="22" rx="6" fill="#fff3dc"/>',garden:'<path d="M56 181V83M157 181V76" stroke="#83a18e" stroke-width="12"/><path d="M26 95Q9 31 71 31Q121 36 101 96Z" fill="#9fc7a2"/><path d="M122 85Q111 24 163 25Q210 29 192 85Z" fill="#b1d3a7"/><circle cx="47" cy="72" r="13" fill="#f4ac82"/><circle cx="82" cy="65" r="12" fill="#f4ac82"/><path d="M71 178Q110 146 151 178V191H71Z" fill="#d7ad82"/>',city:'<rect x="25" y="74" width="64" height="118" rx="12" fill="#a38fce"/><rect x="99" y="29" width="77" height="163" rx="12" fill="#e6b98f"/><path d="M45 99H66M45 125H66M45 152H66M120 58H151M120 86H151M120 115H151M120 145H151" stroke="#fff3dc" stroke-width="13"/>'};return `<svg class="world-art" viewBox="0 0 220 210" aria-hidden="true"><ellipse cx="110" cy="188" rx="105" ry="17" fill="${fill}" opacity=".4"/>${drawings[world]}</svg>`}

function map(){return `<section class="shell">${header()}<div class="section-heading"><h1>${ui('Mau ke mana?','Where shall we go?')}</h1>${button('decorate',ui('Rumahku','My Home'),'secondary','house')}</div><div class="world-map">${state.content.worlds.map(w=>`<button class="world-button" data-world="${w.id}" aria-label="${esc(w.name[language()])}">${worldArt(w.id)}${char(w.character)}<span class="world-label">${w.name[language()]}</span></button>`).join('')}</div>${nav()}</section>`}

function pathScreen(){const world=state.content.worlds.find(w=>w.id===state.world);const missions=state.content.missions.filter(m=>m.world===world.id&&m.language===language());return `<section class="shell">${header()}<div class="section-heading"><h1>${esc(world.name[language()])}</h1>${button('map',ui('Peta dunia','World map'),'secondary','arrow-left')}</div><div class="map-path">${missions.map(m=>`<button class="mission-node ${completed(m.id)?'completed':locked(m)?'locked':'active'}" data-mission="${m.id}">${art(m.wordId)}<span>${esc(wordById(m.wordId).word)}</span>${ph(status(m)[0])}</button>`).join('')}</div>${cast()}${nav()}</section>`}

function gameHeader(){return `<header class="game-header">${icon('leave-game','arrow-left',t('Kembali ke peta','Back to map'))}<div class="game-progress" role="progressbar" aria-label="${t('Aktivitas selesai','Completed activities')}" aria-valuemin="0" aria-valuemax="${state.mission.activities.length}" aria-valuenow="${state.run.step}">${state.mission.activities.map((_,i)=>`<span class="${i<state.run.step?'done':''}"></span>`).join('')}</div>${icon('replay','speaker-high',t('Ulangi petunjuk','Replay instruction'))}${state.screen==='game'?window.WophQuestionReports.button('mission','mission:'+state.mission.id+':'+state.run.step,language()):''}</header>`}

let missionChoiceRun;
const missionChoices=new Map();
function missionChoiceOrder(activity){
 if(missionChoiceRun!==state.run){missionChoiceRun=state.run;missionChoices.clear()}
 if(!missionChoices.has(activity))missionChoices.set(activity,WophPlayCore.shuffleChoices(activity.choices));
 return missionChoices.get(activity);
}

function game(){const a=state.mission.activities[state.run.step],w=currentWord();let content='';

 if(a.engine==='trace'){content=`<h1>${t('Buat tanda untuk temanmu','Make a sign for your friend')}</h1><div class="stage"><svg class="trace-svg" id="trace-board" viewBox="0 0 200 200" role="img" aria-label="${t('Telusuri huruf','Trace letter')} ${a.letter}">${a.strokes.map(s=>`<path class="trace-base" d="${pathD(s)}"/>`).join('')}<g id="trace-completed"></g><path id="trace-current" class="trace-current" d=""/><circle id="trace-start" class="trace-start" cx="${a.strokes[0][0][0]}" cy="${a.strokes[0][0][1]}" r="9"/><text id="trace-number" class="trace-number" x="${a.strokes[0][0][0]}" y="${a.strokes[0][0][1]+4}" text-anchor="middle">1</text><circle class="trace-demo" r="8"><animateMotion dur="2.5s" repeatCount="2" path="${pathD(a.strokes[0])}"/></circle></svg><div class="trace-side">${art(w.id)}<span class="word-label">${esc(w.word)}</span></div></div><p class="speak-status" id="activity-status" role="status">${t('Mulai dari titik kuning. Ikuti jalurnya.','Start at the yellow dot. Follow the path.')}</p><div class="game-actions">${button('demo',t('Lihat contoh','Show me'),'secondary','hand-tap')}</div>`}

 else if(a.engine==='match'){content=`<h1>${t('Antarkan ke tempatnya','Deliver it to its place')}</h1><div class="stage match-stage"><div class="drop-target" id="drop-target" role="button" tabindex="0" aria-label="${t('Tempat untuk','Place for')} ${esc(w.word)}">${art(w.id)}</div><div class="drag-options">${missionChoiceOrder(a).map(id=>`<button class="draggable" data-drag="${id}" aria-label="${esc(wordById(id,state.runContent).word)}">${art(id)}</button>`).join('')}</div><span class="demo-travel" aria-hidden="true">${ph('hand-tap')}</span></div><p class="speak-status" id="activity-status" role="status">${t('Seret','Drag')} ${esc(w.word)} ${t('ke tempatnya. Bisa juga ketuk gambar, lalu tempatnya.','to its place. Or tap the picture, then the place.')}</p>`}

 else content=`<h1>${t('Panggil temanmu, yuk','Let’s call your friend')}</h1><div class="stage speak-stage"><div class="target-word">${art(w.id)}<span class="word-label">${esc(w.word)}</span></div></div><p class="speak-status" id="activity-status" role="status">${t('Dengarkan contoh, lalu giliranmu.','Listen to the example, then it’s your turn.')}</p><div class="game-actions">${button('listen-example',t('Dengarkan','Listen'),'secondary','speaker-high')}<button class="mic-button" data-action="record" aria-label="${t('Giliranmu berbicara','Your turn to speak')}">${ph('ear')}</button></div><div id="fallback"></div>`;

 return `<section class="game">${gameHeader()}<aside class="game-guide">${char(a.engine==='speak'?(state.mission.roles?.practice||'mimo'):state.mission.character)}<p class="speech-bubble">${esc(state.mission.goal[language()])}</p></aside><div class="play-area">${content}</div></section>`;

}

const pathD=points=>points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');

function reward(){const reward=state.runContent.rewards.find(r=>r.id===state.mission.reward);return `<section class="reward-page celebrate">${cast()}<div class="reward-object">${art(reward.id)}</div><h1>${t('Misi selesai!','Mission complete!')}</h1><p>${t('Kamu membantu teman. Ini','You helped a friend. This')} ${esc(reward.name[language()])} ${t('untuk rumahmu.','is for your home.')}</p>${button('decorate',t('Pasang hadiah','Place your gift'),'primary','house')}${button('home',t('Kembali bermain','Back to play'),'secondary','play')}</section>`}

function decoration(){return `<section class="shell">${header()}<div class="section-heading"><h1>${ui('Rumah kecilku','My Little Home')}</h1>${button('map',ui('Peta dunia','World map'),'secondary','arrow-left')}</div><p class="notice">${ui('Pilih hiasan, lalu ketuk taman. Geser hiasan untuk memindahkannya.','Pick a decoration, then tap the garden. Drag it to move it.')}</p><div class="decorate-garden" id="decorate-garden" aria-label="${ui('Taman dekorasi','Decoration garden')}">${state.progress.decorations.map(d=>`<button class="decoration" data-item="${d.item_id}" style="left:${d.x*100}%;top:${d.y*100}%" aria-label="${esc(d.item_id)}">${art(d.item_id)}</button>`).join('')}</div><div class="inventory">${state.progress.inventory.map(i=>`<button data-inventory="${i.item_id}" aria-label="${esc(i.item_id)}">${art(i.item_id)}</button>`).join('')}</div>${!state.progress.inventory.length?`<p>${ui('Selesaikan misi untuk mendapatkan hiasan.','Complete a mission to earn decorations.')}</p>`:''}${nav()}</section>`}

function testerAccessPanel(){
 if(!state.me.testerAccessEnabled||state.me.premium)return '';
 return `<section class="panel"><h2>${ui('Akses penguji','Tester access')}</h2><p>${ui('Gunakan kode undangan untuk membuka Premium selama pengujian.','Use an invitation code to unlock Premium during the test.')}</p><form id="tester-access-form"><label>${ui('Kode undangan','Invitation code')}<input name="code" type="text" autocapitalize="none" spellcheck="false" autocomplete="off" required maxlength="24"></label><button class="primary" type="submit">${ui('Aktifkan akses','Activate access')}</button><p role="status"></p></form></section>`;
}
function billingState(){
 if(state.billing?.accountId!==state.me.id)state.billing={accountId:state.me.id,offers:[],loaded:false,loading:false,busy:false,message:'',selectedToken:''};
 return state.billing;
}

function billingSupported(){
 return state.me?.billingMode==='google'&&typeof window.AndroidWoph?.subscriptionCatalog==='function'&&typeof window.AndroidWoph?.purchasePlan==='function';
}

function finishBillingOperation(billing=billingState()){
 clearTimeout(state.billingOperationTimer);
 billing.busy=false;
 billing.operation='';
}

function beginBillingOperation(operation){
 const billing=billingState();
 billing.busy=true;
 billing.operation=operation;
 const accountId=state.me.id;
 clearTimeout(state.billingOperationTimer);
 state.billingOperationTimer=setTimeout(()=>{
  if(state.me?.id!==accountId||state.billing!==billing)return;
  finishBillingOperation(billing);
  billing.message=ui('Google Play belum menyelesaikan pemeriksaan. Status Premium tidak diubah. Coba Pulihkan pembelian lagi; jangan membeli ulang.','Google Play has not finished checking. Your Premium status is unchanged. Try Restore purchases again; do not buy again.');
  refreshBillingPanel();
 },30000);
 return billing;
}

function refreshBillingPanel(){
 const host=document.querySelector('#google-billing-panel');
 if(!host||!billingSupported())return;
 host.innerHTML=WophPremiumAccess.checkoutMarkup({...billingState(),premium:state.me.premium,expires:state.me.premiumUntil||0,language:state.profile?.settings.uiLanguage||state.onboard.uiLanguage});
}

function requestBillingCatalog(){
 if(!billingSupported())return;
 const billing=billingState();
 if(billing.loading||billing.busy)return;
 billing.loading=true;
 billing.message='';
 refreshBillingPanel();
 clearTimeout(state.billingCatalogTimer);
 state.billingCatalogTimer=setTimeout(()=>{
  billing.loading=false;
  billing.message=ui('Google Play belum merespons. Muat ulang penawaran.','Google Play has not responded. Reload the offers.');
  refreshBillingPanel();
 },15000);
 window.AndroidWoph.subscriptionCatalog(WophPremiumAccess.productId);
}

root.addEventListener('change',event=>{
 if(event.target.name==='billing-offer'){
  const billing=billingState();billing.selectedToken=event.target.value;
  // Refresh the price summary and return focus to the selected radio.
  refreshBillingPanel();
  const selected=[...root.querySelectorAll('[name="billing-offer"]')].find(input=>input.value===billing.selectedToken);
  selected?.focus({preventScroll:true});
 }
});

function parents(){
 const profile=state.profile;
 const runs=state.progress?.runs||[];
 const completed=runs.filter(run=>run.status==='completed');
 const settings=profile?.settings;
 return `<section class="parent-shell parent-dashboard">
  <header class="parent-dashboard-header">
   <div class="parent-hero-title"><h1>${ui('Area orang tua','For Parents')}</h1><p class="parent-account-email">${esc(state.me.email)}</p></div>
   ${button('home',ui('Kembali bermain','Back to play'),'secondary','arrow-left')}
  </header>
  <section class="parent-hero" id="family-profiles" aria-labelledby="family-profiles-title">
   <img class="parent-hero-wopi" src="/assets/wopi-professor-v1.webp" alt="" width="96" height="96">
   <div class="parent-hero-copy">
    <h2 id="family-profiles-title">${profile?ui(`Perjalanan belajar ${esc(profile.nickname)}`,`${esc(profile.nickname)}'s learning journey`):ui('Pilih profil anak','Choose a child profile')}</h2>
    <p>${state.me.profiles.length>1?ui('Pilih anak untuk melihat ringkasan dan pengaturannya.','Pick a child to see their summary and settings.'):ui('Ringkasan minggu ini, saran pendampingan, dan pengaturan.','This week\'s summary, tips and settings.')}</p>
   </div>
   <div class="parent-family-profiles" role="group" aria-label="${ui('Profil anak','Child profiles')}">${state.me.profiles.map(child=>`<button class="profile-chip" data-parent-profile="${child.id}" aria-pressed="${profile?.id===child.id}"><span class="profile-chip-initial" aria-hidden="true">${esc([...child.nickname][0]||'?')}</span>${esc(child.nickname)}</button>`).join('')}${state.me.profiles.length<3?`<button class="profile-chip profile-chip-add" data-action="new-profile-unlocked">+ ${ui('Tambah','Add')}</button>`:''}</div>
   ${state.me.profiles.length>=3?`<p class="parent-help">${ui('Maksimal 3 profil per akun.','Up to 3 profiles per account.')}</p>`:''}
  </section>
  ${profile?`<section class="parent-report" aria-label="${ui('Laporan belajar','Learning report')} ${esc(profile.nickname)}">
   ${WophDiscovery.reportMarkup({profileId:'profile:'+profile.id,language:settings.language,uiLanguage:ui('id','en'),startAction:`<button class="primary parent-start-play" data-action="home">${ph('play')}${ui('Mulai bermain','Start playing')}</button>`})}
  </section>`:''}
  ${!state.me.premium&&state.me.billingMode==='google'?`<section class="parent-upsell" aria-labelledby="parent-upsell-title">
   <img src="/assets/wopi-professor-celebrate-v1.webp" alt="" width="84" height="84">
   <div><h2 id="parent-upsell-title">${profile?ui(`Buka semua petualangan untuk ${esc(profile.nickname)}`,`Unlock every adventure for ${esc(profile.nickname)}`):ui('Buka semua petualangan WOPH','Unlock every WOPH adventure')}</h2>
   <p>${ui('Detektif Bunyi, Pembaca Kecil, Studio Kalimat, semua dunia, dan lainnya. Uji coba gratis untuk akun yang memenuhi syarat.','Sound Detective, Little Reader, Sentence Studio, every world and more. Free trial for eligible accounts.')}</p>
   ${button('family-offer-plans',ui('Lihat paket & uji coba','See plans & trial'),'primary','star')}</div>
  </section>`:''}
  <div class="parent-sections-grid">
   ${profile?`<details class="panel parent-details parent-section" id="child-settings">
    <summary><img class="parent-section-icon" src="/assets/ui-3d/sound-v2.webp" alt="" width="40" height="40"><span>${ui('Pengaturan anak','Child settings')}<small>${ui('Bahasa, mikrofon, istirahat','Language, microphone, breaks')}</small></span></summary>
    <form id="settings-form" class="parent-form-grid">
     <label class="parent-form-wide">${ui('Nama panggilan','Nickname')}<input name="nickname" value="${esc(profile.nickname)}" maxlength="30" required autocomplete="off"></label>
     <label>${ui('Bahasa belajar','Learning language')}<select name="language"><option value="id" ${settings.language==='id'?'selected':''}>Bahasa Indonesia</option><option value="en" ${settings.language==='en'?'selected':''}>English</option></select></label>
     <label>${ui('Bahasa antarmuka','Interface language')}<select name="uiLanguage"><option value="id" ${settings.uiLanguage==='id'?'selected':''}>Bahasa Indonesia</option><option value="en" ${settings.uiLanguage==='en'?'selected':''}>English</option></select></label>
     <label>${ui('Pengingat istirahat, menit','Break reminder, minutes')}<input type="number" name="minutes" min="5" max="60" value="${settings.minutes}"></label>
     <label>${ui('Aktivitas mikrofon','Microphone activities')}<select name="microphone"><option value="false" ${!settings.microphone?'selected':''}>${ui('Nonaktif, gunakan gambar','Off, use pictures')}</option><option value="true" ${settings.microphone?'selected':''}>${ui('Pengenalan di perangkat','On-device recognition')}</option></select></label>
     <p class="parent-help parent-form-wide">${ui('Izin Android diminta saat mikrofon pertama dipakai. Suara anak tidak dikirim ke backend.','Android permission is requested when the microphone is first used. Child audio is not sent to the backend.')}</p>
     <p class="error parent-form-wide parent-settings-error" role="alert"></p>
     <button class="primary parent-form-wide" type="submit">${ui('Simpan pengaturan','Save settings')}</button>
     <p class="parent-form-wide parent-settings-status" role="status"></p>
    </form>
    ${button('review-child-setup',ui('Tinjau persiapan belajar','Review learning setup'),'secondary')}
    <details class="parent-details parent-voice-settings"><summary>${ui('Contoh suara','Voice samples')}</summary>${window.WophAudio?.piperMarkup((settings.uiLanguage||'en')==='en')||''}</details>
   </details>`:''}
   <details class="panel parent-details parent-section" id="family-backup">
    <summary><img class="parent-section-icon" src="/assets/ui-3d/repeat-v2.webp" alt="" width="40" height="40"><span>${ui('Backup dan pindah perangkat','Backup & change devices')}<small>${ui('Simpan progres ke akun','Keep progress in your account')}</small></span></summary>
    <div id="account-backup-panel"></div>
   </details>
   <details class="panel parent-details parent-section" id="family-plans">
    <summary><img class="parent-section-icon" src="/assets/ui-3d/star-v2.webp" alt="" width="40" height="40"><span>${state.me.premium?ui('Premium keluarga aktif','Family Premium is active'):ui('Paket keluarga','Family plans')}<small>${state.me.premium?ui('Semua kegiatan terbuka','Every activity unlocked'):ui('Trial dan paket Premium','Trials and Premium plans')}</small></span></summary>
    <p>${state.me.premium?ui('Premium tersedia untuk semua profil anak dalam akun ini.','Premium is available to every child profile in this account.'):ui('Lihat trial yang tersedia, bandingkan paket, atau pulihkan pembelian Google Play.','See eligible trials, compare plans or restore Google Play purchases.')}</p>${button('family-offer-plans',state.me.premium?ui('Kelola Premium','Manage Premium'):ui('Lihat paket dan trial','View plans and trials'),'primary')}
    ${!state.me.premium&&state.me.testerAccessEnabled?`<details class="tester-invitation"><summary>${ui('Punya kode penguji?','Have a tester code?')}</summary>${testerAccessPanel()}</details>`:''}
   </details>
   <details class="panel parent-details parent-section" id="family-help">
    <summary><img class="parent-section-icon" src="/assets/ui-3d/help-v2.webp" alt="" width="40" height="40"><span>${ui('Privasi, akun dan bantuan','Privacy, account & help')}<small>${ui('Persetujuan, keluar, hapus data','Consent, sign out, delete data')}</small></span></summary>
    ${button('parent-privacy',ui('Persetujuan dan data anak','Child-data consent'),'secondary')}
    <p>${ui('Data dikelola Zeka Edu Studio. Diterbitkan Don Yaku Studio.','Data managed by Zeka Edu Studio. Published by Don Yaku Studio.')}</p>
    <p><a href="mailto:admin@zeka.co.id">admin@zeka.co.id</a></p>
    <p><a href="/privacy.html">${ui('Kebijakan privasi','Privacy policy')}</a></p>
    <div class="parent-account-actions">
     ${button('logout',ui('Keluar akun','Sign out'),'secondary')}
     ${profile?button('delete-profile',ui('Hapus profil ini','Delete this profile'),'quiet'):''}
     ${button('delete-account',ui('Hapus akun keluarga','Delete family account'),'quiet')}
    </div>
   </details>
   ${profile?`<details class="panel parent-details parent-section">
    <summary><img class="parent-section-icon" src="/assets/ui-3d/check-v2.webp" alt="" width="40" height="40"><span>${ui('Riwayat misi terdahulu','Earlier mission history')}<small>${completed.length} ${ui('misi selesai','missions completed')}</small></span></summary>
    <p>${completed.length} ${ui('misi selesai','missions completed')} · ${new Set(completed.map(run=>run.mission_id)).size} ${ui('misi berbeda','different missions')}</p>
    <p class="parent-help">${ui('Catatan ini menunjukkan latihan, bukan penilaian penguasaan atau pelafalan.','These records describe practice, not mastery or pronunciation scores.')}</p>
    <ul class="report-list">${runs.slice(0,15).map(run=>`<li>${esc(run.mission_id)} · ${run.status==='completed'?ui('selesai','completed'):ui('dilanjutkan nanti','in progress')} · ${run.step} ${ui('aktivitas','activities')}</li>`).join('')}</ul>
   </details>`:''}
  </div>
 </section>`;
}

function breakScreen(){return `<section class="break-screen"><div>${char('lumi')}<h1>${t('Saatnya istirahat kecil','Time for a little break')}</h1><p>${t('Berdiri, regangkan badan, dan sapa orang di dekatmu. Progresmu tersimpan.','Stand up, stretch, and say hello to someone nearby. Your progress is saved.')}</p>${button('parents',t('Untuk orang tua','For parents'),'primary','lock-key')}</div></section>`}

function render(){if(state.screen==='welcome'){WophWelcome.mount(root,{assetBase:'/assets/',uiLanguage:state.profile?.settings.uiLanguage||state.onboard.uiLanguage,initial:state.setupProfileId?{...state.profile.settings,nickname:state.profile.nickname,age:state.profile.settings.ageBand==='2-3'?'3':state.profile.settings.ageBand==='3-4'?'4':state.profile.settings.ageBand==='4-5'?'5':'7+'}:null,skipAccount:Boolean(state.me),onComplete:async preferences=>{if(state.setupProfileId){try{await api('settings',{profileId:state.setupProfileId,...preferences});state.me=await api('me');state.profile=state.me.profiles.find(p=>p.id===state.setupProfileId);state.setupProfileId=null;setScreen('parents')}catch(e){toast(e.message)}return}Object.assign(state.onboard,preferences);state.pendingWelcome=true;sessionStorage.setItem('woph-pending-welcome',JSON.stringify(preferences));state.authMode=preferences.authMode||'register';state.authStep=0;setScreen(state.me?'confirmProfile':'auth')},onSignIn:()=>{if(state.me){state.setupProfileId=null;setScreen('profiles');return}state.authMode='login';state.authStep=0;setScreen('auth')}});return}root.onclick=null;root.innerHTML=({auth,verifyEmail,parentConsent,confirmProfile,onboard,profiles,familyOffer,home,map,path:pathScreen,intro,game,reward,decorate:decoration,parents,break:breakScreen})[state.screen]();if(state.screen==='parents')window.WophBackupPanel?.mount(document.querySelector('#account-backup-panel'),{api,account:state.me,language:state.profile?.settings.uiLanguage||state.onboard.uiLanguage,refresh:()=>{state.me.backupAvailable=true}});document.documentElement.lang=state.screen==='parentConsent'?(state.consentLanguage||state.profile?.settings.uiLanguage||state.onboard.uiLanguage||'en'):['home','map','path','game','intro','reward','decorate','break'].includes(state.screen)?language():(state.profile?.settings.uiLanguage||state.onboard.uiLanguage||'en');if(state.screen==='familyOffer'){document.documentElement.lang=ui('id','en');root.querySelector('#family-entry-title').focus({preventScroll:true})}if(state.screen==='familyOffer'&&billingSupported()){refreshBillingPanel();if(!state.me.premium&&!billingState().loaded)requestBillingCatalog()}if(state.screen==='game')initializeGame();if(state.screen==='intro')playText(currentWord().word,currentWord().audioWord);if(state.screen==='decorate')initializeDecoration();}

function enterChildHome(){state.sessionStarted=Date.now();setScreen('home')}

async function chooseProfile(id){
 state.profile=state.me.profiles.find(profile=>profile.id===id);
 sessionStorage.setItem('woph-profile',id);
 await refreshProgress();
 await api('parent/lock',{});
 state.me.parentUnlocked=false;
 if(state.me.billingMode==='google'&&!state.me.premium&&!familyOfferSeen()){
   clearTimeout(breakTimer);
   state.familyOfferReturn='entry';
   setScreen('familyOffer');
   return;
 }
 enterChildHome();
}

function scheduleBreak(){
 clearTimeout(breakTimer);
 if(!state.profile||!state.sessionStarted||!['home','map','path','intro','game','reward','decorate'].includes(state.screen))return;
 const remaining=(state.profile.settings.minutes||15)*60000-(Date.now()-state.sessionStarted);
 breakTimer=setTimeout(()=>{
  if(dialog.open){scheduleBreak();return}
  document.querySelectorAll('dialog[open]').forEach(player=>{
   player.dispatchEvent(new Event('cancel',{cancelable:true}));
   if(player.open)player.close();
  });
  window.WophLearningProgress?.end();
  setScreen('break');
 },Math.max(remaining,1000));
}

async function startMission(id){const m=state.content.missions.find(m=>m.id===id);if(!m)return;if(locked(m)){toast(ui('Paket ini dikelola di area orang tua.','This pack is managed in the parent area.'));return}try{const res=await api('run/start',{profileId:state.profile.id,missionId:id});await resumeRun(res.run.id)}catch(e){toast(e.message)}}

async function resumeRun(id){const d=await api('run/'+id);state.run=d.run;state.runContent=d.content;state.mission=d.content.missions.find(m=>m.id===d.run.mission_id);state.attempts=0;setScreen(state.run.status==='completed'?'reward':state.run.step===0?'intro':'game')}

function intro(){const w=currentWord();return `<section class="game">${gameHeader()}<aside class="game-guide">${char(state.mission.character)}<p class="speech-bubble">${esc(state.mission.goal[language()])}</p></aside><div class="play-area"><h1>${t('Dengar, lalu bantu teman','Listen, then help a friend')}</h1><div class="stage"><div class="target-word"><span class="intro-letter">${esc(w.letter.toLowerCase())}</span>${w.phoneme?`<span class="phoneme">/${esc(w.phoneme)}/</span>`:''}</div><div class="target-word">${art(w.id)}<span class="word-label">${esc(w.word)}</span></div></div><div class="game-actions"><button class="secondary" data-action="phoneme" ${w.audioPhoneme?'':'disabled'} aria-label="${t('Dengarkan bunyi huruf','Hear the letter sound')}">${ph('ear')}${t('Bunyi','Sound')}</button>${button('word-example',t('Kata','Word'),'secondary','speaker-high')}${button('begin-game',t('Ayo bantu','Let’s help'),'primary','play')}</div><p class="speak-status" id="activity-status" role="status"></p></div></section>`}

function setStatus(message){const el=document.querySelector('#activity-status');if(el)el.textContent=message}

async function complete(proof){if(state.busy)return;state.busy=true;clearTimeout(idleTimer);try{if(state.preview){state.run.step++;state.run.status=state.run.step===state.mission.activities.length?'completed':'active'}else{const eventId=crypto.randomUUID();const result=await api('run/step',{runId:state.run.id,step:state.run.step,eventId,proof});state.run=result.run;await refreshProgress()}state.attempts=0;setScreen(state.run.status==='completed'?'reward':'game')}catch(e){setStatus(e.message);document.querySelector('.play-area')?.insertAdjacentHTML('beforeend',button('retry-save',t('Simpan lagi','Save again'),'primary'));state.pendingProof=proof}finally{state.busy=false}}

async function playText(text,audioId,after=()=>{}){

 stopAudio();const assets=state.runContent||state.content;

 if(audioId){audio=new Audio('/media/'+audioId+'.mp3');audio.onended=after;audio.onerror=()=>{setStatus(t('Suara belum dapat diputar. Coba lagi.','Audio could not play. Try again.'));after()};try{await audio.play()}catch{after()}return}

 if(window.AndroidWoph){window.wophAudioDone=after;window.AndroidWoph.speak(text,language());return}

 if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(text);u.lang=english()?'en-US':'id-ID';u.rate=.8;u.onend=u.onerror=after;speechSynthesis.speak(u)}else after();

}

function instruction(){const a=state.mission.activities[state.run.step];return a.engine==='trace'?t(`Mulai dari titik kuning. Telusuri huruf ${a.letter}.` ,`Start at the yellow dot. Trace ${a.letter}.`):a.engine==='match'?t(`Antarkan ${currentWord().word} ke tempatnya.`,`Bring the ${currentWord().word} to its place.`):t(`Dengarkan. ${currentWord().word}. Sekarang giliranmu.`,`Listen. ${currentWord().word}. Now it is your turn.`)}

function initializeGame(){const a=state.mission.activities[state.run.step];if(a.engine==='trace')initializeTrace(a);else if(a.engine==='match')initializeMatch(a);else initializeSpeech();if(a.engine!=='speak')playText(instruction(),state.mission.audioInstruction);idleTimer=setTimeout(()=>{if(a.engine==='trace')showDemo();else if(a.engine==='match')setStatus(t('Aku bantu, ya. Ketuk suara untuk contoh lagi.','I can help. Tap the speaker to hear it again.'))},(state.content.config.idleHintSeconds||8)*1000)}

function sample(points){let out=[points[0]];for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);for(let i=1;i<=n;i++)out.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])}return out}

function initializeTrace(a){

 const board=document.querySelector('#trace-board'),cursor=document.querySelector('#trace-start'),number=document.querySelector('#trace-number'),current=document.querySelector('#trace-current');let stroke=0,index=0,down=false;const samples=a.strokes.map(sample);const memoryKey='woph-trace-'+state.run.id+'-'+state.run.step;

 let memory;try{memory=JSON.parse(sessionStorage.getItem(memoryKey))}catch{}if(memory&&memory.stroke<a.strokes.length){stroke=memory.stroke;index=Math.min(memory.index||0,samples[stroke].length-1);for(let n=0;n<stroke;n++)document.querySelector('#trace-completed').insertAdjacentHTML('beforeend',`<path class="trace-done" d="${pathD(a.strokes[n])}"/>`)}

 const update=()=>{const point=samples[stroke][index];cursor.setAttribute('cx',point[0]);cursor.setAttribute('cy',point[1]);number.setAttribute('x',point[0]);number.setAttribute('y',point[1]+4);number.textContent=stroke+1;current.setAttribute('d',pathD(samples[stroke].slice(0,index+1)));sessionStorage.setItem(memoryKey,JSON.stringify({stroke,index}))};update();

 function position(e){const matrix=board.getScreenCTM();if(!matrix)return [0,0];const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());return [p.x,p.y]}

 function advance(e){if(!down||stroke>=samples.length)return;const p=position(e),points=samples[stroke];let moved=false;

  while(index<points.length-1&&Math.hypot(p[0]-points[index][0],p[1]-points[index][1])<=a.tolerance){index++;moved=true;if(Math.hypot(p[0]-points[index][0],p[1]-points[index][1])>a.tolerance)break}

  if(moved)update();if(index===points.length-1&&Math.hypot(p[0]-points[index][0],p[1]-points[index][1])<a.tolerance){document.querySelector('#trace-completed').insertAdjacentHTML('beforeend',`<path class="trace-done" d="${pathD(a.strokes[stroke])}"/>`);stroke++;index=0;down=false;

    if(stroke===samples.length){sessionStorage.removeItem(memoryKey);cursor.style.display=number.style.display='none';setStatus(t('Tandanya siap!','The sign is ready!'));complete({strokes:a.strokes.length,coverage:1})}else{setStatus(t('Bagus. Mulai lagi dari titik kuning.','Great. Start again at the yellow dot.'));update()}

  }

 }

 board.onpointerdown=e=>{e.preventDefault();board.setPointerCapture(e.pointerId);const p=position(e),target=samples[stroke]?.[index];if(target&&Math.hypot(p[0]-target[0],p[1]-target[1])<=a.tolerance*1.4){down=true;advance(e)}else setStatus(t('Mulai di titik kuning, ya.','Start at the yellow dot.'))};board.onpointermove=advance;board.onpointerup=board.onpointercancel=()=>{down=false};cleanup=()=>{board.onpointerdown=board.onpointermove=board.onpointerup=board.onpointercancel=null};

}

function showDemo(){const demo=document.querySelector('.trace-demo');if(!demo)return;const clone=demo.cloneNode(true);demo.replaceWith(clone);setStatus(t('Lihat gerak titiknya. Lalu coba dengan jarimu.','Watch the dot move. Then try with your finger.'));playText(t('Ikuti jalur dari titik kuning.','Follow the path from the yellow dot.'))}

function initializeMatch(a){let selected=null;const target=document.querySelector('#drop-target');

 const submit=id=>{if(id===a.target){target.classList.add('filled');setStatus(t('Sampai! Terima kasih.','Delivered! Thank you.'));complete({choice:id})}else{setStatus(t('Coba gambar yang sama dengan contoh, ya.','Try the picture that matches the example.'));state.attempts++;if(state.attempts>=2)document.querySelector(`[data-drag="${a.target}"]`)?.classList.add('picked')}};

 document.querySelectorAll('[data-drag]').forEach(el=>{let start=null,moved=false;el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];moved=false;selected=el.dataset.drag;document.querySelectorAll('.picked').forEach(b=>b.classList.remove('picked'));el.classList.add('picked')};el.onpointermove=e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];if(Math.hypot(dx,dy)>8)moved=true;el.style.transform=`translate(${dx}px,${dy}px)`;el.style.zIndex=5};el.onpointerup=e=>{if(!start)return;const r=target.getBoundingClientRect();if(moved&&e.clientX>r.left-30&&e.clientX<r.right+30&&e.clientY>r.top-30&&e.clientY<r.bottom+30)submit(el.dataset.drag);el.style.transform='';el.style.zIndex='';start=null};el.onpointercancel=()=>{start=null;el.style.transform=''};el.onclick=()=>{selected=el.dataset.drag;el.classList.add('picked')}});

 target.onclick=()=>{if(selected)submit(selected);else setStatus(t('Pilih gambarnya dahulu, ya.','Pick a picture first.'))};target.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();target.click()}};cleanup=()=>{document.querySelectorAll('[data-drag]').forEach(e=>{e.onpointerdown=e.onpointermove=e.onpointerup=e.onpointercancel=e.onclick=null})};

}

function initializeSpeech(){state.speech='example';state.speechClose=0;const mic=document.querySelector('[data-action="record"]');mic.disabled=true;playExample();cleanup=()=>{window.AndroidWoph?.stopListening();window.wophSpeech=null}}

function playExample(){const w=currentWord(),mic=document.querySelector('[data-action="record"]');if(mic)mic.disabled=true;state.speech='example';setStatus(t('Wopi mencontohkan. Dengarkan dulu.','Wopi is showing you. Listen first.'));playText(w.word,w.audioWord,()=>{if(state.screen!=='game')return;state.speech='ready';if(mic)mic.disabled=false;setStatus(t('Sekarang giliranmu. Ketuk tombol, lalu ucapkan katanya.','Your turn. Tap the button, then say the word.'))})}

function fallback(reason){state.speech='fallback';setStatus(reason||t('Kita bisa bantu dengan gambar.','We can help with pictures.'));const a=state.mission.activities.find(a=>a.engine==='match');document.querySelector('#fallback').innerHTML=`<div class="picture-fallback">${missionChoiceOrder(a).map(id=>`<button data-speech-choice="${id}" aria-label="${esc(wordById(id,state.runContent).word)}">${art(id)}</button>`).join('')}</div>`;document.querySelector('[data-action="record"]')?.classList.remove('listening')}

function record(){if(state.speech==='example'||state.speech==='listening')return;stopAudio();

 if(!state.profile.settings.microphone){fallback(t('Mikrofon belum diizinkan orang tua. Pilih gambar yang sama, yuk.','Microphone is off in parent settings. Choose the matching picture.'));return}

 if(!window.AndroidWoph){fallback(t('Pengenalan suara lokal tersedia di APK Android. Untuk browser ini, pilih gambarnya.','On-device recognition is available in the Android APK. Choose the picture in this browser.'));return}

 state.speech='listening';setStatus(t('Aku mendengarkan…','I’m listening…'));document.querySelector('[data-action="record"]').classList.add('listening');window.wophSpeech=payload=>{

   document.querySelector('[data-action="record"]')?.classList.remove('listening');state.speech='ready';

   if(payload.status==='processing'){state.speech='processing';setStatus(t('Sebentar, aku mendengarkan katanya…','One moment, I’m checking the word…'));return}

   if(payload.status==='result'){

      // Child-tolerant judging (speech-judge.js). Older APKs send only `text`; newer ones send up to five `alternatives`.
      const w=currentWord(),alternatives=Array.isArray(payload.alternatives)&&payload.alternatives.length?payload.alternatives:[payload.text||''];
      const v=window.WophSpeechJudge.judge(w.word,alternatives,language(),payload.voiced===true);
      if(v.accepted||(v.tier==='close'&&++state.speechClose>=2)){setStatus(v.tier==='great'?t('Wah, jelas sekali!','Wow, crystal clear!'):v.tier==='good'?t('Hebat! Wopi dengar kamu!','Great! I heard you!'):t('Berani mencoba! Kamu makin pintar!','Brave try! You’re getting there!'));complete({mode:'word-recognized',speech:{tier:v.tier,score:Math.round(v.score*100)}});return}

      state.attempts++;if(state.attempts>=3)fallback(t('Kita bantu lewat gambar, yuk.','Let’s help with pictures.'));else{setStatus(v.tier==='close'?t('Hampir! Dengarkan sekali lagi, ya.','So close! Listen once more.'):t('Hmm, ayo dengarkan lalu coba lagi!','Hmm, listen and try that word again!'));playText(w.word,w.audioWord)}

   }else if((payload.status==='noinput'||payload.status==='unreadable')&&state.attempts<2){state.attempts++;setStatus(payload.status==='noinput'?t('Wopi belum dengar. Coba suara yang lebih keras!','I didn’t hear you. Try a big voice!'):t('Hmm, ayo coba sekali lagi!','Hmm, let’s try once more!'))

   }else{const messages={denied:t('Izin mikrofon ditolak. Kita gunakan gambar.','Microphone permission was denied. Let’s use pictures.'),unavailable:t('Pengenalan lokal belum tersedia. Kita gunakan gambar.','On-device recognition is unavailable. Let’s use pictures.'),noise:t('Suasananya cukup ramai. Kita gunakan gambar atau coba di tempat tenang.','It sounds noisy. Use pictures or try somewhere quiet.'),network:t('Layanan suara terputus. Kita gunakan gambar.','Voice service interrupted. Let’s use pictures.'),noinput:t('Aku belum mendengar suara. Coba lagi atau pilih gambar.','I haven’t heard a voice. Try again or choose a picture.')};state.attempts++;fallback(messages[payload.status]||t('Suara belum terbaca. Kita gunakan gambar.','I couldn’t read the sound. Let’s use pictures.'))}

 };const target=currentWord().word;try{window.AndroidWoph.listen(language(),target)}catch(e){window.AndroidWoph.listen(language())} // Older APKs only expose listen(language).

}

function initializeDecoration(){let selected=null;const garden=document.querySelector('#decorate-garden');const save=async(id,x,y)=>{try{await api('decorate',{profileId:state.profile.id,itemId:id,x,y});await refreshProgress();setScreen('decorate')}catch(e){toast(e.message)}};

 document.querySelectorAll('[data-inventory]').forEach(b=>b.onclick=()=>{selected=b.dataset.inventory;document.querySelectorAll('[data-inventory]').forEach(e=>e.classList.remove('selected'));b.classList.add('selected')});

 garden.onclick=e=>{if(!selected||e.target.closest('[data-item]'))return;const r=garden.getBoundingClientRect();save(selected,Math.max(.08,Math.min(.92,(e.clientX-r.left)/r.width)),Math.max(.12,Math.min(.88,(e.clientY-r.top)/r.height)))};

 document.querySelectorAll('[data-item]').forEach(el=>{let down=false;el.onpointerdown=e=>{down=true;el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(!down)return;const r=garden.getBoundingClientRect();el.style.left=Math.max(8,Math.min(92,(e.clientX-r.left)/r.width*100))+'%';el.style.top=Math.max(12,Math.min(88,(e.clientY-r.top)/r.height*100))+'%'};el.onpointerup=()=>{if(!down)return;down=false;save(el.dataset.item,parseFloat(el.style.left)/100,parseFloat(el.style.top)/100)};el.onpointercancel=()=>{down=false}});

}

// Parent gate: one multiplication question, no password. The question comes
// from the server and the answer is checked there, which opens the parent
// session for 5 minutes. Destructive actions still ask for the password.
const gateWordsId=['','','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan'];
const gateWordsEn=['','','two','three','four','five','six','seven','eight','nine'];
function gateQuestion(a,b){return ui(`${gateWordsId[a]} kali ${gateWordsId[b]}`,`${gateWordsEn[a]} times ${gateWordsEn[b]}`)}

async function mathGate(after,reason=''){
 dialog.lang=ui('id','en');
 if(dialog.querySelector('#gate-form') && dialog.open)return;
 stopAudio();
 window.AndroidWoph?.stopListening();
 dialog.innerHTML=`<form id="gate-form" class="gate-math">
   <header class="gate-heading">
     <h2 id="gate-title">${ui('Area orang tua','Parent area')}</h2>
     <button class="gate-close" type="button" data-action="close-dialog" aria-label="${ui('Tutup','Close')}">${ph('x')}</button>
   </header>
   ${reason?`<p id="gate-reason">${esc(reason)}</p>`:''}
   <p class="gate-hint">${ui('Jawab soal ini untuk masuk.','Answer this to continue.')}</p>
   <label class="gate-question" for="gate-answer" aria-live="polite">…</label>
   <input id="gate-answer" name="answer" type="text" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" enterkeyhint="go" autocomplete="off" required aria-describedby="gate-error">
   <p class="error" id="gate-error" role="alert"></p>
   <button class="primary" type="submit" disabled>${ui('Lanjut','Continue')}</button>
 </form>`;
 const form=dialog.querySelector('#gate-form');
 const submit=form.querySelector('[type=submit]');
 const label=form.querySelector('.gate-question');
 const error=form.querySelector('#gate-error');
 const answer=form.elements.answer;
 const idleLabel=submit.textContent;
 const message=err=>err.status===429?ui('Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.','Too many attempts. Wait one minute, then try again.'):
   err.status===401?ui('Sesi masuk sudah berakhir. Tutup jendela ini dan masuk kembali.','Your sign-in session has expired. Close this window and sign in again.'):
   ui('Belum bisa terhubung. Periksa internet lalu coba lagi.','Could not connect. Check your internet and try again.');
 const ask=async()=>{
   submit.disabled=true;
   try{const q=await api('parent/challenge',{});label.textContent=`${gateQuestion(q.a,q.b)} = ?`;submit.disabled=false}
   catch(err){label.textContent='';error.textContent=message(err)}
 };
 answer.addEventListener('input',()=>{answer.removeAttribute('aria-invalid');if(!submit.disabled)error.textContent=''});
 dialog.setAttribute('aria-labelledby','gate-title');
 dialog.addEventListener('close',()=>{if(dialog.contains(form))dialog.removeAttribute('aria-labelledby')},{once:true});
 if(!dialog.open)dialog.showModal();
 answer.focus();
 await ask();
 form.onsubmit=async event=>{
   event.preventDefault();
   event.stopPropagation();
   if(submit.disabled)return;
   submit.disabled=true;
   submit.textContent=ui('Memeriksa…','Checking…');
   try{
     await api('parent/unlock',{answer:answer.value.trim()});
   }catch(err){
     submit.textContent=idleLabel;
     if(err.status===403){
       answer.setAttribute('aria-invalid','true');
       answer.value='';
       await ask();
       error.textContent=ui('Belum tepat. Coba soal yang ini.','Not quite. Try this one.');
       answer.focus();
     }else{error.textContent=message(err);submit.disabled=false}
     return;
   }
   submit.textContent=idleLabel;
   state.me.parentUnlocked=true;
   try{await refreshProgress()}catch(err){toast(err.message)}
   after();
 };
}

function parentMathGate(){
 if(dialog.open)return;
 mathGate(()=>{
   const musicButton=document.querySelector('[data-music="open"]');
   // Only "Account & settings" would be offered: skip the extra menu tap.
   if(state.screen!=='break'&&!state.profile&&!musicButton){dialog.close();setScreen('parents');return}
   dialog.innerHTML=`<section class="gate-choices">
     <header class="gate-heading">
       <h2 id="gate-title">${ui('Area orang tua','Parent area')}</h2>
       <button class="gate-close" type="button" data-action="close-dialog" aria-label="${ui('Tutup','Close')}">${ph('x')}</button>
     </header>
     ${state.screen==='break'?`<button class="primary" type="button" data-gate-resume>${ui('Lanjut bermain','Resume play')}</button>`:''}
     ${state.profile?`<button class="primary" type="button" data-gate-report>${ui('Laporan belajar','Learning report')}</button>`:''}
     <button class="${state.screen==='break'?'secondary':'primary'}" type="button" data-gate-account>${ui('Akun & pengaturan','Account & settings')}</button>
     ${musicButton?`<button class="secondary" type="button" data-gate-music>${ui('Musik','Music')}</button>`:''}
   </section>`;
   const choices=dialog.querySelector('.gate-choices');
   dialog.addEventListener('close',()=>{
     if(dialog.contains(choices))dialog.removeAttribute('aria-labelledby');
   },{once:true});
   choices.querySelector('[data-gate-report]')?.addEventListener('click',()=>{
     dialog.innerHTML=`<section class="gate-report"><header class="gate-heading"><h2 id="gate-title">${esc(state.profile.nickname)}</h2><button class="gate-close" type="button" data-action="close-dialog" aria-label="${ui('Tutup','Close')}">${ph('x')}</button></header>${WophDiscovery.reportMarkup({profileId:'profile:'+state.profile.id,language:state.profile.settings.language,uiLanguage:ui('id','en')})}</section>`;
     dialog.querySelector('.gate-close').focus();
   });
   choices.querySelector('[data-gate-account]').onclick=()=>{dialog.close();if(state.me?.parentUnlocked)setScreen('parents');else parentGate()};
   choices.querySelector('[data-gate-music]')?.addEventListener('click',()=>{
     dialog.close();
     musicButton.click();
   });
   choices.querySelector('[data-gate-resume]')?.addEventListener('click',()=>{
     dialog.close();
     state.sessionStarted=Date.now();
     setScreen('home');
   });
   choices.querySelector('[data-gate-account]').focus();
 });
}

async function parentGate(after=()=>setScreen('parents'),reason=''){
 return mathGate(()=>{dialog.close();after()},reason);
}

async function deleteData(account){dialog.innerHTML=`<h2>${ui('Konfirmasi penghapusan','Confirm deletion')}</h2><p>${ui('Data progres, inventaris, dekorasi, dan data terkait dalam backup akun akan dihapus permanen.','Progress, inventory, decorations and related data in your account backup will be permanently deleted.')}</p><form id="delete-form"><input name="password" type="password" required autocomplete="current-password" aria-label="${ui('Kata sandi','Password')}"><p id="delete-error" class="error"></p><div class="row"><button class="primary" type="submit">${ui('Hapus permanen','Delete permanently')}</button><button class="secondary" type="button" data-action="close-dialog">${ui('Batal','Cancel')}</button></div></form>`;dialog.showModal();document.querySelector('#delete-form').onsubmit=async e=>{e.preventDefault();try{await api(account?'account/delete':'profile/delete',{profileId:state.profile?.id,password:new FormData(e.target).get('password')});window.WophLearningProgress?.removeProfiles((account?state.me.profiles:[state.profile]).filter(Boolean).map(p=>'profile:'+p.id));sessionStorage.removeItem('woph-profile');dialog.close();state.profile=null;await load()}catch(err){document.querySelector('#delete-error').textContent=err.message}}}

document.addEventListener('submit',async e=>{
 if(e.target.id==='tester-access-form'){
  e.preventDefault();
  const form=e.target,submit=form.querySelector('button'),status=form.querySelector('[role="status"]');
  if(submit.disabled)return;
  submit.disabled=true;
  try{
   const result=await api('tester-access/redeem',{code:form.elements.code.value.trim()});
   state.me.premium=Boolean(result.premiumUntil);
   state.me.premiumUntil=result.premiumUntil;
   render();
   toast(ui('Akses Premium penguji aktif.','Tester Premium access is active.'));
  }catch(error){
   status.textContent=error.status===400?ui('Kode salah, sudah dipakai, atau kedaluwarsa.','The code is invalid, already used, or expired.'):error.message;
   submit.disabled=false;
  }
  return;
 }


 if(!['auth-form','settings-form','welcome-profile-form','parent-consent-form','revoke-consent-form'].includes(e.target.id))return;e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const settingsError=e.target.querySelector('.parent-settings-error');if(settingsError)settingsError.textContent='';const submit=e.target.querySelector('[type="submit"]');if(submit.disabled)return;submit.disabled=true;

 try{if(['parent-consent-form','revoke-consent-form'].includes(e.target.id)){if(e.target.id==='parent-consent-form')await api('parent/consent',{noticeVersion:state.consentInfo.noticeVersion,accepted:d.guardian==='on'});else{await api('parent/unlock',{password:d.password});await api('parent/consent/revoke',{password:d.password,confirmDelete:d.confirmDelete==='on'})}const url=new URL(location.href);url.searchParams.delete('parent-privacy');history.replaceState(null,'',url.pathname+url.search);await load();return}if(e.target.id==='welcome-profile-form'){const result=await api('profiles',{...state.onboard,nickname:d.nickname});sessionStorage.removeItem('woph-pending-welcome');state.pendingWelcome=false;state.me=await api('me');await chooseProfile(result.id);return}if(e.target.id==='auth-form'){if(state.authMode==='forgot'){await api('password/forgot',d);document.querySelector('#auth-message').textContent='Jika email tersebut terdaftar, tautan pemulihan akan dikirim. Periksa kotak masuk dan spam.';return}

 if(!['forgot','reset'].includes(state.authMode)&&state.authStep===0){state.authEmail=String(d.email||'').trim();state.authStep=1;render();return}

 if(!['forgot','reset'].includes(state.authMode))d.email=state.authEmail;

 if(state.authMode==='reset'){d.token=new URLSearchParams(location.search).get('reset');await api('password/reset',d);history.replaceState(null,'','/');state.authMode='login';render();document.querySelector('#auth-message').textContent='Kata sandi diperbarui. Silakan masuk kembali.';return}

 await api(state.authMode==='register'?'register':'login',d);await load();}else{await api('settings',{profileId:state.profile.id,...d,minutes:Number(d.minutes),microphone:d.microphone==='true'});state.me=await api('me');state.profile=state.me.profiles.find(p=>p.id===state.profile.id);await refreshProgress();state.sessionStarted=Date.now();render();
 const settingsPanel=document.querySelector('#child-settings');
 if(settingsPanel){
  settingsPanel.open=true;
  settingsPanel.querySelector('.parent-settings-status').textContent=ui('Pengaturan tersimpan.','Settings saved.');
  settingsPanel.querySelector('button[type="submit"]').focus({preventScroll:true});
  settingsPanel.querySelector('.parent-settings-status').scrollIntoView({block:'nearest'});
 }
 scheduleBreak()}}catch(err){
 if(err.status===403&&err.message==='Parent gate required'&&['welcome-profile-form','settings-form'].includes(e.target.id)){
  state.me.parentUnlocked=false;
  const reason=ui('Sesi orang tua perlu dikonfirmasi kembali. Isianmu tetap tersimpan di layar. Jawab soal orang tua untuk melanjutkan penyimpanan.','Please confirm your parent session again. Your entries are still here. Answer the parent question to continue saving.');
  const message=ui('Konfirmasi sesi orang tua, lalu penyimpanan akan dilanjutkan. Jika ditutup, tekan Simpan lagi untuk melanjutkan.','Confirm your parent session to continue saving. If you close this prompt, press Save again to continue.');
  if(e.target.id==='welcome-profile-form')document.querySelector('#profile-error').textContent=message;
  else toast(message);
  const form=e.target;
  await parentGate(()=>{if(form.isConnected)form.requestSubmit()},reason);
  return;
 }
 if(e.target.id==='settings-form')document.querySelector('.parent-settings-error').textContent=err.message;else if(e.target.id==='auth-form')document.querySelector('#form-error').textContent=err.message;else if(e.target.id==='welcome-profile-form')document.querySelector('#profile-error').textContent=err.message;else if(['parent-consent-form','revoke-consent-form'].includes(e.target.id))document.querySelector('#consent-error').textContent=err.message;else toast(err.message)}finally{submit.disabled=false}

});

document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;

 if(b.dataset.parentSection==='family-plans'){await showFamilyPlans();return}
 if(b.dataset.parentSection){const section=root.querySelector('#'+b.dataset.parentSection);if(section){if(section.tagName==='DETAILS')section.open=true;section.scrollIntoView({block:'start',behavior:'auto'});const target=section.querySelector('summary,h2');if(target){target.tabIndex=-1;target.focus({preventScroll:true})}}return}

 if(b.dataset.tab){state.tab=b.dataset.tab;setScreen('home');return}

 if(b.dataset.onboardValue){const q=questions[state.onboard.step];state.onboard[q.key]=b.dataset.onboardValue;render();return}

 if(b.dataset.profile){await chooseProfile(b.dataset.profile);return}

 if(b.dataset.parentProfile){state.profile=state.me.profiles.find(p=>p.id===b.dataset.parentProfile);sessionStorage.setItem('woph-profile',state.profile.id);await refreshProgress();render();return}

 if(b.dataset.mission){await startMission(b.dataset.mission);return}

 if(b.dataset.world){state.world=b.dataset.world;setScreen('path');return}

 if(b.dataset.speechChoice){if(b.dataset.speechChoice===currentWord().id)await complete({mode:'picture-fallback'});else setStatus(t('Pilih gambar yang sama dengan contoh, ya.','Choose the picture that matches the example.'));return}

 try{switch(b.dataset.action){

 case'auth-back':if(state.authStep===1){state.authStep=0;render()}else if(state.authMode==='register'||state.authMode==='login')setScreen('welcome');else{state.authMode='login';state.authStep=0;render()}break;

 case'auth-edit-email':state.authStep=0;render();break;

 case'consent-language':state.consentLanguage=(state.consentLanguage||state.profile?.settings.uiLanguage||state.onboard.uiLanguage||'en')==='id'?'en':'id';render();break;

 case'parent-privacy':state.consentInfo=await api('parent/consent/status');setScreen('parentConsent');break;

 case'consent-back':{const url=new URL(location.href);url.searchParams.delete('parent-privacy');history.replaceState(null,'',url.pathname+url.search);await load();break}

 case'consent-account-delete':await deleteData(true);break;

 case'verification-check':await load();break;

 case'verification-send':try{await api('email/verification/request',{});document.querySelector('#verification-status').textContent=ui('Email dikirim. Periksa kotak masuk dan spam.','Email sent. Check your inbox and spam.')}catch(error){document.querySelector('#verification-status').textContent=error.message}break;

 case'auth-forgot':state.authMode='forgot';render();break;

 case'toggle-password':{const input=b.closest('form').elements.password;const show=input.type==='password';input.type=show?'text':'password';b.textContent=show?ui('Sembunyikan','Hide'):ui('Lihat','Show');b.setAttribute('aria-pressed',String(show));b.setAttribute('aria-label',show?ui('Sembunyikan kata sandi','Hide password'):ui('Tampilkan kata sandi','Show password'));break}

 case'existing-profile':sessionStorage.removeItem('woph-pending-welcome');state.pendingWelcome=false;setScreen('profiles');break;

 case'reload':await load();break;case'auth-switch':state.authStep=0;state.authMode=state.authMode==='register'?'login':'register';render();break;

 case'onboard-back':state.onboard.step--;render();break;

 case'onboard-next':if(state.onboard.step===0){state.onboard.nickname=document.querySelector('#nickname').value.trim();if(!state.onboard.nickname){toast(ui('Isi nama panggilan dahulu.','Enter a nickname first.'));return}}if(state.onboard.step<questions.length-1){state.onboard.step++;render()}else{const result=await api('profiles',state.onboard);state.me=await api('me');await chooseProfile(result.id)}break;

 case'home':if(state.screen==='parents'){await api('parent/lock',{});state.me.parentUnlocked=false}if(!state.profile){setScreen(state.me?'profiles':'auth');break}await refreshProgress();setScreen('home');break;

 case'profiles':if(state.me)setScreen('profiles');break;

 case'add-profile':state.setupProfileId=null;if(state.me.profiles.length>=3){toast(ui('Maksimal 3 profil anak per akun.','Up to 3 child profiles per account.'));break}await parentGate(()=>{state.onboard.step=0;state.onboard.nickname='';setScreen('welcome')});break;

 case'review-child-setup':state.setupProfileId=state.profile.id;setScreen('welcome');break;
 case'new-profile-unlocked':state.setupProfileId=null;if(state.me.profiles.length>=3){toast(ui('Maksimal 3 profil anak per akun.','Up to 3 child profiles per account.'));break}state.onboard.step=0;state.onboard.nickname='';setScreen('welcome');break;

 case'continue':state.world=nextMission().world;setScreen('path');break;

 case'map':setScreen('map');break;

 case'parents':if(state.me)parentMathGate();break;
 case'restore-progress':if(state.me)await parentGate();break;
 case'tester-access':if(state.me?.testerAccessEnabled)await parentGate(()=>{setScreen('parents');root.querySelector('#tester-access-form input')?.focus()});break;

 case'leave-game':await refreshProgress();setScreen('path');break;

 case'replay':playText(instruction(),state.mission.audioInstruction);break;

 case'demo':showDemo();break;

 case'begin-game':setScreen('game');break;

 case'word-example':playText(currentWord().word,currentWord().audioWord);break;

 case'phoneme':if(currentWord().audioPhoneme)playText('',currentWord().audioPhoneme);break;

 case'listen-example':playExample();break;

 case'record':record();break;

 case'retry-save':b.remove();await complete(state.pendingProof);break;

 case'decorate':await refreshProgress();setScreen('decorate');break;

 case'family-offer-plans':await showFamilyPlans();break;

 case'family-offer-continue':continueFromFamilyOffer();break;

 case'close-dialog':dialog.close();break;

 case'billing-refresh':requestBillingCatalog();break;

 case'subscribe-plan':{
  if(!billingSupported())break;
  if(!state.me.parentUnlocked){await parentGate(()=>root.querySelector('[data-action=subscribe-plan]')?.click());break}
  const billing=billingState();
  if(billing.busy)break;
  const offer=billing.offers.find(item=>item.offerToken===billing.selectedToken)||WophPremiumAccess.defaultOffer(billing.offers);
  if(!offer){billing.message=ui('Pilih paket yang ingin digunakan.','Choose the plan you want.');refreshBillingPanel();break}
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(state.me.id));
  const binding=[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
  beginBillingOperation('purchase');
  billing.message=ui('Lanjutkan konfirmasi di Google Play.','Continue confirmation in Google Play.');
  refreshBillingPanel();
  window.AndroidWoph.purchasePlan(WophPremiumAccess.productId,offer.basePlanId,offer.offerToken,binding);
  break;
 }

 case'subscribe':{if(!window.AndroidWoph||state.me.billingMode!=='google'){toast('Google Play is not configured.');break}const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(state.me.id));const binding=[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');window.AndroidWoph.purchase(state.content.config.productId,binding);break}

 case'manage-subscription':if(window.AndroidWoph)window.AndroidWoph.manageSubscription();else toast(ui('Kelola melalui Google Play di perangkat Android.','Manage through Google Play on Android.'));break;

 case'restore':if(window.AndroidWoph&&state.me.billingMode==='google'){if(billingSupported()){if(billingState().busy)break;const billing=beginBillingOperation('restore');billing.message=ui('Memeriksa pembelian Google Play…','Checking Google Play purchases…');refreshBillingPanel()}try{window.AndroidWoph.restorePurchases()}catch{const billing=billingState();finishBillingOperation(billing);billing.message=ui('Google Play belum tersambung. Coba pulihkan kembali.','Google Play is not connected. Try restoring again.');refreshBillingPanel()}}else toast(ui('Pemulihan Google Play belum dikonfigurasi pada build ini.','Google Play restore is not configured in this build.'));break;

 case'delete-profile':await deleteData(false);break;case'delete-account':await deleteData(true);break;

 case'logout':await api('logout',{});state.profile=null;sessionStorage.removeItem('woph-profile');await load();break;

 }}catch(err){toast(err.message)}

});

addEventListener('offline',()=>toast(ui('Koneksi terputus. Selesaikan gerakan, lalu coba simpan lagi.','Connection lost. Finish the gesture, then try saving again.')));

document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();window.AndroidWoph?.stopListening()}});

addEventListener('pagehide',closeActivity);

const billingMessages={
 'store-unavailable':['Google Play belum tersambung. Coba muat ulang.','Google Play is not connected. Try reloading.'],
 'offers-unavailable':['Penawaran belum tersedia. Coba muat ulang.','Offers are unavailable. Try reloading.'],
 'product-unavailable':['Paket WOPH belum tersedia di Google Play.','The WOPH plan is not available in Google Play.'],
 'choose-offer':['Pilih paket sebelum melanjutkan.','Choose a plan before continuing.'],
 'offer-changed':['Penawaran berubah. Muat ulang dan pilih kembali.','The offer changed. Reload and choose again.'],
 'purchase-canceled':['Pembelian dibatalkan.','Purchase canceled.'],
 'purchase-pending':['Pembayaran masih diproses Google Play. Premium tersedia setelah pembayaran dikonfirmasi.','Google Play is processing the payment. Premium becomes available after payment is confirmed.'],
 'purchase-unavailable':['Pembelian belum selesai. Periksa Google Play dan coba kembali.','The purchase did not finish. Check Google Play and try again.'],
 'restore-unavailable':['Pemulihan belum berhasil. Coba kembali.','Restore did not finish. Please try again.'],
 'restore-empty':['Tidak ada langganan pada akun Google Play ini.','No subscriptions were found on this Google Play account.'],
 'acknowledgement-unavailable':['Konfirmasi pembelian belum selesai. Pulihkan pembelian untuk mencoba kembali.','Purchase confirmation did not finish. Restore purchases to retry.']
};

async function verifyNativePurchase(result,retryParent=true){
 const billing=billingState();
 const accountId=state.me.id;
 try{
  await api('billing/verify',{purchaseToken:result.purchaseToken});
  if(state.me?.id!==accountId)return;
  const me=await api('me');
  if(state.me?.id!==accountId||me.id!==accountId)return;
  state.me=me;
  if(state.me.premium)window.AndroidWoph?.acknowledgePurchase(result.purchaseToken);
  const restored=billing.operation==='restore';
  finishBillingOperation(billing);
  billing.message=state.me.premium?(restored?ui('Pembelian berhasil dipulihkan. Premium aktif untuk keluarga ini.','Purchases restored. Premium is active for this family.'):ui('Premium aktif untuk keluarga ini.','Premium is active for this family.')):ui('Status langganan diperbarui.','Subscription status updated.');
  refreshBillingPanel();
 }catch(error){
  if(state.me?.id!==accountId)return;
  finishBillingOperation(billing);
  billing.message=error.status===403&&error.message!=='Parent gate required'?ui('Pembelian belum dapat ditautkan ke akun ini. Hubungi bantuan WOPH; jangan membeli ulang.','This purchase could not be linked to this account. Contact WOPH support; do not buy again.'):ui('Verifikasi belum selesai. Coba Pulihkan pembelian lagi; jangan membeli ulang.','Verification did not finish. Try Restore purchases again; do not buy again.');
  refreshBillingPanel();
  if(error.status===403&&error.message==='Parent gate required'&&retryParent)parentGate(()=>verifyNativePurchase(result,false),ui('Jawab soal orang tua untuk menyelesaikan pembelian.','Answer the parent question to finish the purchase.'));
 }
}

window.wophNativeBilling=async result=>{
 if(!state.me||!result)return;
 const billing=billingState();
 if(result.type==='catalog'){
  clearTimeout(state.billingCatalogTimer);
  billing.loading=false;
  billing.loaded=true;
  billing.offers=(result.productId===WophPremiumAccess.productId&&Array.isArray(result.offers)?result.offers:[])
   .filter(offer=>['monthly','six-months','annual'].includes(offer.basePlanId)&&typeof offer.offerToken==='string'&&offer.offerToken&&Array.isArray(offer.phases)&&offer.phases.length);
  // Pre-select the best-value plan (annual, with a free trial when eligible).
  if(!billing.offers.some(offer=>offer.offerToken===billing.selectedToken))billing.selectedToken=WophPremiumAccess.defaultOffer(billing.offers)?.offerToken||'';
  billing.message=billing.offers.length?'':ui('Belum ada penawaran yang tersedia untuk akun ini.','No offers are available for this account yet.');
  refreshBillingPanel();
  return;
 }
 if(result.purchaseToken){await verifyNativePurchase(result);return}
 clearTimeout(state.billingCatalogTimer);
 billing.loading=false;
 finishBillingOperation(billing);
 const message=billingMessages[result.code];
 billing.message=message?ui(...message):result.error||ui('Google Play belum dapat menyelesaikan permintaan. Coba kembali.','Google Play could not complete the request. Try again.');
 if(document.querySelector('#google-billing-panel'))refreshBillingPanel();else toast(billing.message);
};


async function initialize(){

 try{const incoming=location.hash.startsWith('#welcome=')?JSON.parse(decodeURIComponent(location.hash.slice(9))):null;if(incoming){sessionStorage.setItem('woph-pending-welcome',JSON.stringify(incoming));history.replaceState(null,'',location.pathname+location.search)}const saved=JSON.parse(sessionStorage.getItem('woph-pending-welcome')||'null');if(saved){Object.assign(state.onboard,saved);state.pendingWelcome=true}}catch{}

 const authParams=new URLSearchParams(location.search);

 if(authParams.has('forgot')){state.authMode='forgot';setScreen('auth');return}

 if(authParams.has('reset')){state.authMode='reset';setScreen('auth');return}

 if(authParams.get('design')==='family-offer'){state.onboard.uiLanguage=authParams.get('lang')==='en'?'en':'id';setScreen('familyOffer');return}

 if(authParams.get('design')==='auth'){state.authMode='register';setScreen('auth');return}

if(location.pathname==='/preview.html'){try{const data=await api('admin/content');state.preview=true;state.content=state.runContent=data.data;state.version=data.version;const id=new URLSearchParams(location.search).get('mission');state.mission=data.data.missions.find(m=>m.id===id)||data.data.missions[0];state.run={id:'preview-'+state.mission.id,step:0,status:'active'};state.profile={id:'preview',nickname:'Preview',settings:{language:state.mission.language,uiLanguage:'en',microphone:false,minutes:60}};state.me={profiles:[],premium:true};state.progress={runs:[],inventory:[],decorations:[]};setScreen('game')}catch(e){root.innerHTML=`<p class="notice">${esc(e.message)}</p>`}}else load()}

initialize();

function publishReview(){if(parent===window)return;parent.postMessage({type:'woph-review',screen:state.screen,trace:(()=>{const b=document.querySelector('#trace-board');if(!b)return null;const r=b.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})(),width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,images:[...document.images].map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0})),controls:[...document.querySelectorAll('button')].map(b=>({name:b.getAttribute('aria-label')||b.textContent.trim(),width:Math.round(b.getBoundingClientRect().width),height:Math.round(b.getBoundingClientRect().height)})),language:language()},location.origin)}

new MutationObserver(()=>requestAnimationFrame(publishReview)).observe(root,{subtree:true,childList:true});addEventListener('resize',publishReview);document.fonts.ready.then(publishReview);


