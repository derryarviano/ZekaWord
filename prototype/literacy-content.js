/* Original WOPH pilot content. Objective IDs below are WOPH IDs, not Cambridge codes. */
(function(root){
 const refs={early:'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-early-years/curriculum/',primary:'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/english-as-a-second-language/',foundation:'https://www.gov.uk/government/publications/development-matters--2/development-matters',paud:'https://repositori.kemendikdasmen.go.id/33597/'};
 const objectives={
  'read-picture':{id:'WOPH.READ.02',goal:'Read a familiar word or short clue and connect it to a picture.',readiness:'Can begin matching print to meaning with support.',refs:['early','foundation']},
  'story-first':{id:'WOPH.COMP.03',goal:'Identify the first event after sharing a three-part story.',readiness:'Can follow a short story with a grown-up.',refs:['early','paud']},
  'listen-point':{id:'WOPH.LANG.04',goal:'Recognise familiar spoken words and select their pictures.',readiness:'Can listen and point.',refs:['early','paud']},
  'word-endings':{id:'WOPH.PA.03',goal:'Identify the printed ending of a familiar spoken word.',readiness:'Can compare short written chunks with support.',refs:['early','foundation']},

  blending:{id:'WOPH.DEC.01',goal:'Listen to individual sounds and blend them into a familiar word.',readiness:'Familiar with the sounds in the selected word.',refs:['early','foundation']},
  'sound-hunt':{id:'WOPH.PA.01',goal:'Compare the initial sounds of familiar spoken words.',readiness:'Understands the picture vocabulary.',refs:['early','foundation','paud']},
  syllables:{id:'WOPH.PA.02',goal:'Notice syllable beats in familiar words.',readiness:'Can join in a spoken word and a tapping game.',refs:['early','foundation','paud']},
  transform:{id:'WOPH.ENC.02',goal:'Change one grapheme to make a different word.',readiness:'Can identify the component sounds; not an entry activity for every toddler.',refs:['foundation','primary']},
  sentences:{id:'WOPH.LANG.03',goal:'Reconstruct a meaningful sentence with spoken support.',readiness:'Understands the sentence orally; written tokens may be adult-supported.',refs:['early','primary','paud']},
  reader:{id:'WOPH.READ.01',goal:'Share a short text and answer a literal meaning question.',readiness:'Shared reading first; independent decoding requires the listed correspondences.',refs:['early','foundation','primary']},
  comprehension:{id:'WOPH.COMP.01',goal:'Listen to a familiar story and recall actions and purposes.',readiness:'Can attend to a short supported story; answers can be heard aloud.',refs:['early','primary','paud']},
  'my-book':{id:'WOPH.COMP.02',goal:'Choose a setting, character and object to compose and retell a short story.',readiness:'Can communicate choices through pointing or speech.',refs:['early','paud']}
 };
 const words={
  en:[['cat','cat',1,'k'],['sun','sun',1,'s'],['bus','bus',1,'b'],['apple','apple',2,'æ'],['moon','moon',1,'m'],['yam','yam',1,'j']],
  id:[['api','fire',2,'a'],['ubi','yam',2,'u'],['bus','bus',1,'b'],['kucing','cat',2,'k'],['matahari','sun',4,'m'],['apel','apple',2,'a'],['bulan','moon',2,'b']]
 };
 const vocabulary=Object.fromEntries(Object.entries(words).map(([lang,rows])=>[lang,rows.map(([word,art,syllables,onset])=>({word,art,syllables,onset}))]));
 // Explicit syllable segmentation; no guess based on spelling or vowel counting.
 const beats={en:{cat:['cat'],sun:['sun'],bus:['bus'],apple:['ap','ple'],moon:['moon'],yam:['yam']},id:{api:['a','pi'],ubi:['u','bi'],bus:['bus'],kucing:['ku','cing'],matahari:['ma','ta','ha','ri'],apel:['a','pel'],bulan:['bu','lan']}};
 const scenarios={
  market:[['Wopi goes to the market.','Wopi chooses apples.','Wopi puts them in a bag.'],['Wopi pergi ke pasar.','Wopi memilih apel.','Wopi memasukkannya ke tas.'],['apples','a bag','the market'],['apel','tas','pasar'],'I buy apples.','Aku membeli apel.'],
  school:[['Bipi goes to school.','The teacher shares a book.','Bipi listens to the story.'],['Bipi pergi ke sekolah.','Guru membacakan buku.','Bipi mendengarkan cerita.'],['a book','the teacher','school'],['buku','guru','sekolah'],'I read a book.','Aku membaca buku.'],
  zoo:[['Mimo visits the zoo.','Mimo sees a zebra.','The keeper cares for the animals.'],['Mimo pergi ke kebun binatang.','Mimo melihat zebra.','Perawat satwa merawat hewan.'],['a zebra','the keeper','the zoo'],['zebra','perawat satwa','kebun binatang'],'I see a zebra.','Aku melihat zebra.'],
  home:[['Wopi is at home.','Wopi finds a cup.','Wopi puts the cup on the table.'],['Wopi berada di rumah.','Wopi menemukan gelas.','Wopi meletakkan gelas di meja.'],['a cup','the table','home'],['gelas','meja','rumah'],'I see a cup.','Aku melihat gelas.'],
  garden:[['Bipi visits the garden.','Bipi plants a seed.','Bipi waters the seed.'],['Bipi pergi ke kebun.','Bipi menanam benih.','Bipi menyiram benih.'],['a seed','water','the garden'],['benih','air','kebun'],'I water a seed.','Aku menyiram benih.'],
  farm:[['Mimo visits the farm.','Mimo sees a cow.','The farmer cares for the cow.'],['Mimo pergi ke peternakan.','Mimo melihat sapi.','Peternak merawat sapi.'],['a cow','the farmer','the farm'],['sapi','peternak','peternakan'],'I see a cow.','Aku melihat sapi.'],
  kitchen:[['Wopi visits the kitchen.','The cook puts food in a bowl.','Wopi helps mix the food.'],['Wopi pergi ke dapur.','Juru masak menaruh makanan di mangkuk.','Wopi membantu mengaduk makanan.'],['food','a bowl','the kitchen'],['makanan','mangkuk','dapur'],'I mix the food.','Aku mengaduk makanan.'],
  park:[['Bipi goes to the park.','Bipi sees a friend.','They take turns on the slide.'],['Bipi pergi ke taman.','Bipi bertemu teman.','Mereka bergantian bermain perosotan.'],['a friend','the slide','the park'],['teman','perosotan','taman'],'I can hop.','Aku bisa melompat.'],
  clinic:[['Wopi brings a teddy to the clinic.','The doctor checks the teddy.','Wopi gives the teddy a hug.'],['Wopi membawa boneka ke klinik.','Dokter memeriksa boneka.','Wopi memeluk boneka.'],['a teddy','the doctor','the clinic'],['boneka','dokter','klinik'],'I can help.','Aku bisa membantu.'],
  fire:[['Bipi visits the fire station.','The firefighter checks the hose.','The team gets ready to help.'],['Bipi pergi ke pos pemadam.','Pemadam memeriksa selang.','Tim bersiap untuk menolong.'],['a hose','the firefighter','the fire station'],['selang','pemadam','pos pemadam'],'We can help.','Kami bisa membantu.'],
  workshop:[['Mimo visits the workshop.','The mechanic checks a wheel.','The toy car is ready to roll.'],['Mimo pergi ke bengkel.','Montir memeriksa roda.','Mobil mainan siap berjalan.'],['a wheel','the mechanic','the workshop'],['roda','montir','bengkel'],'We fix a van.','Kami memperbaiki mobil.'],
  transport:[['Wopi waits at the bus stop.','The driver stops the bus.','Wopi gets on with a grown-up.'],['Wopi menunggu di halte.','Sopir menghentikan bus.','Wopi naik bersama pendamping.'],['a bus','the driver','the bus stop'],['bus','sopir','halte'],'I ride a bus.','Aku naik bus.']
 };
 // Questions explicitly authored to match each story; answer order is varied later.
 const storyQuestions={
  market:[['What does Wopi choose?','What holds the apples?','Where does Wopi shop?'],['Apa yang dipilih Wopi?','Apa tempat membawa apelnya?','Di mana Wopi berbelanja?']],
  school:[['What does the teacher share?','Who shares the book?','Where does Bipi go?'],['Apa yang dibacakan guru?','Siapa yang membacakan buku?','Ke mana Bipi pergi?']],
  zoo:[['Which animal does Mimo see?','Who cares for the animals?','Where does Mimo visit?'],['Hewan apa yang dilihat Mimo?','Siapa yang merawat hewan?','Ke mana Mimo pergi?']],
  home:[['What does Wopi find?','Where does Wopi put the cup?','Where is Wopi?'],['Apa yang ditemukan Wopi?','Di mana Wopi meletakkan gelas?','Di mana Wopi berada?']],
  garden:[['What does Bipi plant?','What does the seed receive?','Where does Bipi visit?'],['Apa yang ditanam Bipi?','Apa yang diberikan pada benih?','Ke mana Bipi pergi?']],
  farm:[['Which animal does Mimo see?','Who cares for the cow?','Where does Mimo visit?'],['Hewan apa yang dilihat Mimo?','Siapa yang merawat sapi?','Ke mana Mimo pergi?']],
  kitchen:[['What does Wopi help mix?','What holds the food?','Where does Wopi visit?'],['Apa yang diaduk Wopi?','Apa tempat makanannya?','Ke mana Wopi pergi?']],
  park:[['Who does Bipi meet?','What do the friends take turns on?','Where does Bipi go?'],['Siapa yang ditemui Bipi?','Apa yang dimainkan bergantian?','Ke mana Bipi pergi?']],
  clinic:[['What does Wopi bring?','Who checks the teddy?','Where does Wopi bring the teddy?'],['Apa yang dibawa Wopi?','Siapa yang memeriksa boneka?','Ke mana Wopi membawa boneka?']],
  fire:[['What does the firefighter check?','Who checks the hose?','Where does Bipi visit?'],['Apa yang diperiksa pemadam?','Siapa yang memeriksa selang?','Ke mana Bipi pergi?']],
  workshop:[['What does the mechanic check?','Who checks the wheel?','Where does Mimo visit?'],['Apa yang diperiksa montir?','Siapa yang memeriksa roda?','Ke mana Mimo pergi?']],
  transport:[['What does Wopi ride?','Who stops the bus?','Where does Wopi wait?'],['Apa yang dinaiki Wopi?','Siapa yang menghentikan bus?','Di mana Wopi menunggu?']]
 };
 const alternatives={en:[['a book','a cup','a leaf'],['a bed','a book','a bag'],['the kitchen','the park','the school']],id:[['buku','gelas','daun'],['kasur','buku','tas'],['dapur','taman','sekolah']]};
 function shuffled(items,seed){const n=seed%items.length;return items.slice(n).concat(items.slice(0,n))}
 function choices(target,others,seed){const normalize=s=>s.toLowerCase().replace(/^(a|an|the) /,'');const seen=new Set([normalize(target)]);const distractors=others.filter(x=>{const key=normalize(x);if(seen.has(key))return false;seen.add(key);return true}).slice(0,2);return shuffled([target,...distractors],seed).map(value=>({value,label:value}))}
 const secondDistractors={en:{market:['a box','a cup'],school:['the doctor','the driver'],zoo:['the cook','the teacher'],home:['the chair','the floor'],garden:['milk','sand'],farm:['the doctor','the teacher'],kitchen:['a bag','a plate'],park:['the swing','the bench'],clinic:['the teacher','the driver'],fire:['the teacher','the farmer'],workshop:['the doctor','the cook'],transport:['the teacher','the cook']},id:{market:['kotak','gelas'],school:['dokter','sopir'],zoo:['juru masak','guru'],home:['kursi','lantai'],garden:['susu','pasir'],farm:['dokter','guru'],kitchen:['tas','piring'],park:['ayunan','bangku'],clinic:['guru','sopir'],fire:['guru','peternak'],workshop:['dokter','juru masak'],transport:['guru','juru masak']}};
 function storyRounds(lang,worldId){const id=scenarios[worldId]?worldId:'market',s=scenarios[id],n=lang==='id'?1:0;return s[n+2].map((answer,i)=>({type:'story',worldId:id,pages:i===0?s[n]:[],question:storyQuestions[id][n][i],answer,choices:choices(answer,i===1?secondDistractors[lang][id]:alternatives[lang][i],i+1),assessment:'listening-comprehension'}))}
 const readingItems=[
  ["book", "book", "buku", "We turn its pages.", "Halamannya bisa dibalik.", "ook", "ku"],
  ["cup", "cup", "gelas", "We drink from it.", "Benda ini dipakai untuk minum.", "up", "las"],
  ["fish", "fish", "ikan", "It swims in water.", "Hewan ini berenang di air.", "ish", "kan"],
  ["hat", "hat", "topi", "We wear it on our head.", "Benda ini dipakai di kepala.", "at", "pi"],
  ["leaf", "leaf", "daun", "It grows on a tree.", "Ini tumbuh pada ranting pohon.", "eaf", "un"],
  ["cat", "cat", "kucing", "It says meow.", "Hewan ini mengeong.", "at", "cing"],
  ["sock", "sock", "kaus kaki", "We wear it on a foot.", "Benda ini dipakai pada kaki.", "ock", "ki"],
  ["ball", "ball", "bola", "We kick it in a game.", "Benda ini ditendang saat bermain.", "all", "la"],
  ["bus", "bus", "bus", "It carries many passengers.", "Kendaraan ini membawa banyak penumpang.", "us", "bus"],
  ["map", "map", "peta", "It shows where places are.", "Benda ini menunjukkan letak tempat.", "ap", "ta"],
  ["wheel", "wheel", "roda", "It turns under a car.", "Bagian ini berputar di bawah mobil.", "eel", "da"],
  ["bag", "bag", "tas", "We carry things inside it.", "Benda ini dipakai membawa barang.", "ag", "tas"],
  ["pen","pen","pena","We can write with it.","Benda ini dipakai untuk menulis.","en","na"],
  ["lamp","lamp","lampu","It lights up the room.","Benda ini menerangi ruangan.","amp","pu"],
  ["carrot","carrot","wortel","This vegetable grows under the soil.","Sayur ini tumbuh di dalam tanah.","rot","tel"],
  ["rabbit","rabbit","kelinci","This animal has long ears and hops.","Hewan ini bertelinga panjang dan suka melompat.","bit","ci"],
  ["banana","banana","pisang","Peel this fruit before eating it.","Kupas buah ini sebelum dimakan.","na","sang"],
  ["helmet","helmet","helm","It protects your head on a bike ride.","Benda ini melindungi kepala saat bersepeda.","met","helm"]
 ];
 // Short phrases add a reading step between a single word and a full clue.
 const readingPhrases=[
  ['a book to read','buku untuk dibaca'],
  ['a cup for water','gelas untuk air'],
  ['a fish that swims','ikan yang berenang'],
  ['a hat for your head','topi untuk kepala'],
  ['a leaf from a tree','daun dari pohon'],
  ['a cat that meows','kucing yang mengeong'],
  ['a sock for your foot','kaus kaki untuk dipakai'],
  ['a ball to kick','bola untuk ditendang'],
  ['a bus with passengers','bus yang membawa penumpang'],
  ['a map to find a place','peta untuk mencari tempat'],
  ['a wheel that turns','roda yang berputar'],
  ['a bag to carry things','tas untuk membawa barang'],
  ['a pen for writing','pena untuk menulis'],['a lamp for reading','lampu untuk membaca'],
  ['a carrot from the garden','wortel dari kebun'],['a rabbit with long ears','kelinci bertelinga panjang'],
  ['a banana for a snack','pisang untuk camilan'],['a helmet for cycling','helm untuk bersepeda']
 ];
 // Familiar neighbouring objects make the later choices less obvious.
 const relatedPictures=[
  ['map','bag'],['bag','hat'],['cat','leaf'],['sock','bag'],
  ['fish','map'],['fish','hat'],['hat','ball'],['sock','wheel'],
  ['wheel','map'],['book','bag'],['bus','ball'],['book','cup'],
  ['book','map'],['book','cup'],['leaf','banana'],['cat','fish'],['carrot','leaf'],['hat','wheel']
 ];
 function pictureChoices(row,i,stage,en){
  const others=stage===0?[readingItems[(i+1)%readingItems.length],readingItems[(i+5)%readingItems.length]]:
   relatedPictures[i].map(art=>readingItems.find(item=>item[0]===art));
  return shuffled([row,...others],i+stage+1).map(item=>({value:item[en?1:2],label:item[en?1:2],art:item[0]}));
 }
 function picturePractice(engine,en,stage){
  const listening=engine==='listen-point',languageIndex=en?0:1;
  return readingItems.map((row,i)=>{
   const answer=row[en?1:2];
   const cue=[answer,readingPhrases[i][languageIndex],row[en?3:4]][stage];
   const unit=stage===0?(en?'word':'kata'):(en?'clue':'petunjuk');
   return {type:'choice',question:listening?(en?'Listen and point':'Dengar dan tunjuk'):(en?'Read and match':'Baca dan cocokkan'),
    cue,hideCue:listening,hideChoiceLabels:true,answer,choices:pictureChoices(row,i,stage,en),spokenPrompt:cue,readingStage:stage,
    introPrompt:listening?null:(en?'Read the '+unit+', or tap it to hear it.':'Baca '+unit+'nya, atau ketuk untuk mendengarnya.'),
    instruction:listening?(en?'Tap the picture that matches what you hear.':'Ketuk gambar yang cocok dengan yang kamu dengar.'):(en?'Choose the picture that matches the '+unit+'.':'Pilih gambar yang cocok dengan '+unit+'.'),
    assessment:listening?(stage===0?'spoken-word-recognition':'spoken-meaning-with-support'):'print-to-meaning-with-support'};
  });
 }
 function endingPractice(en,stage){
  const word=row=>row[en?1:2];
  const chunk=row=>row[en?5:6];
  const ending=stage===0?row=>word(row).slice(-1):chunk;
  // "Finish the word" needs a visible start: skip words whose ending is the
  // whole word (bus, tas, helm), which would show only "…".
  const rows=stage===2?readingItems.filter(row=>ending(row)!==word(row)):readingItems;
  return rows.map((row,i)=>{
   const answer=ending(row),whole=word(row),missing=stage===2;
   const alternatives=[...new Set(readingItems.map(ending))].filter(value=>value!==answer);
   const offset=i%alternatives.length;
   const choices=shuffled([answer,alternatives[offset],alternatives[(offset+1)%alternatives.length]],i+1).map(value=>({value,label:value}));
   const question=missing?(en?'Finish the word':'Lengkapi katanya'):
    stage===0?(en?'What is the last letter?':'Apa huruf terakhirnya?'):(en?'Which letters end the word?':'Bagian mana yang ada di akhir kata?');
   const instruction=missing?(en?'Listen to the word. Tap the missing ending.':'Dengarkan katanya. Ketuk bagian akhir yang hilang.'):
    (en?'Look at the end of the word. Tap the match.':'Lihat akhir katanya. Ketuk pilihan yang cocok.');
   return {type:'choice',question,cue:missing?(whole.slice(0,-answer.length))+'…':whole,cueArt:row[0],
    answer,choices,instruction,spokenPrompt:whole,choiceAudio:false,readingStage:stage,assessment:missing?'complete-written-ending':'printed-ending-match'};
  });
 }
 // Year-end holiday set (Christmas & New Year). Only words that already have
 // approved 3D art and narration in both languages, so every round is
 // pictured and voiced. ['art','English','Indonesian'].
 const holidayItems=[
  ['sock','sock','kaus kaki'],['ball','ball','bola'],['lamp','lamp','lampu'],
  ['teddy','teddy','boneka'],['book','book','buku'],['bag','bag','tas'],['moon','moon','bulan'],
  ['sun','sun','matahari'],['car','car','mobil']
 ];
 function holidayPractice(engine,en){
  const listening=engine==='listen-point',word=row=>row[en?1:2];
  return holidayItems.map((row,i)=>{
   const others=[holidayItems[(i+3)%holidayItems.length],holidayItems[(i+7)%holidayItems.length]];
   const choices=shuffled([row,...others],i+1).map(r=>({value:word(r),label:word(r),art:r[0]}));
   return {type:'choice',question:listening?(en?'Listen and point':'Dengar dan tunjuk'):(en?'Read and match':'Baca dan cocokkan'),
    cue:word(row),hideCue:listening,hideChoiceLabels:true,answer:word(row),choices,spokenPrompt:word(row),readingStage:0,introPrompt:null,
    instruction:listening?(en?'Tap the picture that matches what you hear.':'Ketuk gambar yang cocok dengan yang kamu dengar.'):(en?'Choose the picture that matches the word.':'Pilih gambar yang cocok dengan kata.'),
    assessment:listening?'spoken-word-recognition':'print-to-meaning-with-support',season:'holiday'};
  });
 }
 function readingPractice(engine,en){
  // Keep the original question positions so existing practice history stays valid.
  const stages=engine==='word-endings'?[1,0,2]:engine==='read-picture'?[0,2,1]:[0,1,2];
  const groups=stages.map(stage=>engine==='word-endings'?endingPractice(en,stage):picturePractice(engine,en,stage));
  return [...groups.flatMap(group=>group.slice(0,12)),...groups.flatMap(group=>group.slice(12))];

 }
 const extraSequences=[
  ['book',['I take a book from the shelf.','I turn the pages.','I put the book back.'],['Aku mengambil buku dari rak.','Aku membalik halamannya.','Aku mengembalikan buku ke rak.']],
  ['carrot',['We pick a carrot.','We wash the carrot.','A grown-up cuts it for a snack.'],['Kami memetik wortel.','Kami mencuci wortel.','Orang dewasa memotongnya untuk camilan.']],
  ['helmet',['I put on my helmet.','I ride with a grown-up.','I take off my helmet when we stop.'],['Aku memakai helm.','Aku bersepeda bersama pendamping.','Aku melepas helm setelah berhenti.']],
  ['pen',['I pick up a pen.','I draw a line.','I put the pen away.'],['Aku mengambil pena.','Aku menggambar garis.','Aku menyimpan pena.']],
  ['ball',['I roll the ball.','My friend catches it.','My friend rolls it back.'],['Aku menggelindingkan bola.','Temanku menangkapnya.','Temanku menggelindingkannya kembali.']],
  ['banana',['I peel a banana.','I share it with my friend.','We put the peel in the bin.'],['Aku mengupas pisang.','Aku berbagi pisang dengan temanku.','Kami membuang kulitnya ke tempat sampah.']]
 ];
 function sequenceStories(en){
  const prompts=en?['What happened first?','What happened last?','What happened in the middle?']:
   ['Apa yang terjadi pertama?','Apa yang terjadi terakhir?','Apa yang terjadi di tengah cerita?'];
  const makeRound=(pages,art,position,stage,i)=>({type:'story',...art,pages,question:prompts[stage],answer:pages[position],readingStage:stage,
   choices:shuffled(pages,i+stage+1).map(value=>({value,label:value})),assessment:'supported-story-sequence'});
  const positions=[0,2,1];
  const familiar=positions.flatMap((position,stage)=>Object.entries(scenarios).map(([worldId,scenario],i)=>
   makeRound(scenario[en?0:1],{worldId},position,stage,i)));
  const extra=positions.flatMap((position,stage)=>extraSequences.map(([art,english,indonesian],i)=>
   makeRound(en?english:indonesian,{art},position,stage,i)));
  return [...familiar,...extra];
 }
 function makeCourse(engine,language='en',worldId=null){
  const lang=language==='id'?'id':'en',en=lang==='en',bank=vocabulary[lang];let rounds=[];
  if(worldId==='holiday'&&['read-picture','listen-point'].includes(engine))rounds=holidayPractice(engine,en);
  else if(['read-picture','listen-point','word-endings'].includes(engine))rounds=readingPractice(engine,en);
  else if(engine==='story-first')rounds=sequenceStories(en);
  else if(engine==='sound-hunt'){
   const cues=en?{cat:'cup',sun:'sock',bus:'bag',apple:'ant',moon:'map',yam:'yellow'}:{api:'ayam',ubi:'ular',bus:'baju',kucing:'kaki',matahari:'meja',apel:'awan',bulan:'buku'};
   const cueArt=en?{cup:'cup',sock:'sock',bag:'bag',ant:'ant',map:'map'}:{ayam:'hen',ular:'snake',baju:'shirt',kaki:'foot',meja:'table',awan:'cloud',buku:'book'};
   rounds=bank.map((w,i)=>({type:'choice',cueArt:cueArt[cues[w.word]],cueColor:cues[w.word]==='yellow'?'#f2c531':null,question:en?'Which starts like':'Mana yang bunyi awalnya seperti',cue:cues[w.word],word:w.word,answer:w.word,choices:shuffled([w,...bank.filter(o=>o.onset!==w.onset).slice(0,2)],i+1).map(x=>({value:x.word,label:x.word,art:x.art})),assessment:'initial-sound'}));
   const extra=en?[[['hat','hat','h'],'hen','hen'],[['hen','hen','h'],'hat','hat'],[['cup','cup','k'],'cat','cat'],[['fish','fish','f'],'foot','foot'],[['book','book','b'],'bus','bus'],[['map','map','m'],'moon','moon'],[['sock','sock','s'],'sun','sun'],[['ant','ant','æ'],'apple','apple']]:[[['buku','book','b'],'bus','bus'],[['ayam','hen','a'],'api','fire'],[['ular','snake','u'],'ubi','yam'],[['baju','shirt','b'],'bulan','moon'],[['meja','table','m'],'matahari','sun'],[['kaki','foot','k'],'kucing','cat'],[['awan','cloud','a'],'apel','apple']];
   for(const [[word,art,onset],cue,picture] of extra){const target={word,art,onset};const opts=[target,...bank.filter(w=>w.onset!==onset).slice(0,2)];rounds.push({type:'choice',cueArt:picture,question:en?'Which starts like':'Mana yang bunyi awalnya seperti',cue,word,answer:word,choices:opts.map(x=>({value:x.word,label:x.word,art:x.art})),assessment:'initial-sound'})}
  }else if(engine==='syllables'){
   const extra=en?[['cup','cup',['cup']],['book','book',['book']],['leaf','leaf',['leaf']],['zebra','zebra',['ze','bra']],['teddy','teddy',['ted','dy']],['wheel','wheel',['wheel']],['table','table',['ta','ble']],['fish','fish',['fish']],['hat','hat',['hat']],['bag','bag',['bag']],['kitten','cat',['kit','ten']],['ball','ball',['ball']],['car','car',['car']]]:[['buku','book',['bu','ku']],['daun','leaf',['da','un']],['roda','wheel',['ro','da']],['meja','table',['me','ja']],['ayam','hen',['a','yam']],['ular','snake',['u','lar']],['baju','shirt',['ba','ju']],['ikan','fish',['i','kan']],['topi','hat',['to','pi']],['peta','map',['pe','ta']],['gelas','cup',['ge','las']],['bola','ball',['bo','la']],['mobil','car',['mo','bil']]];
   rounds=[...bank.map(w=>({word:w.word,art:w.art,parts:beats[lang][w.word]})),...extra.map(([word,art,parts])=>({word,art,parts}))].map(w=>({...w,type:'beats',question:en?'Tap the word beats':'Ketuk suku katanya',answer:w.parts.length,assessment:'syllable-count',readiness:w.parts.length===1?'one-beat':'multiple-beats'}));
  }
  else if(engine==='blending'){
   // Authored sounds per word: letter names are never used as phonics audio.
   const sounds=en?{cat:['k','æ','t'],sun:['s','ʌ','n'],bus:['b','ʌ','s'],yam:['j','æ','m'],cup:['k','ʌ','p'],hat:['h','æ','t'],hen:['h','ɛ','n'],map:['m','æ','p'],bag:['b','æ','ɡ'],ant:['æ','n','t'],pen:['p','ɛ','n']}:{api:['a','p','i'],ubi:['u','b','i'],bus:['b','u','s'],buku:['b','u','k','u'],kaki:['k','a','k','i'],peta:['p','ə','t','a'],mata:['m','a','t','a'],roda:['r','o','d','a'],meja:['m','e','dʒ','a'],baju:['b','a','dʒ','u'],topi:['t','o','p','i'],ikan:['i','k','a','n'],bola:['b','o','l','a'],mobil:['m','o','b','i','l'],pena:['p','e','n','a']};
   const extra=en?[['cup','cup'],['hat','hat'],['hen','hen'],['map','map'],['bag','bag'],['ant','ant'],['pen','pen']]:[['buku','book'],['kaki','foot'],['peta','map'],['mata','eyes'],['roda','wheel'],['meja','table'],['baju','shirt'],['topi','hat'],['ikan','fish'],['bola','ball'],['mobil','car'],['pena','pen'],['ubi','yam']];const selected=[...new Map([...bank.filter(w=>w.word.length<=3),...extra.map(([word,art])=>({word,art}))].map(w=>[w.word,w])).values()];rounds=selected.map((w,i)=>({type:'blend',question:en?'Slide, blend, discover':'Geser, satukan, temukan',word:w.word,parts:[...w.word],answer:w.word,choices:shuffled([w,...selected.filter(x=>x.word!==w.word).slice(0,2)],i+1).map(x=>({value:x.word,label:x.word,art:x.art})),assessment:'audio-supported-blending',requiresAdultSounds:false,phonemes:sounds[w.word],graphemes:[...w.word]}));
  }else if(engine==='transform'){
   const pairs=en?[['cat','hat',0],['sun','fun',0],['bus','bun',2],['mat','cat',0],['pan','van',0],['hat','hot',1],['pan','pen',1],['cat','cap',2],['sit','sat',1],['pet','pot',1],['bed','red',0],['pin','pan',1]]:[['tali','tari',2],['batu','baju',2],['sapi','sapu',3],['buku','buka',3],['paku','palu',2],['kaki','kaku',3],['satu','sate',3],['pita','pipa',2],['kota','kata',1],['mata','masa',2],['tahu','tamu',2],['bisa','busa',1]];
   rounds=pairs.map(([from,word,index],i)=>({type:'transform',question:en?'Make a new word':'Buat kata baru',from,word,index,answer:word[index],choices:choices(word[index],[from[index],en?'m':'n','s','b'],i+1),assessment:'grapheme-change',graphemes:[...new Set([...from,...word])]}));
  }else if(engine==='sentences'){
   const ids=worldId?[worldId]:Object.keys(scenarios);rounds=ids.filter(id=>scenarios[id]).flatMap(id=>[scenarios[id][en?4:5],...scenarios[id][en?0:1].slice(0,2)].map(sentence=>({type:'order',worldId:id,question:en?'Build the sentence':'Susun kalimatnya',sentence,tokens:sentence.replace(/\.$/,'').split(' '),assessment:'supported-sentence-order'})));
  }else if(engine==='comprehension'||(engine==='reader'&&worldId))rounds=storyRounds(lang,worldId);
  else if(engine==='reader'){
   rounds=(en?[
    {art:'cat',sceneArt:'cat-room-v1',pages:['A cat.','A cat can sit.','A cat can nap.'],answer:'cat',question:'Who is in this story?',graphemes:['a','c','t','n','s','i','p'],exceptions:['A']},
    {art:'bus',pages:['A bus.','A bus is big.','A bus can stop.'],answer:'bus',question:'What is big?',graphemes:['a','b','u','s','i','g','c','n','t','o','p'],exceptions:['A','is']},
    {art:'sun',pages:['The sun is up.','The sun is hot.','A cat can nap.'],answer:'sun',question:'What is hot?',graphemes:['s','u','n','p','i','h','o','t','a','c'],exceptions:['The','is','A']},
    {art:'cup',sceneArt:'cup-room-v1',pages:['A cup.','The cup is blue.','We can fill the cup.'],answer:'cup',question:'What is blue?',exceptions:['The','is','We']},
    {art:'fish',sceneArt:'fish-water-v1',pages:['A fish.','The fish can swim.','The fish swims in water.'],answer:'fish',question:'What can swim?',exceptions:['The','swims','water']},
    {art:'book',sceneArt:'book-room-v1',pages:['A book.','The book is open.','Let us read together.'],answer:'book',question:'What is open?'},
    {art:'hat',pages:['A hat.','The hat is yellow.','A hat goes on your head.'],answer:'hat',question:'What is yellow?'},
    {art:'leaf',pages:['A leaf.','The leaf is green.','Look at the little leaf.'],answer:'leaf',question:'What is green?'},
    {art:'ball',pages:['A ball.','The ball is red and blue.','We can roll the ball.'],answer:'ball',question:'What can we roll?'},
    {art:'car',pages:['A toy car.','The car is red.','The toy car can roll.'],answer:'car',question:'What is red?'}
   ]:[
    {art:'fire',pages:['Ini api.','Api itu panas.','Lihat api bersama orang dewasa.'],answer:'api',question:'Apa yang panas?'},
    {art:'yam',pages:['Ini ubi.','Ibu membawa ubi.','Ubi untuk dimasak.'],answer:'ubi',question:'Apa yang dibawa ibu?'},
    {art:'bus',pages:['Ini bus.','Bus ada di halte.','Kita naik bersama pendamping.'],answer:'bus',question:'Apa yang ada di halte?'},
    {art:'book',sceneArt:'book-room-v1',pages:['Ini buku.','Buku ini terbuka.','Ayo baca bersama.'],answer:'buku',question:'Apa yang terbuka?'},
    {art:'hat',pages:['Ini topi.','Topi ini kuning.','Topi dipakai di kepala.'],answer:'topi',question:'Apa yang kuning?'},
    {art:'fish',sceneArt:'fish-water-v1',pages:['Ini ikan.','Ikan berenang di air.','Ayo lihat ikannya.'],answer:'ikan',question:'Apa yang berenang?'},
    {art:'cup',sceneArt:'cup-room-v1',pages:['Ini gelas.','Gelas ini biru.','Air dapat dituangkan ke gelas.'],answer:'gelas',question:'Apa yang biru?'},
    {art:'cat',sceneArt:'cat-room-v1',pages:['Ini kucing.','Kucing duduk di rumah.','Kucing bisa beristirahat.'],answer:'kucing',question:'Siapa yang duduk?'},
    {art:'ball',pages:['Ini bola.','Bola berwarna merah dan biru.','Ayo gelindingkan bola.'],answer:'bola',question:'Apa yang bisa digelindingkan?'},
    {art:'car',pages:['Ini mobil mainan.','Mobil mainan ini merah.','Mobil mainan bisa berjalan.'],answer:'mobil',question:'Apa yang berwarna merah?'}
   ]).map((r,i)=>({...r,type:'story',choices:shuffled([{word:r.answer,art:r.art},...bank.filter(w=>w.word!==r.answer).slice(0,2)],i+1).map(w=>({value:w.word,label:w.word,art:w.art})),assessment:'shared-reading-comprehension',readingMode:'shared'}));
  }else if(engine==='my-book')rounds=[{type:'create',question:en?'Make your little book':'Buat buku kecilmu',assessment:'creative-composition'}];
  return {id:`${lang}:${worldId||'starter'}:${engine}:v1`,engine,language:lang,worldId,objective:objectives[engine],review:'pilot-needs-educator-and-audio-review',rounds:rounds.map((r,i)=>({...r,id:`${lang}:${worldId||'starter'}:${engine}:${r.type==='order'?r.worldId+':'+r.sentence:i}`,objectiveId:objectives[engine]?.id}))};
 }
 const bookProps={
  market:['apple','bag','banana'],school:['book','pen','bag'],park:['ball','hat','puppy'],
  home:['cup','lamp','teddy'],garden:['seed','leaf','butterfly'],farm:['hen','rabbit','carrot'],
  kitchen:['cup','banana','carrot'],zoo:['zebra','elephant','tiger'],clinic:['teddy','book','cup'],
  fire:['helmet','wheel','bag'],workshop:['wheel','car','helmet'],transport:['bus','map','bag']
 };
 const bookCharacters=['Wopi','Bipi','Mimo','Lumi'];
 function bookLines(language,place,character,word){
  const where={market:'the market',school:'school',park:'the park',home:'home',garden:'the garden',farm:'the farm',kitchen:'the kitchen',clinic:'the clinic',fire:'the fire station',workshop:'the workshop',zoo:'the zoo',transport:'the bus stop'};
  return language==='id'?[`${character} berada di ${place.name.id.toLowerCase()}.`,`${character} melihat ${word}.`,`${character} berkata halo.`]:[`${character} is at ${where[place.id]}.`,`${character} sees ${word==='sun'?'the':/^[aeiou]/i.test(word)?'an':'a'} ${word}.`,`${character} says hello.`];
 }
 const api={refs,objectives,vocabulary,beats,scenarios,makeCourse,bookProps,bookCharacters,bookLines};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WophLiteracyContent=api;
})(typeof window!=='undefined'?window:globalThis);
