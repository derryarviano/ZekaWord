/* Legacy sticker storage remains readable for migration. New practice earns local wardrobe coins. */
(function(root){
 class JourneyRewards{
  constructor(storage){this.storage=storage;this.key='woph-discovery-stickers-v1';this.persisted=true}
  read(){try{const value=JSON.parse(this.storage?.getItem(this.key)||'[]');return Array.isArray(value)?value.filter(x=>x&&typeof x.profileId==='string'&&Array.isArray(x.sessions)&&Array.isArray(x.stickers)):[]}catch{return []}}
  write(rows){try{if(!this.storage)throw Error('Unavailable');this.storage.setItem(this.key,JSON.stringify(rows));this.persisted=true}catch{this.persisted=false}}
  record(row){
   if(!row||row.status!=='completed'||!row.id||!row.activityId||!row.profileId)return null;
   const rows=this.read();let entry=rows.find(x=>x.profileId===row.profileId&&x.language===row.language);
   if(!entry){entry={profileId:row.profileId,language:row.language,completed:0,sessions:[],stickers:[]};rows.push(entry)}
   if(entry.sessions.includes(row.id))return {activityId:row.activityId,isNew:false,duplicate:true,persisted:this.persisted};
   const isNew=!entry.stickers.some(s=>s.activityId===row.activityId);
   if(isNew)entry.stickers.push({activityId:row.activityId,earnedAt:row.completedAt||row.startedAt});
   entry.completed++;entry.sessions.push(row.id);entry.sessions=entry.sessions.slice(-500);this.write(rows);
   return {activityId:row.activityId,isNew,persisted:this.persisted};
  }
  snapshot(profileId,language,history=[]){for(const row of history)if(row.profileId===profileId&&row.language===language&&row.status==='completed')this.record(row);const row=this.read().find(x=>x.profileId===profileId&&x.language===language);return row?{stickers:row.stickers,completed:row.completed}:{stickers:[],completed:0}}
  removeProfiles(ids){this.write(this.read().filter(x=>!ids.includes(x.profileId)))}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={JourneyRewards};
 if(typeof document==='undefined')return;
 let storage;try{storage=root.localStorage}catch{}root.WophJourney=new JourneyRewards(storage);
 let queued=false;
 function mount(){queued=false;const log=root.WophLearningProgress,row=log?.current,reward=log?.lastReward;
  if(row?.status!=='completed'||!reward)return;
  const host=document.querySelector('.syl-shell.is-summary,.spell-summary,.trace-summary,.twins-summary,.play-summary,.letters-summary,.count-summary,.upper-shell:has(.upper-stars),.lit-shell:has(.lit-summary-image)');if(!host||host.querySelector('.effort-souvenir'))return;
  const d=root.WophDiscovery,game=d.games().find(e=>e.id===row.activityId);if(!game)return;
  const panel=document.createElement('section');panel.className='effort-souvenir';panel.setAttribute('aria-label',d.text('Your learning reward','Hadiah belajarmu'));
  panel.innerHTML=`<img src="${d.assetBase}${d.gameImage(game)}" alt=""><span><strong>${d.text('Well done for trying!','Hebat, sudah mencoba!')}</strong><small>${d.esc(d.label(game.name))}</small><em>${row.coinReward>0?d.text('Your coins are ready in My Pet.','Koinmu tersimpan di Peliharaanku.'):d.text('Every try matters. Coins could not be saved yet.','Setiap usaha berharga. Koin belum berhasil tersimpan.')}</em></span>`;
  const target=host.querySelector('.lit-main')||host.querySelector('main')||host;
  if(row.coinReward>0){const earned=document.createElement('p');earned.className='wardrobe-earned';earned.textContent=d.text('+5 learning coins!','+5 koin belajar!');panel.querySelector('span').append(earned)}
  const heading=target.querySelector('h1');if(heading)heading.after(panel);else target.prepend(panel);host.classList.add('has-souvenir');
  const closeButton=host.querySelector('[data-spell="close"],[data-trace="close"],[data-twins="close"],[data-play="close"],[data-letters="close"],[data-count="close"],[data-upper="close"],[data-lit="close"],[data-syl="close"]');
  const next=d.nextIdea();
  if(closeButton&&next&&next.id!==row.activityId){
   const button=document.createElement('button');
   button.type='button';
   button.className='summary-next-activity';
   button.innerHTML=`<img src="${d.assetBase+d.gameImage(next)}" alt=""><span>${d.text('Try next','Coba berikutnya')}<strong>${d.esc(d.label(next.name))}</strong></span>${d.icon('arrow-right')}`;
   button.onclick=()=>{
    closeButton.click();
    queueMicrotask(()=>d.open(next.id));
   };
   const again=host.querySelector('[data-spell="again"],[data-trace="again"],[data-twins="again"],[data-play="again"],[data-letters="again"],[data-count="again"],[data-upper="again"],[data-lit="again"],[data-syl="again"]');
   (again||closeButton).before(button);
   again?.classList.add('summary-repeat-activity');
   closeButton.textContent=d.text('Back to activities','Kembali ke kegiatan');
  }

 }
 new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(mount)}}).observe(document.body,{childList:true,subtree:true});
})(typeof window!=='undefined'?window:globalThis);
