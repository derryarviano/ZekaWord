const fs=require('node:fs');
global.WophLearningCatalog=require('../prototype/learning-catalog.js');global.WophSpellingCore=require('../prototype/spelling-core.js');global.WophLiteracyContent=require('../prototype/literacy-content.js');global.WophSyllableContent=require('../prototype/syllable-content.js');require('../prototype/materials-expansion.js');
const guide=require('../prototype/child-guide.js');let requests=[];
const add=(language,text,key=text,phonemes)=>{if(phonemes||(typeof text==='string'&&/[\p{L}\p{N}]/u.test(text)))requests.push({language,text,key,phonemes})};
for(const lang of ['en','id']){
 for(const row of WophSyllableContent[lang]){add(lang,row.word);row.parts.forEach((part,i)=>add(lang,part,'@'+row.word+':'+i,row.phonemes[i]))}
 for(const copy of Object.values(guide.phrases))add(lang,copy[lang==='id'?1:0]);
 // Composed books reuse recorded sentences, instead of generating every
 // possible three-sentence combination or relying on a device voice.
 for(const place of WophLearningCatalog.worlds)for(const character of WophLiteracyContent.bookCharacters){
  const objects=WophLiteracyContent.bookProps[place.id].map(art=>WophMaterialsExpansion.bank(lang).find(item=>item.art===art)).filter(Boolean);
  for(const object of objects)for(const line of WophLiteracyContent.bookLines(lang,place,character,object.word))add(lang,line);
 }
 for(const engine of Object.keys(WophLiteracyContent.objectives))for(const r of WophLiteracyContent.makeCourse(engine,lang).rounds){
  for(const text of [r.word,r.cue,r.question,r.sentence,r.spokenPrompt,r.introPrompt,...(r.tokens||[]),...(r.pages||[]),...(r.choices||[]).map(c=>c.label)])add(lang,text);
  if(r.type==='blend')r.phonemes.forEach((sound,i)=>add(lang,r.parts[i],'@blend:'+r.word+':'+i,sound));
  if(r.cue)add(lang,`${r.question} ${r.cue}?`);
  if(r.type==='transform')add(lang,lang==='en'?`Change ${r.from} to ${r.word}.`:`Ubah ${r.from} menjadi ${r.word}.`);
 }
 for(const item of WophSpellingCore.banks[lang])add(lang,item.word);
 for(const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')for(const text of lang==='en'?[`Find the big letter ${letter}.`,`Find the little letter ${letter}.`,`Letter ${letter}`]:[`Cari huruf besar ${letter}.`,`Cari huruf kecil ${letter}.`,`Huruf ${letter}`])add(lang,text);
 for(let n=0;n<=30;n++)add(lang,String(n));
 for(const line of lang==='en'?['Tap each part. Then say the whole word.','Find the picture for the word you heard.','Listen to the whole word.','Great trying!','Try another picture.','You read it in little steps!']:['Ketuk setiap suku kata. Lalu ucapkan kata utuhnya.','Cari gambar untuk kata yang kamu dengar.','Dengarkan kata utuhnya.','Hebat, kamu sudah mencoba!','Coba gambar lainnya.','Kamu membacanya selangkah demi selangkah!'])add(lang,line);
}
// Literal bilingual UI speech also changes when players evolve. Include it in
// the recording inventory so new instructions cannot silently fall back to TTS.
const literal="('(?:\\\\.|[^'\\\\])*'|\"(?:\\\\.|[^\"\\\\])*\")";
const bilingual=new RegExp('\\bt\\(\\s*'+literal+'\\s*,\\s*'+literal+'\\s*\\)','g');
for(const name of fs.readdirSync('prototype').filter(n=>/(?:player|word-board)\.js$/.test(n))){
 const source=fs.readFileSync('prototype/'+name,'utf8');
 for(const match of source.matchAll(bilingual)){
  const values=match.slice(1,3).map(value=>Function('"use strict";return ('+value+')')());
  values.forEach((text,i)=>add(i?'id':'en',text));
 }
}
requests=[...new Map(requests.map(r=>[r.language+'|'+r.key,r])).values()];
fs.mkdirSync('design/materials-v2',{recursive:true});fs.writeFileSync('design/materials-v2/audio-requests.json',JSON.stringify(requests,null,2));console.log({total:requests.length,en:requests.filter(r=>r.language==='en').length,id:requests.filter(r=>r.language==='id').length});
