(function(root){
 const svgNS='http://www.w3.org/2000/svg';
 const wordsPerSession=3;

 root.WophWordBoard={open(options={}){
  if(document.getElementById('woph-word-board'))return;
  const lang=options.language==='id'?'id':'en';
  const t=(en,id)=>lang==='id'?id:en;
  const profileId=options.profileId||'local-preview';
  const history=root.WophLearningProgress?.report(profileId,lang).rows||[];
  const completed=history.filter(row=>row.activityId==='word-board'&&row.status==='completed').length;
  // Stable shuffled order survives reopening; sessions rotate through the whole bank.
  const priority=item=>[...profileId+lang+item.word].reduce((hash,letter)=>Math.imul(hash^letter.charCodeAt(0),16777619)>>>0,2166136261);
  const bank=root.WophSyllableContent[lang].slice().sort((a,b)=>priority(a)-priority(b)||a.word.localeCompare(b.word));
  const start=(completed*wordsPerSession)%bank.length;
  const course=Array.from({length:Math.min(wordsPerSession,bank.length)},(_,i)=>bank[(start+i)%bank.length]);
  const assets=options.assetBase||'assets/';
  const dialog=document.createElement('dialog');
  dialog.id='woph-word-board';
  dialog.className='word-board';
  dialog.lang=lang;
  dialog.setAttribute('aria-labelledby','word-board-title');
  let index=0,strokes=[],pointer=null,comparison=false,audioRequest=0,paperObserver=null;
  const stopAudio=()=>{audioRequest++;root.WophSyllablePlayer.stop()};

  function close(){
   paperObserver?.disconnect();
   stopAudio();
   dialog.close();
   dialog.remove();
  }

  function readWord(withParts){
   stopAudio();
   const request=audioRequest,row=course[index];
   const spans=[...dialog.querySelectorAll('.word-board-example span')];
   const highlight=part=>spans.forEach((span,i)=>span.classList.toggle('is-speaking',i===part));
   function whole(){
    if(request!==audioRequest)return;
    highlight(-1);
    root.WophSyllablePlayer.playFile(row.word,lang,()=>{},()=>{
     if(request!==audioRequest)return;
     if(root.WophNarrator&&root.SpeechSynthesisUtterance){
      const utterance=new root.SpeechSynthesisUtterance(row.word);
      root.WophNarrator.prepare(utterance,lang);
      utterance.onerror=()=>{if(request===audioRequest)dialog.querySelector('.word-board-status').textContent=t('Sound unavailable. Try again.','Suara belum tersedia. Coba lagi.')};
      root.WophNarrator.speak(utterance);
     }else dialog.querySelector('.word-board-status').textContent=t('Sound unavailable. Try again.','Suara belum tersedia. Coba lagi.');
    });
   }
   function part(i){
    if(request!==audioRequest)return;
    if(i===row.parts.length){whole();return}
    highlight(i);
    root.WophSyllablePlayer.playFile('@'+row.word+':'+i,lang,()=>part(i+1),whole);
   }
   if(withParts)part(0);else whole();
  }

  function drawStroke(layer,points){
   const path=document.createElementNS(svgNS,'path');
   path.setAttribute('d',points.length===1?`M ${points[0]} l 0.1 0`:'M '+points.join(' L '));
   layer.append(path);
   return path;
  }

  function render(){
   paperObserver?.disconnect();
   const item=course[index],last=index===course.length-1;
   dialog.innerHTML=`<div class="word-board-shell ${comparison?'is-comparison':''}">
    <header class="word-board-header">
     <button type="button" data-board="close" aria-label="${t('Back to home','Kembali ke beranda')}">${root.WophDiscovery.icon('arrow-left')}</button>
     <h1 id="word-board-title">${t('Wopi’s Writing Board','Papan Tulis Wopi')}</h1>
     <span aria-label="${t('Word','Kata')} ${index+1} / ${course.length}">${index+1}/${course.length}</span>
    </header>
    <div class="word-board-prompt">
     <img src="${assets+item.art}" alt="" width="64" height="64">
     <div><span>${t('Example','Contoh')}</span>
      <strong class="word-board-example">${item.parts.map(part=>`<span>${part}</span>`).join('')}</strong>
     </div>
     <button type="button" data-board="listen" aria-label="${t('Hear','Dengarkan')} ${item.word}">${root.WophDiscovery.icon('speaker-high')}</button>
    </div>
    <p class="word-board-instruction">${comparison?t('Look at your word and the example.','Lihat tulisanmu dan kata contoh.'):t('Write the whole word with your finger.','Tulis kata utuh dengan jarimu.')}</p>
    ${comparison?`<strong class="word-board-caption">${t('Your writing','Tulisanmu')}</strong>`:''}
    <svg class="word-board-paper" viewBox="0 0 400 260" role="img" aria-label="${comparison?t('Your writing','Tulisanmu'):t('Blank writing board with a baseline','Papan tulis kosong dengan garis bantu')}">
     <path class="word-board-topline" d="M 18 66 H 382"></path><path class="word-board-baseline" d="M 18 196 H 382"></path><g class="word-board-ink"></g>
    </svg>
    <p class="word-board-status" role="status"></p>
    <footer class="word-board-actions">
     ${comparison?`<button type="button" data-board="edit">${t('Edit my word','Perbaiki tulisan')}</button><button type="button" data-board="next" class="primary">${last?t('Finish','Selesai'):t('Next word','Kata berikutnya')}</button>`:
      `<button type="button" data-board="undo" ${strokes.length?'':'disabled'}>${t('Undo','Urungkan')}</button><button type="button" data-board="done" class="primary" ${strokes.length?'':'disabled'}>${t('Done','Selesai')}</button>`}
    </footer>
   </div>`;
   const paper=dialog.querySelector('.word-board-paper'),layer=paper.querySelector('.word-board-ink');
   strokes.forEach(points=>drawStroke(layer,points));
   paperObserver=new ResizeObserver(()=>{
    const bounds=paper.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    const height=400*bounds.height/bounds.width;
    paper.setAttribute('viewBox',`0 0 400 ${height}`);
    paper.querySelector('.word-board-topline').setAttribute('d',`M 18 ${height*.4} H 382`);
    paper.querySelector('.word-board-baseline').setAttribute('d',`M 18 ${height*.75} H 382`);
   });
   paperObserver.observe(paper);
   if(comparison)return;
   const syncButtons=()=>dialog.querySelectorAll('[data-board=undo],[data-board=done]').forEach(button=>button.disabled=!strokes.length);
   const coordinate=event=>{
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(paper.getScreenCTM().inverse());
    return [Math.max(0,Math.min(400,point.x)).toFixed(1),Math.max(0,Math.min(paper.viewBox.baseVal.height,point.y)).toFixed(1)].join(' ');
   };
   let line;
   paper.addEventListener('pointerdown',event=>{
    if(pointer!==null||event.button!==0)return;
    event.preventDefault();
    pointer=event.pointerId;
    paper.setPointerCapture(pointer);
    const points=[coordinate(event)];
    strokes.push(points);
    line=drawStroke(layer,points);
    syncButtons();
   });
   paper.addEventListener('pointermove',event=>{
    if(event.pointerId!==pointer)return;
    const points=strokes.at(-1),point=coordinate(event);
    if(points.at(-1)===point)return;
    points.push(point);
    line.setAttribute('d','M '+points.join(' L '));
   });
   const end=event=>{if(event.pointerId===pointer)pointer=null};
   paper.addEventListener('pointerup',end);
   paper.addEventListener('pointercancel',end);
   paper.addEventListener('lostpointercapture',end);
  }

  dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
  dialog.addEventListener('click',event=>{
   const action=event.target.closest('[data-board]')?.dataset.board;
   if(!action)return;
   if(action==='close'){close();return}
   if(action==='listen'){readWord(!comparison);return}
   pointer=null;
   if(action==='undo')strokes.pop();
   if(action==='done')comparison=true;
   if(action==='edit')comparison=false;
   if(action==='next'){
    if(index===course.length-1){options.onComplete?.();close();return}
    index++;
    strokes=[];
    comparison=false;
   }
   stopAudio();
   render();
   dialog.querySelector(action==='done'?'[data-board=next]':action==='undo'&&strokes.length?'[data-board=undo]':'[data-board=listen]').focus();
   if(action==='done'||action==='next')readWord(action==='next');
  });
  document.body.append(dialog);
  render();
  dialog.showModal();
  dialog.querySelector('[data-board=listen]').focus();
  readWord(true);
 }};
})(window);
