/* Local practice evidence, never a pronunciation score or a fluency claim. */
(function(root){
 class PracticeLog{
  constructor({storage,now=()=>Date.now(),visible=()=>true}={}){this.storage=storage;this.now=now;this.visible=visible;this.key='woph-practice-v1';this.current=null;this.lastInput=0;this.lastTick=0;this.persisted=true;}
  read(){try{const rows=JSON.parse(this.storage?.getItem(this.key)||'[]');return Array.isArray(rows)?rows.filter(r=>r&&typeof r.profileId==='string'&&Number.isFinite(r.startedAt)&&Number.isFinite(r.activeMs)):[]}catch{return []}}
  write(rows){try{if(!this.storage)throw Error('Storage unavailable');this.storage.setItem(this.key,JSON.stringify(rows.slice(-500)));this.persisted=true}catch{this.persisted=false}}
  input(){this.tick();this.lastInput=this.now()}
  start(activityId,{profileId='local-preview',language='en',worldId=null}={}){
   this.end();this.lastReward=null;const now=this.now();this.lastInput=this.lastTick=now;
   this.current={id:root.crypto?.randomUUID?.()||`${now}-${Math.random()}`,profileId,language:language==='id'?'id':'en',activityId,worldId,startedAt:now,activeMs:0,status:'started',helpCount:0};this.save();return this.current.id;
  }
  tick(){const now=this.now();if(this.current&&this.current.status==='started'&&this.visible()){
   const cutoff=Math.min(now,this.lastInput+45000);const elapsed=Math.max(0,Math.min(5000,cutoff-this.lastTick));this.current.activeMs+=elapsed;
  }this.lastTick=now;}
  save(){if(!this.current)return;const rows=this.read().filter(r=>r.id!==this.current.id);rows.push({...this.current});this.write(rows)}
  help(){if(this.current?.status==='started'){this.current.helpCount++;this.save()}}
  answer(evidence){if(this.current?.status!=='started'||typeof evidence?.correct!=='boolean'||typeof evidence.questionId!=='string')return;this.current.answers??=[];if(this.current.answers.length<300)this.current.answers.push({...evidence,at:this.now()});this.save()}
  complete(){if(!this.current||this.current.status!=='started')return;this.tick();this.current.status='completed';this.current.completedAt=this.now();this.current.wardrobeEligible=true;this.save();try{this.current.coinReward=root.WophWardrobe?.credit(this.current)||0}catch{this.current.coinReward=0;this.current.coinSaveFailed=true}this.save();this.lastReward={persisted:this.persisted,coins:this.current.coinReward||0}}
  end(){if(!this.current)return;this.tick();if(this.current.status==='started')this.current.status='stopped';this.current.endedAt=this.now();this.save();this.current=null}
  removeProfiles(profileIds){if(this.current&&profileIds.includes(this.current.profileId))this.end();this.write(this.read().filter(r=>!profileIds.includes(r.profileId)));root.WophJourney?.removeProfiles(profileIds);try{root.WophWardrobe?.removeProfiles(profileIds)}catch{this.persisted=false}try{const key='woph-created-books-v1',books=JSON.parse(this.storage?.getItem(key)||'[]');if(Array.isArray(books))this.storage?.setItem(key,JSON.stringify(books.filter(b=>!profileIds.includes(b.profileId))))}catch{}}
  weekly(profileId,language){
   const end=this.now(),start=new Date(end);start.setHours(0,0,0,0);start.setDate(start.getDate()-6);
   const rows=this.report(profileId,language).rows.filter(r=>r.startedAt>=start.getTime()&&r.startedAt<=end);
   const days=Array.from({length:7},(_,i)=>{const date=new Date(start);date.setDate(date.getDate()+i);const items=rows.filter(r=>new Date(r.startedAt).toDateString()===date.toDateString());return {date:date.getTime(),activeMs:items.reduce((n,r)=>n+r.activeMs,0),completed:items.filter(r=>r.status==='completed').length}});
   const questions=new Set();for(const row of rows)for(const a of row.answers||[])questions.add(a.questionId);
   return {days,rows,activeMs:days.reduce((n,d)=>n+d.activeMs,0),completed:days.reduce((n,d)=>n+d.completed,0),uniqueQuestions:questions.size,activeDays:days.filter(d=>d.activeMs>0).length};
  }
  report(profileId,language){const rows=this.read().filter(r=>r.profileId===profileId&&r.language===language),today=new Date(this.now()).toDateString();return {
   rows,activeMs:rows.reduce((n,r)=>n+r.activeMs,0),todayMs:rows.filter(r=>new Date(r.startedAt).toDateString()===today).reduce((n,r)=>n+r.activeMs,0),completed:rows.filter(r=>r.status==='completed').length,helpCount:rows.reduce((n,r)=>n+(r.helpCount||0),0),activities:[...new Set(rows.map(r=>r.activityId))]
  }}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={PracticeLog};
 root.WophPracticeLog=PracticeLog;
 if(typeof document!=='undefined'){
  let storage;try{storage=root.localStorage}catch{}
  const log=new PracticeLog({storage,visible:()=>document.visibilityState==='visible'});root.WophLearningProgress=log;
  document.addEventListener('click',event=>{
   const button=event.target.closest('button');if(!button||button.disabled)return;
   const action=Object.entries(button.dataset).find(([key])=>['syl','trace','spell','twins','upper','play','count','letters'].includes(key))?.[1];
   if(action==='again'&&log.current?.status==='completed'){const r=log.current;log.start(r.activityId,{profileId:r.profileId,language:r.language,worldId:r.worldId})}
  },true);
  new MutationObserver(()=>{
   if(log.current?.status==='started'&&!document.querySelector('#woph-word-board,#woph-syllable-player,#woph-literacy-player,#woph-trace-player,#woph-twins-player,#woph-spelling-player,#woph-play-player,#woph-upper-journey,#woph-count-player,#woph-letters-player,#discovery-market-play[open]'))log.end();
  }).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('pointerdown',()=>log.input(),{passive:true});document.addEventListener('keydown',()=>log.input());
  setInterval(()=>{log.tick();if(log.current)log.save()},5000);
  document.addEventListener('visibilitychange',()=>{log.lastTick=log.now();log.save()});root.addEventListener('pagehide',()=>log.end());
 }
})(typeof window!=='undefined'?window:globalThis);
