/* Short rotating letter sessions: trace -> word -> recognition. */
window.WophUppercaseJourney={open(options={}){
 if(document.querySelector('#woph-upper-journey')||document.querySelector('#woph-trace-player'))return;
 const lower=options.kind==='lowercase',title=lower?(options.language==='id'?'Huruf Kecil':'Lowercase'):(options.language==='id'?'Huruf Besar':'Uppercase');
 const english=options.language!=='id',t=(a,b)=>english?b:a,base=options.assetBase||'assets/';
 const {smooth}=WophTraceCore;
 const allLessons=[
 {symbol:'A',label:'huruf A',strokes:[[[150,55],[65,240]],[[150,55],[235,240]],[[99,167],[201,167]]],word:english?'apple':'api',picture:english?'apple':'fire',choices:['M','A','B']},
 {symbol:'B',label:'huruf B',strokes:[[[87,55],[87,240]],smooth([[87,55],[154,55],[193,68],[207,95],[195,124],[160,145],[87,145]]),smooth([[87,145],[163,145],[203,160],[216,191],[203,223],[164,240],[87,240]])],word:'bus',picture:'bus',choices:['B','M','A']},
 {symbol:'M',label:'huruf M',strokes:[[[65,240],[65,55]],[[65,55],[150,160],[235,55]],[[235,55],[235,240]]],word:english?'moon':'matahari',picture:english?'moon':'sun',choices:['A','B','M']},
 {symbol:'C',label:'huruf C',strokes:[smooth([[218,75],[190,57],[153,55],[118,68],[90,96],[78,132],[80,170],[95,205],[125,230],[160,240],[194,231],[218,214]])],word:english?'cat':'cangkir',picture:english?'cat':'cup',choices:['C','D','L']},
 {symbol:'D',label:'huruf D',strokes:[[[85,55],[85,240]],smooth([[85,55],[150,55],[185,70],[207,102],[215,147],[207,192],[185,224],[150,240],[85,240]])],word:english?'dog':'daun',picture:english?'dog':'leaf',choices:['L','D','C']},
 {symbol:'L',label:'huruf L',strokes:[[[85,55],[85,240]],[[85,240],[215,240]]],word:english?'leaf':'lampu',picture:english?'leaf':'lamp',choices:['D','C','L']},
 {symbol:'S',label:'huruf S',strokes:[smooth([[208,72],[180,56],[145,54],[113,64],[96,84],[99,108],[120,127],[152,139],[181,151],[199,171],[201,196],[187,219],[157,238],[122,240],[91,224]])],word:english?'sun':'semut',picture:english?'sun':'ant',choices:['T','S','C']},
 {symbol:'T',label:'huruf T',strokes:[[[75,55],[225,55]],[[150,55],[150,240]]],word:english?'table':'topi',picture:english?'table':'hat',choices:['S','T','L']},
 {symbol:'H',label:'huruf H',strokes:[[[80,55],[80,240]],[[220,55],[220,240]],[[80,145],[220,145]]],word:english?'hat':'helm',picture:english?'hat':'helmet',choices:['H','K','P']},
 {symbol:'K',label:'huruf K',strokes:[[[85,55],[85,240]],[[210,55],[85,150]],[[85,150],[218,240]]],word:english?'kitten':'kucing',picture:'cat',choices:['R','K','H']},
 {symbol:'P',label:'huruf P',strokes:[[[85,55],[85,240]],smooth([[85,55],[153,55],[192,69],[206,99],[195,129],[162,145],[85,145]])],word:english?'pen':'peta',picture:english?'pen':'map',choices:['H','P','R']},
 {symbol:'R',label:'huruf R',strokes:[[[85,55],[85,240]],smooth([[85,55],[153,55],[192,69],[206,99],[195,129],[162,145],[85,145]]),[[148,145],[220,240]]],word:english?'rabbit':'roda',picture:english?'rabbit':'wheel',choices:['P','H','R']}
 ];
 if(lower){
 const strokes=[
 [smooth([[202,100],[175,84],[143,86],[116,106],[102,136],[103,171],[119,201],[147,214],[177,208],[200,186],[204,153],[202,100]],true),[[204,100],[204,215]]],
 [[[92,45],[92,232]],smooth([[92,149],[116,121],[150,114],[185,125],[205,152],[207,187],[189,218],[155,231],[120,224],[92,201]])],
 [[[60,125],[60,230]],smooth([[60,160],[76,132],[102,122],[125,132],[140,157],[140,230]]),smooth([[140,160],[157,133],[183,122],[207,134],[222,158],[222,230]])],
 [smooth([[218,88],[194,65],[160,58],[125,65],[97,88],[80,120],[76,153],[84,192],[108,224],[141,240],[178,240],[210,223]])],
 [smooth([[205,150],[188,126],[160,116],[132,123],[111,143],[104,169],[110,197],[128,218],[155,228],[182,219],[202,199],[205,175],[205,150]],true),[[205,45],[205,230]]],
 [[[150,55],[150,245]]],
 [smooth([[210,105],[185,88],[150,86],[119,95],[103,114],[109,132],[130,145],[165,153],[192,165],[201,183],[193,203],[171,216],[137,218],[107,204]])],
 [smooth([[145,62],[145,179],[147,207],[160,220],[179,220],[196,209]]),[[101,120],[195,120]]],
 [[[90,45],[90,230]],smooth([[90,160],[108,132],[135,121],[164,128],[186,150],[192,174],[192,230]])],
 [[[90,45],[90,230]],[[190,120],[92,178]],[[92,178],[202,230]]],
 [[[94,120],[94,265]],smooth([[94,150],[115,127],[145,119],[174,127],[194,148],[200,176],[192,202],[172,218],[143,222],[116,212],[94,194]])],
 [[[90,120],[90,230]],smooth([[90,163],[104,137],[128,122],[155,124],[177,138]])]
 ];
 allLessons.forEach((item,i)=>{item.symbol=item.symbol.toLowerCase();item.label='huruf '+item.symbol;item.choices=item.choices.map(c=>c.toLowerCase());item.strokes=strokes[i]});
 }
 allLessons.push(...(lower?[
  {symbol:"i",label:"huruf i",strokes:[[[150,121],[150,230]],[[150,76],[150,81]]],word:english?"insect":"ikan",picture:english?"ant":"fish",choices:["i", "l", "h"]},
  {symbol:"g",label:"huruf g",strokes:[[[199,150],[196.03,144.61],[192.86,139.7],[189.5,135.27],[185.94,131.31],[182.18,127.83],[178.23,124.83],[174.09,122.3],[169.75,120.25],[165.21,118.68],[160.48,117.58],[155.56,116.96],[150.44,116.81],[145.12,117.14],[139.61,117.95],[133.9,119.24],[128.0,121.0],[122.73,123.25],[117.92,125.77],[113.57,128.54],[109.69,131.56],[106.26,134.85],[103.3,138.39],[100.79,142.19],[98.75,146.25],[97.17,150.57],[96.05,155.14],[95.39,159.97],[95.19,165.06],[95.45,170.41],[96.17,176.02],[97.36,181.88],[99.0,188.0],[100.89,193.03],[103.06,197.62],[105.52,201.78],[108.25,205.5],[111.27,208.78],[114.56,211.62],[118.14,214.03],[122.0,216.0],[126.14,217.53],[130.56,218.62],[135.27,219.28],[140.25,219.5],[145.52,219.28],[151.06,218.62],[156.89,217.53],[163.0,216.0],[165.95,215.07],[168.81,214.02],[171.58,212.85],[174.25,211.56],[176.83,210.16],[179.31,208.64],[181.7,207.0],[184.0,205.25],[186.2,203.38],[188.31,201.39],[190.33,199.29],[192.25,197.06],[194.08,194.72],[195.81,192.27],[197.45,189.69],[199.0,187.0]],[[199,121],[199,228],[198.85,233.1],[198.41,237.91],[197.66,242.41],[196.62,246.62],[195.29,250.54],[193.66,254.16],[191.73,257.48],[189.5,260.5],[186.98,263.23],[184.16,265.66],[181.04,267.79],[177.62,269.62],[173.91,271.16],[169.91,272.41],[165.6,273.35],[161.0,274.0],[156.8,274.29],[152.7,274.41],[148.71,274.35],[144.81,274.12],[141.02,273.73],[137.33,273.16],[133.74,272.41],[130.25,271.5],[126.86,270.41],[123.58,269.16],[120.39,267.73],[117.31,266.12],[114.33,264.35],[111.45,262.41],[108.68,260.29],[106.0,258.0]]],word:english?"green leaf":"gajah",picture:english?"leaf":"elephant",choices:["g", "c", "d"]},
  {symbol:"n",label:"huruf n",strokes:[[[86,122],[86,230]],[[86,159],[88.95,153.7],[92.06,148.78],[95.33,144.26],[98.75,140.12],[102.33,136.38],[106.06,133.03],[109.95,130.07],[114.0,127.5],[118.2,125.32],[122.56,123.53],[127.08,122.13],[131.75,121.12],[136.58,120.51],[141.56,120.28],[146.7,120.45],[152.0,121.0],[158.3,121.8],[164.19,122.97],[169.67,124.49],[174.75,126.38],[179.42,128.62],[183.69,131.22],[187.55,134.18],[191.0,137.5],[194.05,141.18],[196.69,145.22],[198.92,149.62],[200.75,154.38],[202.17,159.49],[203.19,164.97],[203.8,170.8],[204.0,177.0],[204,230]]],word:english?"night":"nyala api",picture:english?"moon":"fire",choices:["n", "m", "h"]},
  {symbol:"w",label:"huruf w",strokes:[[[62,120],[107,230],[150,158],[193,230],[238,120]]],word:english?"wheel":"wortel",picture:english?"wheel":"carrot",choices:["w", "m", "n"]},
  {symbol:"z",label:"huruf z",strokes:[[[93,121],[207,121],[93,230],[207,230]]],word:english?"zebra":"zebra",picture:english?"zebra":"zebra",choices:["z", "s", "t"]}
 ]:[
  {symbol:"I",label:"huruf I",strokes:[[[85,55],[215,55]],[[150,55],[150,240]],[[85,240],[215,240]]],word:english?"insect":"ikan",picture:english?"ant":"fish",choices:["I", "L", "H"]},
  {symbol:"G",label:"huruf G",strokes:[[[215,81],[209.34,75.43],[203.62,70.47],[197.84,66.12],[192.0,62.38],[186.09,59.24],[180.12,56.72],[174.09,54.8],[168.0,53.5],[161.84,52.8],[155.62,52.72],[149.34,53.24],[143.0,54.38],[136.59,56.12],[130.12,58.47],[123.59,61.43],[117.0,65.0],[110.75,68.79],[105.02,72.91],[99.79,77.35],[95.06,82.12],[90.85,87.23],[87.14,92.66],[83.94,98.41],[81.25,104.5],[79.07,110.91],[77.39,117.66],[76.22,124.73],[75.56,132.12],[75.41,139.85],[75.77,147.91],[76.63,156.29],[78.0,165.0],[79.22,173.03],[80.89,180.61],[83.0,187.75],[85.56,194.44],[88.57,200.68],[92.02,206.48],[95.91,211.84],[100.25,216.75],[105.04,221.21],[110.27,225.23],[115.94,228.81],[122.06,231.94],[128.63,234.62],[135.64,236.86],[143.1,238.65],[151.0,240.0],[157.84,240.08],[164.34,239.81],[170.52,239.2],[176.38,238.25],[181.9,236.95],[187.09,235.31],[191.96,233.33],[196.5,231.0],[200.71,228.33],[204.59,225.31],[208.15,221.95],[211.38,218.25],[214.27,214.2],[216.84,209.81],[219.09,205.08],[221.0,200.0],[221,158],[160,158]]],word:english?"green leaf":"gajah",picture:english?"leaf":"elephant",choices:["G", "C", "D"]},
  {symbol:"N",label:"huruf N",strokes:[[[75,240],[75,55],[225,240],[225,55]]],word:english?"night":"nyala api",picture:english?"moon":"fire",choices:["N", "M", "H"]},
  {symbol:"W",label:"huruf W",strokes:[[[63,55],[105,240],[150,132],[195,240],[237,55]]],word:english?"wheel":"wortel",picture:english?"wheel":"carrot",choices:["W", "M", "N"]},
  {symbol:"Z",label:"huruf Z",strokes:[[[77,55],[223,55],[77,240],[223,240]]],word:english?"zebra":"zebra",picture:english?"zebra":"zebra",choices:["Z", "S", "T"]}
 ]));
 const extras={E:'FO',F:'EP',J:'IL',O:'QC',Q:'OG',U:'VJ',V:'UW',X:'YK',Y:'VT'};
 const illustrated=english?{E:['elephant','elephant'],F:['fish','fish'],Y:['yam','yam']}:{U:['ubi','yam']};
 const letterCase=letter=>lower?letter.toLowerCase():letter;
 for(const [capital,distractors] of Object.entries(extras)){
  const symbol=letterCase(capital);
  const [word,picture]=illustrated[capital]||[];
  allLessons.push({symbol,label:'huruf '+symbol,strokes:WophTraceCore.alphabetAdditions[symbol],word,picture,
   choices:[...(capital+distractors)].map(letterCase)});
 }
 const prefix='letter-'+(lower?'lowercase:':'uppercase:');
 const history=()=>window.WophLearningProgress?.report(options.profileId||'local-preview',options.language==='id'?'id':'en').rows||[];
 const pickLessons=()=>WophTraceCore.plan(allLessons,history(),prefix).map(item=>{
  const choices=item.choices.slice();
  for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
  return {...item,choices,hinted:false};
 });
 let lessons=pickLessons();
 const icons={...(typeof PHOSPHOR!=='undefined'?PHOSPHOR:window.PHOSPHOR),...window.WOPH_WELCOME_ICONS},icon=n=>icons[n]||'';
 const glyph=letter=>`<img src="${base}letter-toys-v2/glyph-${letter.codePointAt(0).toString(16).padStart(4,'0')}.svg" alt="" draggable="false">`;
 let index=0,stage='trace',dialog=null,voiceSerial=0;
 function status(text){const el=dialog?.querySelector('.upper-status');if(el)el.textContent=text}
 function speak(word){if(!('speechSynthesis'in window)){status(t('Suara belum tersedia di perangkat ini.','Audio is unavailable on this device.'));return}const serial=++voiceSerial;(window.WophNarrator?window.WophNarrator.cancel():speechSynthesis.cancel());const u=new SpeechSynthesisUtterance(word);if(window.WophNarrator)window.WophNarrator.prepare(u,english?'en':'id');else{u.lang=english?'en-US':'id-ID';u.rate=.85;}u.onerror=e=>{if(serial===voiceSerial&&e.error!=='interrupted'&&e.error!=='canceled'&&dialog?.isConnected)status(t('Suara belum tersedia. Coba tombol suara lagi.','Audio unavailable. Try the sound button again.'))};(window.WophNarrator?window.WophNarrator.speak(u):speechSynthesis.speak(u))}
 function close(){voiceSerial++;if('speechSynthesis'in window)(window.WophNarrator?window.WophNarrator.cancel():speechSynthesis.cancel());dialog?.close();dialog?.remove();dialog=null}
 function trace(){stage='trace';const closeTrace=WophTracePlayer.open(lower?'lowercase':'uppercase',{...options,title:`${title} · ${index+1} / 3`,course:[lessons[index]],onHelp(){lessons[index].hinted=true},eyebrow:`${index+1} / 3 · ${t('TELUSURI HURUF','TRACE THE LETTER')} ${lessons[index].symbol}`,onComplete(){closeTrace();wake()}})}
 function frame(body,footer){close();dialog=document.createElement('dialog');dialog.id='woph-upper-journey';dialog.className='upper-journey';dialog.setAttribute('aria-label',title);document.body.append(dialog);dialog.innerHTML=`<div class="upper-shell"><header><button data-upper="close" aria-label="${t('Kembali ke beranda','Back to home')}">${icon('arrow-left')}</button><strong>${title}</strong><span class="upper-count">${index+1} / 3</span>${stage==='summary'?'':(window.WophQuestionReports?.button(lower?'lowercase':'uppercase',prefix+lessons[index]?.symbol+':'+stage,english?'en':'id')||'')}</header><div class="upper-steps" aria-label="${t('Tahap belajar','Learning stages')}">${[t('Telusuri','Trace'),t('Kenali kata','Word'),t('Temukan','Find')].map((label,i)=>`<span class="${i<=(stage==='wake'?1:2)?'active':''}">${label}</span>`).join('')}</div><main>${body}<div class="upper-coach"><img src="${base}${stage==='summary'?'wopi-professor-celebrate-v1.webp':'wopi-professor-v1.webp'}" alt="Wopi"><p class="upper-status" role="status">${stage==='wake'?t('Kamu membangunkan hurufnya!','You woke the letter up!'):t('Pilih huruf yang tadi kamu buat.','Choose the letter you just traced.')}</p></div></main><footer>${footer}</footer></div>`;
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('click',act);dialog.showModal();const h=dialog.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
 function pronunciation(item){return item.word||t('Huruf ','Letter ')+item.symbol.toUpperCase()}
 function wake(){
  stage='wake';
  const item=lessons[index];
  const name=pronunciation(item);
  const cue=item.picture
   ?`<button class="upper-picture" data-upper="sound" aria-label="${t('Dengarkan','Hear')} ${name}"><img src="${base}words/${item.picture}-3d-v2.webp" alt="${item.word}"><span>${icon('speaker-high')}</span></button>`
   :`<button class="upper-help" data-upper="sound">${icon('speaker-high')}${t('Dengar hurufnya','Hear the letter')}</button>`;
  frame(`<p class="upper-kicker">${t('HURUFNYA BANGUN!','THE LETTER IS AWAKE!')}</p><h1>${t('Halo, huruf ','Hello, ')}${item.symbol}!</h1><div class="upper-friends"><div class="upper-alive" aria-label="${t('Huruf','Letter')} ${item.symbol}">${glyph(item.symbol)}<div class="upper-eyes" aria-hidden="true"><i></i><i></i></div></div>${item.picture?cue:''}</div>${item.word?`<p class="upper-word"><span>${item.symbol}</span> · ${item.word}</p>`:cue}`,`<button class="upper-next" data-upper="quiz">${t('Temukan hurufnya','Find the letter')}${icon('arrow-right')}</button>`);
  speak(name);
 }
 function quiz(){stage='quiz';const item=lessons[index];frame(`<p class="upper-kicker">${t('SATU TANTANGAN KECIL','ONE LITTLE CHALLENGE')}</p><h1>${t('Mana huruf ','Where is ')}${item.symbol}?</h1><div class="upper-choices" role="group" aria-label="${t('Pilihan huruf','Letter choices')}">${item.choices.map((letter,i)=>`<button data-upper-choice="${letter}" class="upper-choice choice-${i}" aria-label="${t('Huruf','Letter')} ${letter}">${glyph(letter)}</button>`).join('')}</div>`,`<button class="upper-help" data-upper="help">${icon('hand-tap')}${t('Bantu aku','Help me')}</button><button class="upper-next" data-upper="next" hidden>${t('Lanjut','Next')}${icon('arrow-right')}</button>`);speak((lower?t('Cari huruf kecil ','Find the little letter '):t('Cari huruf besar ','Find the big letter '))+item.symbol.toUpperCase()+'.')}
 function finish(){options.onComplete?.({kind:lower?'lowercase':'uppercase'});stage='summary';index=2;frame(`<div class="upper-stars" aria-label="${t('Tiga bintang','Three stars')}">${icon('star')}${icon('star')}${icon('star')}</div><h1>${t('Tiga huruf bangun!','Three letters awake!')}</h1><div class="upper-recap">${lessons.map(item=>glyph(item.symbol)).join('')}</div>`,`<button class="upper-next" data-upper="again">${t('Main lagi','Play again')}</button><button class="upper-help" data-upper="close">${t('Coba yang lain','Try another one')}</button>`);status(t('Kamu menelusuri dan mengenali ','You traced and recognized ')+lessons.map(item=>item.symbol).join(', ')+'.')}
 function act(e){const choice=e.target.closest('[data-upper-choice]');if(choice&&stage==='quiz'){if(dialog.querySelector('[data-upper="next"]').hidden===false)return;if(choice.dataset.upperChoice===lessons[index].symbol){window.WophLearningProgress?.answer({questionId:prefix+lessons[index].symbol,correct:true,helped:!!lessons[index].hinted,assessment:'supported-letter-recognition',evidenceVersion:2});choice.classList.add('correct');dialog.querySelector('[data-upper="help"]').hidden=true;dialog.querySelector('[data-upper="next"]').hidden=false;dialog.querySelectorAll('[data-upper-choice]').forEach(b=>b.setAttribute('aria-disabled','true'));status(t('Ya! Itu huruf ','Yes! That is ')+lessons[index].symbol+'.')}else{window.WophLearningProgress?.answer({questionId:prefix+lessons[index].symbol,correct:false,helped:!!lessons[index].hinted,assessment:'supported-letter-recognition',evidenceVersion:2});status(t('Belum sama. Coba huruf lain, ya.','Not the same yet. Try another letter.'));}return}const b=e.target.closest('[data-upper]');if(!b)return;switch(b.dataset.upper){case'close':close();break;case'sound':speak(stage==='quiz'?(lower?t('Cari huruf kecil ','Find the little letter '):t('Cari huruf besar ','Find the big letter '))+lessons[index].symbol.toUpperCase()+'.':pronunciation(lessons[index]));break;case'quiz':quiz();break;case'help':lessons[index].hinted=true;window.WophLearningProgress?.help();dialog.querySelector(`[data-upper-choice="${lessons[index].symbol}"]`).classList.add('hint');status(t('Pilih huruf yang menyala.','Choose the glowing letter.'));break;case'next':if(dialog.querySelector('[data-upper="next"]').hidden)return;close();if(++index===lessons.length)finish();else trace();break;case'again':close();window.WophLearningProgress?.start(lower?'lowercase':'uppercase',{profileId:options.profileId||'local-preview',language:options.language==='id'?'id':'en',worldId:options.worldId});lessons=pickLessons();index=0;trace();break}}
 trace();
}};
