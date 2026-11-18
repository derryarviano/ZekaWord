(function(root){
 class Round{
  constructor(definition){this.definition=definition;this.solved=false;this.attempts=0;this.hinted=false;this.placed=[];this.blended=0;this.beats=0;this.selection=null}
  help(){this.hinted=true}
  choose(value){if(this.solved)return {accepted:false,reason:'solved'};if(this.definition.type==='blend'&&this.blended<this.definition.parts.length)return {accepted:false,reason:'blend-first'};this.attempts++;const correct=value===this.definition.answer;if(correct)this.solved=true;return {accepted:correct,correct,firstIndependent:correct&&this.attempts===1&&!this.hinted}}
  select(value){if(this.solved||!this.definition.choices?.some(c=>c.value===value))return false;this.selection=value;return true}
  check(){return this.selection===null?{accepted:false,reason:'empty'}:this.choose(this.selection)}
  place(id){if(this.solved||this.placed.includes(id)||!Number.isInteger(id)||!this.definition.tokens?.[id])return {accepted:false,reason:'invalid'};this.attempts++;const correct=this.definition.tokens[id]===this.definition.tokens[this.placed.length];if(!correct)return {accepted:false,correct:false};this.placed.push(id);this.solved=this.placed.length===this.definition.tokens.length;return {accepted:true,correct:true}}
  undo(){if(!this.placed.length)return false;this.placed.pop();this.solved=false;return true}
  blend(index){if(this.solved||index!==this.blended||index>=this.definition.parts.length)return false;this.blended++;return true}
  tap(){if(!this.solved&&this.beats<8)this.beats++}
  checkBeats(){return this.choose(this.beats)}
 }
 class Session{
  constructor(course){if(!course.rounds.length)throw Error('Empty course');this.course=course;this.index=0;this.results=[];this.round=new Round(course.rounds[0])}
  get complete(){return this.index===this.course.rounds.length}
  advance(){if(this.complete||!this.round.solved)return false;this.results.push({questionId:this.round.definition.id,attempts:this.round.attempts,hinted:this.round.hinted,assessment:this.round.definition.assessment});this.index++;if(!this.complete)this.round=new Round(this.course.rounds[this.index]);return true}
 }
 // Select least-recently attempted independent items; never split or reorder a story.
 function planCourse(course,history=[],limit=3,rng=Math.random){
  const seen=new Map();for(const row of history)for(const a of row.answers||[])seen.set(a.questionId,Math.max(seen.get(a.questionId)||0,a.at||row.startedAt||0));
  const linked=(course.engine==='comprehension'&&!course.selfContainedStories)||(course.engine==='reader'&&course.worldId)||course.engine==='my-book';
  const ranked=course.rounds.map((r,i)=>({r,i,last:seen.get(r.id)||0,random:rng()}));
  const storyLength=round=>(round.pages||[]).join(' ').trim().split(/\s+/).length;
  const soundDistance=round=>round.cue?.[0]===round.word?.[0]?0:1;
  const changeDifficulty=round=>round.index===0?0:round.index===round.word.length-1?1:2;
  function compareDifficulty(a,b){
   if(course.engine==='syllables')return a.answer-b.answer;
   if(course.engine==='sentences')return (a.tokens?.length||0)-(b.tokens?.length||0);
   if(course.engine==='blending')return (a.parts?.length||0)-(b.parts?.length||0);
   if(course.engine==='reader'||course.engine==='comprehension')return storyLength(a)-storyLength(b);
   if(course.engine==='sound-hunt')return soundDistance(a)-soundDistance(b);
   if(course.engine==='transform')return changeDifficulty(a)-changeDifficulty(b);
   if(Number.isInteger(a.readingStage)&&Number.isInteger(b.readingStage))return a.readingStage-b.readingStage;
   return 0;
  }
  if(!linked)ranked.sort((a,b)=>a.last-b.last||compareDifficulty(a.r,b.r)||a.random-b.random||a.i-b.i);
  const rounds=(linked?ranked:ranked.slice(0,Math.max(1,limit))).map(({r})=>({...r,choices:r.choices?.map(c=>({...c}))}));
  // Shuffle a copy of each choice list; linked story pages retain their order.
  for(const r of rounds)if(r.choices?.length)for(let i=r.choices.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[r.choices[i],r.choices[j]]=[r.choices[j],r.choices[i]]}
  return {...course,rounds};
 }
 const api={Round,Session,planCourse};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WophLiteracyCore=api;
})(typeof window!=='undefined'?window:globalThis);
