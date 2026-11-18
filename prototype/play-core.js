/* Shared short practice rounds; no recording, timers or remote account writes. */
(function(root){
 function shuffleChoices(choices,rng=Math.random){
  const order=choices.slice();
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1));
   [order[i],order[j]]=[order[j],order[i]];
  }
  return order;
 }
 const shapes=[{id:'circle',idWord:'lingkaran',enWord:'circle',choices:['square','circle','triangle']},{id:'square',idWord:'persegi',enWord:'square',choices:['square','triangle','circle']},{id:'triangle',idWord:'segitiga',enWord:'triangle',choices:['circle','square','triangle']},{id:'rectangle',idWord:'persegi panjang',enWord:'rectangle',choices:['square','rectangle','triangle']},{id:'pentagon',idWord:'segi lima',enWord:'pentagon',choices:['pentagon','circle','square']}];
 const speech=[{id:'bus',idWord:'bus',enWord:'bus',choices:['cat','sun','bus']},{id:'cat',idWord:'kucing',enWord:'cat',choices:['cat','bus','sun']},{id:'sun',idWord:'matahari',enWord:'sun',choices:['bus','sun','cat']}];
 const speechBank=[...speech,{id:'cup',idWord:'gelas',enWord:'cup'},{id:'book',idWord:'buku',enWord:'book'},{id:'fish',idWord:'ikan',enWord:'fish'},{id:'apple',idWord:'apel',enWord:'apple'},{id:'moon',idWord:'bulan',enWord:'moon'},{id:'hat',idWord:'topi',enWord:'hat'},{id:'foot',idWord:'kaki',enWord:'foot'},{id:'shirt',idWord:'baju',enWord:'shirt'},{id:'wheel',idWord:'roda',enWord:'wheel'},{id:'seed',idWord:'benih',enWord:'seed'},{id:'leaf',idWord:'daun',enWord:'leaf'},{id:'ant',idWord:'semut',enWord:'ant'},{id:'map',idWord:'peta',enWord:'map'},{id:'snake',idWord:'ular',enWord:'snake'},{id:'zebra',idWord:'zebra',enWord:'zebra'},{id:'table',idWord:'meja',enWord:'table'},{id:'cloud',idWord:'awan',enWord:'cloud'},{id:'bag',idWord:'tas',enWord:'bag'},{id:'yam',idWord:'ubi',enWord:'yam'},{id:'fire',idWord:'api',enWord:'fire'},{id:'hen',idWord:'ayam',enWord:'hen'},{id:'teddy',idWord:'boneka',enWord:'teddy'},{id:'ball',idWord:'bola',enWord:'ball'},{id:'car',idWord:'mobil',enWord:'car'}];
 speechBank.push(
  {id:'rabbit',idWord:'kelinci',enWord:'rabbit'},{id:'helmet',idWord:'helm',enWord:'helmet'},
  {id:'banana',idWord:'pisang',enWord:'banana'},{id:'elephant',idWord:'gajah',enWord:'elephant'},
  {id:'butterfly',idWord:'kupu-kupu',enWord:'butterfly'},{id:'tiger',idWord:'harimau',enWord:'tiger'},
  {id:'lemon',idWord:'lemon',enWord:'lemon'},{id:'puppy',idWord:'anjing',enWord:'puppy'},
  {id:'carrot',idWord:'wortel',enWord:'carrot'},{id:'lettuce',idWord:'selada',enWord:'lettuce'},
  {id:'pen',idWord:'pena',enWord:'pen'},{id:'lamp',idWord:'lampu',enWord:'lamp'}
 );
 function planSpeech(rows=[],rng=Math.random){
  const seen=new Map();
  for(const row of rows)for(const a of row.answers||[])if(a.questionId?.startsWith('speech:'))seen.set(a.questionId,Math.max(seen.get(a.questionId)||0,a.at||row.startedAt||0));
  const chosen=speechBank.map((item,i)=>({item,i,last:seen.get('speech:'+item.id)||0,random:rng()})).sort((a,b)=>a.last-b.last||a.random-b.random||a.i-b.i).slice(0,3).map(x=>x.item);
  const ids=chosen.map(item=>item.id);
  const slots=shuffleChoices(ids.map((_,i)=>i),rng);
  return chosen.map((item,i)=>{
   const choices=shuffleChoices(ids.filter(id=>id!==item.id),rng);
   choices.splice(slots[i],0,item.id);
   return {...item,choices};
  });
 }
 class Session{constructor(kind,options={}){this.kind=kind;this.rounds=kind==='speech'&&options.rounds?options.rounds:(kind==='speech'?speech:shapes).map(item=>({...item,choices:shuffleChoices(item.choices)}));this.index=0;this.stage=kind==='speech'?'listen':'match';this.solved=false}get current(){return this.rounds[this.index]}get complete(){return this.index===this.rounds.length}practice(){if(this.stage!=='listen')return false;this.stage='match';return true}choose(id){if(this.stage!=='match'||this.solved||!this.current||id!==this.current.id)return false;this.solved=true;return true}next(){if(!this.solved)return false;this.index++;this.solved=false;this.stage=this.complete?'summary':this.kind==='speech'?'listen':'match';return true}}
 const api={Session,shapes,speech,speechBank,planSpeech,shuffleChoices};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WophPlayCore=api;
})(typeof window!=='undefined'?window:globalThis);
