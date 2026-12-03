/* Parent preferences. No placement test or content lock. */

window.WophWelcome={mount(target,options={}){

 const base=options.assetBase||'assets/';let uiLanguage=options.uiLanguage==='id'?'id':'en';const t=(id,en)=>uiLanguage==='id'?id:en;

 const data={age:null,gender:null,nickname:'',interests:[],letterFamiliarity:null,emotions:null,language:uiLanguage,...(options.initial||{})};let step=0,fullSetup=false,greeted=!!options.initial||!!options.previewOnly;const essentials=[0,2,7,8];

 const icons={...(window.PHOSPHOR||(typeof PHOSPHOR!=='undefined'?PHOSPHOR:{})),...(window.WOPH_WELCOME_ICONS||{})};

 const symbol=name=>icons[name]||'';

 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

 const steps=[

  {key:'age',title:'Berapa usia<br>si kecil?',caption:'Pilih usia untuk melanjutkan.',choices:['2','3','4','5','6','7+'].map(n=>({value:n,label:n,aria:n==='7+'?'7 tahun atau lebih':n+' tahun'}))},

  {key:'gender',title:'Jenis kelamin<br>si kecil?',caption:'Opsional. Pilihan ini tidak membatasi permainan.',optional:true,choices:[{value:'girl',label:'Perempuan'},{value:'boy',label:'Laki-laki'}]},

  {key:'nickname',title:'Siapa nama<br>panggilannya?',caption:'Cukup nama panggilan, bukan nama lengkap.',optional:false,type:'input'},

  {key:'interests',title:()=>`Aktivitas apa yang<br>${escape(data.nickname.trim()||'si kecil')} sukai?`,caption:'Boleh pilih lebih dari satu.',optional:true,multiple:true,choices:[{value:'logic',label:'Logika',icon:'brain',tone:'mint'},{value:'reading',label:'Membaca',icon:'book-open',tone:'peach'},{value:'drawing',label:'Menggambar',icon:'paint-brush',tone:'sky'},{value:'puzzles',label:'Puzzle',icon:'puzzle-piece',tone:'purple'},{value:'stories',label:'Permainan cerita',icon:'bird',tone:'peach'},{value:'quests',label:'Petualangan',icon:'flashlight',tone:'sky'}]},

  {key:'letterFamiliarity',title:()=>`Apakah ${escape(data.nickname.trim()||'si kecil')}<br>sudah mengenal huruf?`,caption:'Jawaban orang tua, bukan tes.',optional:true,choices:[{value:'reading',label:'Sudah bisa membaca'},{value:'most',label:'Mengenali sebagian besar huruf'},{value:'some',label:'Mengenali beberapa huruf'},{value:'not-yet',label:'Belum mengenal huruf'}]},

  {key:'emotions',title:()=>`Apakah ${escape(data.nickname.trim()||'si kecil')} mengenali<br>dan menyebut emosi?`,caption:'Jawaban orang tua, bukan tes.',optional:true,choices:[{value:'independent',label:'Ya, mudah mengenali dan menyebut emosi'},{value:'with-help',label:'Ya, tetapi kadang masih perlu bantuan'},{value:'learning',label:'Belum, masih belajar mengenalinya'}]},

  {key:'profile',type:'summary',title:'Petualangan kecil,<br>penemuan besar!',caption:'Sedikit demi sedikit, sambil bermain.'},

  {key:'language',title:'Bahasa apa untuk<br>bermain?',caption:'Pilih bahasa untuk permainan. Bisa diubah di area orang tua.',choices:[{value:'id',label:'Bahasa Indonesia',mark:'Aa'},{value:'en',label:'English',mark:'Ab'}]},

  {key:'account',type:'account',title:'Satu akun orang tua,<br>profil anak terpisah',caption:'Gunakan email orang tua.'}

 ];

 const englishSteps=[

 {title:'How old is<br>your little one?',caption:'Choose an age to continue.'},

 {title:'Your child’s<br>gender?',caption:'Optional. Every game is open to everyone.',labels:['Girl','Boy']},

 {title:'What is their<br>nickname?',caption:'A nickname is enough. No full name needed.'},

 {title:()=>`What does<br>${escape(data.nickname.trim()||'your little one')} enjoy?`,caption:'Choose as many as you like.',labels:['Logic','Reading','Drawing','Puzzles','Story games','Adventures']},

 {title:()=>`Does ${escape(data.nickname.trim()||'your little one')}<br>know any letters?`,caption:'A parent’s observation, not a test.',labels:['Already reading','Knows most letters','Knows a few letters','Just getting started']},

 {title:()=>`Does ${escape(data.nickname.trim()||'your little one')} recognize<br>and name feelings?`,caption:'A parent’s observation, not a test.',labels:['Recognizes and names feelings','Sometimes needs a little help','Still discovering feelings']},

 {title:'Little adventures.<br>Big discoveries!',caption:'Learning through little moments of play.'},

 {title:'Which language<br>shall we explore?',caption:'Choose the language for games. You can change it in the parent area.',labels:['Bahasa Indonesia','English']},

 {title:'One parent account,<br>separate child profiles',caption:'Use a grown-up’s email address.'}

 ];

 function pageAt(i){const page=steps[i];if(options.previewOnly&&i===8)return {...page,title:uiLanguage==='id'?'Siap bermain<br>bersama Wopi!':'Ready to play<br>with Wopi!',caption:''};if(uiLanguage==='id')return page;const en=englishSteps[i];return {...page,...en,choices:page.choices?.map((c,j)=>({...c,label:en.labels?.[j]||c.label,aria:page.key==='age'?(c.value==='7+'?'7 years or older':c.value+' years old'):en.labels?.[j]||c.label}))}}

 const mark=()=>`<span class="welcome-selected" aria-hidden="true">${symbol('check')}</span>`;

 const active=(page,value)=>page.multiple?data[page.key].includes(value):data[page.key]===value;

 const hasAnswer=page=>['summary','account'].includes(page.type)?true:page.multiple?data[page.key].length>0:page.type==='input'?data.nickname.trim().length>0:data[page.key]!==null;

 function caption(){return step===0&&data.age?t('Permainan huruf dasar gratis. Paket keluarga membuka lebih banyak.','Starter letter games are free. The family pack opens more.'):pageAt(step).caption}

 function content(page){

  if(page.type==='account'&&options.previewOnly)return `<div class="welcome-account-art"><span class="welcome-account-halo"></span><img src="${base}wopi-professor-v1.webp" alt="Wopi"></div><p class="welcome-account-copy">${t('Ini pratinjau lokal. Akun orang tua belum tersedia di versi ini.','This is a local preview. Parent accounts are not available in this build.')}</p><div class="welcome-account-options"><button class="welcome-next" data-welcome="later">${t('Ayo bermain','Let’s play')}${symbol('arrow-right')}</button></div>`;

  if(page.type==='account'&&uiLanguage==='en')return `<div class="welcome-account-art"><span class="welcome-account-halo"></span><img src="${base}wopi-professor-v1.webp" alt="Wopi"><span class="welcome-account-badge" aria-hidden="true">${symbol('lock-key')}</span></div><p class="welcome-account-copy">Create separate child profiles in a parent account. Practice records from the play catalog stay on this device.</p><div class="welcome-account-options"><button class="welcome-next" data-welcome="register">Create an email account${symbol('arrow-right')}</button><button class="welcome-account-login" data-welcome="login">Already have an account? <strong>Sign in</strong></button>${options.onContinueWithoutAccount?'<button class="welcome-account-later" data-welcome="later">Try playing first</button>':''}</div>`;

  if(page.type==='account')return `<div class="welcome-account-art"><span class="welcome-account-halo"></span><img src="${base}wopi-professor-v1.webp" alt="Wopi"><span class="welcome-account-badge" aria-hidden="true">${symbol('lock-key')}</span></div><p class="welcome-account-copy">Buat profil anak terpisah dalam akun orang tua. Catatan latihan dari katalog bermain tersimpan di perangkat ini.</p><div class="welcome-account-options"><button class="welcome-next" data-welcome="register">Buat akun dengan email${symbol('arrow-right')}</button><button class="welcome-account-login" data-welcome="login">${t('Sudah punya akun?','Already have an account?')} <strong>${t('Masuk','Sign in')}</strong></button>${options.onContinueWithoutAccount?'<button class="welcome-account-later" data-welcome="later">Nanti saja, coba bermain dulu</button>':''}</div>`;

  if(page.type==='summary'&&uiLanguage==='en')return `<div class="welcome-summary"><article class="welcome-profile-card"><div class="welcome-profile-heading"><span class="welcome-avatar"><img src="${base}wopi-professor-v1.webp" alt="Wopi"></span><div><h2>${escape(data.nickname.trim()||'Little explorer')}</h2><p>${escape(data.age)} years old</p></div></div><div class="welcome-profile-detail"><h3>Our discoveries</h3><div class="welcome-summary-tags"><span>Letters</span><span>Sounds</span><span>Words</span></div></div></article><article class="welcome-journey-card"><h2>Little steps together</h2><p>Discover, listen, and give it a try!</p><div class="welcome-wopi-note"><img src="${base}wopi-professor-v1.webp" alt=""><span>Let’s play with Wopi!</span></div></article></div>`;

  if(page.type==='summary'){

   const interests=pageAt(3).choices.filter(c=>data.interests.includes(c.value));

   return `<div class="welcome-summary"><article class="welcome-profile-card"><div class="welcome-profile-heading"><span class="welcome-avatar"><img src="${base}wopi-professor-v1.webp" alt="Wopi"></span><div><h2>${escape(data.nickname.trim()||'Teman kecil')}</h2><p>${escape(data.age)} tahun${data.gender?' · '+(data.gender==='girl'?'Perempuan':'Laki-laki'):''}</p></div></div><div class="welcome-profile-detail"><h3>Kita akan bermain dengan…</h3><div class="welcome-summary-tags"><span>Huruf</span><span>Bunyi</span><span>Kata</span></div>${interests.length?`<h3>Kesukaan si kecil</h3><div class="welcome-summary-tags interests">${interests.map(c=>`<span>${symbol(c.icon)}${c.label}</span>`).join('')}</div>`:''}</div></article><article class="welcome-journey-card"><h2>Langkah kecil kita</h2><p>Kenali, dengarkan, lalu coba!</p><div class="welcome-journey" aria-label="Perjalanan bermain: kenal huruf, dengar bunyi, temukan kata"><span class="welcome-journey-line" aria-hidden="true"></span><div><span class="welcome-journey-node node-letter">Aa</span><strong>Huruf</strong></div><div><span class="welcome-journey-node node-sound">${symbol('speaker-high')}</span><strong>Bunyi</strong></div><div><span class="welcome-journey-node node-word">${symbol('book-open')}</span><strong>Kata</strong></div></div><div class="welcome-wopi-note"><img src="${base}wopi-professor-v1.webp" alt=""><span>Ayo, main bersama Wopi!</span></div></article></div>`;

  }

  if(page.type==='input')return `<div class="welcome-name-field"><input class="welcome-name-input" id="welcome-name" aria-label="${t('Nama panggilan anak','Child’s nickname')}" type="text" autocomplete="off" maxlength="30" placeholder="${t('Nama panggilan','Nickname')}" value="${escape(data.nickname)}" enterkeyhint="next"></div>`;

  return `<div data-question="${page.key}" class="welcome-choices ${step&&!page.multiple?'welcome-stacked':''} ${page.multiple?'welcome-interests-grid':''}" role="group" aria-labelledby="welcome-title">${page.choices.map(c=>`<button class="welcome-choice ${page.multiple?'welcome-interest':step?'welcome-long-choice':''} ${page.key==='language'?'welcome-language':''} ${active(page,c.value)?'selected':''}" data-preference="${c.value}" aria-label="${c.aria||c.label}" aria-pressed="${active(page,c.value)}">${c.icon?`<span class="welcome-activity-art tone-${c.tone}" aria-hidden="true">${symbol(c.icon)}</span>`:''}${c.mark?`<span class="welcome-language-symbol" aria-hidden="true">${c.mark}</span>`:''}<span>${c.label}</span>${mark()}</button>`).join('')}</div>`;

 }

 function hello(){
  // First impression: Wopi says hello and shows what the family gets, before any question.
  target.innerHTML=`<section class="woph-welcome welcome-hello" data-page="hello"><div class="welcome-wrap"><header class="welcome-header"><button class="welcome-skip" data-welcome="interface">${uiLanguage==='en'?'Bahasa Indonesia':'English'}</button><img class="welcome-logo" src="${base}woph-logotype.svg?v=approved-contours-2" alt="WOPH by zeka"></header><main class="welcome-body"><img class="welcome-hello-wopi" src="${base}wopi-professor-celebrate-v1.webp" alt="" draggable="false"><h1 class="welcome-title" id="welcome-title">${t('Halo! Aku Wopi.','Hi! I’m Wopi.')}</h1><p class="welcome-hello-lead">${t('Teman belajar bunyi, huruf, dan kata untuk anak 2–5 tahun.','A friend for learning sounds, letters and words, ages 2–5.')}</p><ul class="welcome-hello-points"><li><span aria-hidden="true">🔤</span>${t('Main sambil kenal huruf dan bunyi','Play with letters and sounds')}</li><li><span aria-hidden="true">🗣️</span>${t('Suara jelas dalam Bahasa Indonesia & Inggris','Clear voices in Indonesian & English')}</li><li><span aria-hidden="true">🛡️</span>${t('Tanpa iklan, aman untuk anak','No ads, made for kids')}</li></ul></main><footer class="welcome-footer"><p class="welcome-caption">${t('Persiapan hanya 1 menit.','Setup takes about a minute.')}</p><button class="welcome-next" data-welcome="hello-start">${t('Ayo mulai','Let’s start')}${symbol('arrow-right')}</button><button class="welcome-signin" data-welcome="signin">${t('Sudah punya akun?','Already have an account?')} <strong>${t('Masuk','Sign in')}</strong></button></footer></div></section>`;
 }

 function render(){
  if(!greeted)return hello();

  const page=pageAt(step),progress=9+(fullSetup?step/(steps.length-1):essentials.indexOf(step)/(essentials.length-1))*80;

  target.innerHTML=`<section class="woph-welcome" data-page="${page.key}"><div class="welcome-wrap"><header class="welcome-header">${step===0?`<button class="welcome-skip" data-welcome="interface">${uiLanguage==='en'?'Bahasa Indonesia':'English'}</button>`:''}${step?`<button class="welcome-back" data-welcome="back" aria-label="${t('Kembali','Back')}">${symbol('arrow-left')}</button>`:''}<img class="welcome-logo" src="${base}woph-logotype.svg?v=approved-contours-2" alt="WOPH by zeka">${page.optional?`<button class="welcome-skip" data-welcome="skip">${t('Lewati','Skip')}</button>`:''}</header><div class="welcome-progress" role="progressbar" aria-label="${t('Persiapan bermain','Getting ready')}" aria-valuemin="1" aria-valuemax="${fullSetup?steps.length:essentials.length}" aria-valuenow="${fullSetup?step+1:essentials.indexOf(step)+1}"><div class="welcome-track"><div class="welcome-fill" style="width:${progress}%"></div><span class="welcome-marker" style="left:${progress}%"><img src="${base}wopi-professor-v1.webp" alt="" draggable="false"></span></div></div><main class="welcome-body" data-question="${page.key}"><h1 class="welcome-title" id="welcome-title">${typeof page.title==='function'?page.title():page.title}</h1>${content(page)}</main><footer class="welcome-footer"><p class="welcome-caption" role="status">${caption()}</p><button class="welcome-next" data-welcome="next" ${hasAnswer(page)?'':'disabled'}>${page.type==='summary'?t('Ayo mulai!','Let’s begin!'):t('Lanjut','Continue')}${symbol('arrow-right')}</button>${step===0?`<button class="welcome-signin" data-welcome="setup-mode" aria-pressed="${fullSetup}">${fullSetup?t('Gunakan persiapan singkat','Use short setup'):t('Pilihan persiapan tambahan','More setup options')}</button>`:''}${options.previewOnly?'':`<button class="welcome-signin" data-welcome="signin">${t('Sudah punya akun?','Already have an account?')} <strong>${t('Masuk','Sign in')}</strong></button>`}</footer></div></section>`;

 }

 function dispose(){target.onclick=target.oninput=target.onkeydown=null}

 function advance(authMode){

  if(step<(options.skipAccount?steps.length-2:steps.length-1)){step=fullSetup?step+1:essentials[essentials.indexOf(step)+1];render();const heading=target.querySelector('h1');heading.tabIndex=-1;heading.focus({preventScroll:true});return}

  const result={uiLanguage,authMode:authMode||'register',ageBand:Number(data.age)<4?'2-3':Number(data.age)<6?'4-5':'6-7+',language:data.language,interests:[...data.interests]};

  if(data.letterFamiliarity!==null)result.letterFamiliarity=data.letterFamiliarity;if(data.emotions!==null)result.emotions=data.emotions;

  if(data.nickname.trim())result.nickname=data.nickname.trim();if(data.gender!==null)result.gender=data.gender;

  try{sessionStorage.setItem('woph-welcome',JSON.stringify(result))}catch{}

  dispose();if(authMode==='guest')options.onContinueWithoutAccount?.(result);else options.onComplete?.(result);

 }

 target.oninput=e=>{if(e.target.id==='welcome-name'){data.nickname=e.target.value;target.querySelector('[data-welcome="next"]').disabled=!hasAnswer(steps[step])}};

 target.onkeydown=e=>{if(e.target.id==='welcome-name'&&e.key==='Enter'&&hasAnswer(steps[step])){e.preventDefault();advance()}};

 target.onclick=e=>{

  const b=e.target.closest('button');if(!b||b.disabled||!target.contains(b))return;const page=steps[step];

  if(b.dataset.welcome==='interface'){uiLanguage=uiLanguage==='en'?'id':'en';if(step===0)data.language=uiLanguage;render();return}

  if(b.dataset.preference){const value=b.dataset.preference;if(page.multiple){const at=data[page.key].indexOf(value);if(at<0)data[page.key].push(value);else data[page.key].splice(at,1)}else data[page.key]=value;

   target.querySelectorAll('[data-preference]').forEach(el=>{const selected=active(page,el.dataset.preference);el.classList.toggle('selected',selected);el.setAttribute('aria-pressed',selected)});target.querySelector('[data-welcome="next"]').disabled=!hasAnswer(page);target.querySelector('.welcome-caption').textContent=page.multiple&&data.interests.length?`${data.interests.length} ${t('aktivitas dipilih. Boleh pilih beberapa.','activities selected. You can choose more.')}`:caption();return;

  }

  if(['register','login','later'].includes(b.dataset.welcome)){advance(b.dataset.welcome==='later'?'guest':b.dataset.welcome);return}

  if(b.dataset.welcome==='back'&&step){step=fullSetup?step-1:essentials[essentials.indexOf(step)-1];render();return}

  if(b.dataset.welcome==='setup-mode'){fullSetup=!fullSetup;render();return}

  if(b.dataset.welcome==='hello-start'){greeted=true;render();target.querySelector('h1')?.focus?.({preventScroll:true});return}

  if(b.dataset.welcome==='skip'&&page.optional){data[page.key]=page.multiple?[]:page.type==='input'?'':null;advance();return}

  if(b.dataset.welcome==='signin'){dispose();options.onSignIn?.();return}

  if(b.dataset.welcome==='next'&&hasAnswer(page))advance();

 };

 render();return dispose;

}};

