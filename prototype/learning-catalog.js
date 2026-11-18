/* Stable content IDs. An engine can serve many worlds; a world is not an engine. */
(function(root){
 const engine=(id,en,idName,subtitle,idSubtitle,icon,art,skill,available=false)=>({id,name:{en,id:idName},subtitle:{en:subtitle,id:idSubtitle},icon,art,skill,available});
 const engines=[
  engine('word-board','Wopi’s Writing Board','Papan Tulis Wopi','Copy a word with your finger','Tulis kata dengan jarimu','hand-tap','tracing','writing',true),
  engine('syllable-read','Syllable Steps','Langkah Suku Kata','Listen to parts, then join the word','Dengar suku kata, lalu satukan','book-open',null,'syllable-reading',true),
  engine('letters','Living Letters','Huruf Hidup','Meet your letter friends','Kenalan dengan huruf','ear','uppercase','letter-sounds',true),
  engine('blending','Sound Slide','Luncur Bunyi','Slide sounds into words','Satukan bunyi jadi kata','arrow-right',null,'blending'),
  engine('spelling','Word Workshop','Bengkel Kata','Build a little word','Susun sebuah kata','book-open','spelling','spelling',true),
  engine('tracing','Magic Tracing','Jejak Ajaib','Draw with your finger','Menulis dengan jari','hand-tap','tracing','writing',true),
  engine('reader','Little Reader','Pembaca Kecil','A story you can read','Cerita untuk dibaca','book-open',null,'reading'),
  engine('speech','Speak with Wopi','Bicara bersama Wopi','Listen, then have a go','Dengar, lalu coba ucapkan','speaker-high','speech','speaking',true),
  engine('sound-hunt','Sound Detective','Detektif Bunyi','Find the first sound','Temukan bunyi awal','ear',null,'sound-awareness'),
  engine('syllables','Syllable Beats','Irama Suku Kata','Tap the beats in a word','Ketuk irama kata','hand-tap',null,'syllables'),
  engine('transform','Word Transformer','Ubah Kata','One change, a new word','Ubah huruf, ubah kata','arrow-counter-clockwise',null,'word-building'),
  engine('sentences','Sentence Studio','Studio Kalimat','Make a sentence come alive','Hidupkan sebuah kalimat','speaker-high',null,'sentences'),
  engine('comprehension','Story Detective','Detektif Cerita','Listen, wonder, discover','Dengar, pikirkan, temukan','book-open',null,'comprehension'),
  engine('my-book','My Little Book','Buku Kecilku','Tell a story of your own','Buat ceritamu sendiri','book-open',null,'storytelling'),
  engine("read-picture","Read & Match","Baca dan Cocokkan","Read a short clue and choose a picture","Baca petunjuk pendek lalu pilih gambar","book-open",null,"read-picture",true),
  engine("story-first","Story Sequencing","Urutan Cerita","Read a story and find what happened first","Baca cerita lalu cari kejadian pertama","book-open",null,"story-first",true),
  engine("listen-point","Listen & Point","Dengar dan Tunjuk","Hear a word and tap its picture","Dengar kata lalu ketuk gambarnya","ear",null,"listen-point",true),
  engine("word-endings","Word Endings","Akhir Kata","Read and tap the last part of a word","Baca dan ketuk bagian akhir kata","hand-tap",null,"word-endings",true)
 ];
 const world=(id,en,idName,profession,idProfession,words,idWords,line,idLine,color,missions)=>({id,name:{en,id:idName},profession:{en:profession,id:idProfession},words:{en:words,id:idWords},line:{en:line,id:idLine},color,missions,contentStatus:'pilot'});
 const worlds=[
  world('market','Little Market','Pasar Kecil','Meet the shopkeeper','Kenalan dengan penjual',['apple','bag','buy'],['apel','tas','beli'],'Help Wopi pack a shopping bag.','Bantu Wopi menyiapkan belanja.','coral',['sound-hunt','spelling','speech','sentences','comprehension','my-book']),
  world('school','Happy School','Sekolah Ceria','Meet the teacher','Kenalan dengan guru',['book','pen','read'],['buku','pena','baca'],'A little book is waiting for you.','Ada buku kecil menunggumu.','blue',['letters','tracing','blending','reader','speech','comprehension']),
  world('zoo','A Day at the Zoo','Sehari di Kebun Binatang','Meet the animal keeper','Kenalan dengan perawat satwa',['giraffe','zebra','tall'],['jerapah','zebra','tinggi'],'Help the keeper find the animals.','Bantu perawat menemukan satwa.','mint',['sound-hunt','syllables','speech','sentences','comprehension','my-book']),
  world('home','Our Cozy Home','Rumah Kita','Meet the family','Bersama keluarga',['cup','bed','home'],['gelas','kasur','rumah'],'Get ready for a happy little day.','Bersiap untuk hari yang ceria.','yellow',['letters','sound-hunt','tracing','spelling','speech','comprehension']),
  world('garden','Growing Garden','Kebun Tumbuh','Meet the gardener','Kenalan dengan pekebun',['seed','leaf','grow'],['benih','daun','tumbuh'],'Help a tiny seed begin to grow.','Bantu benih kecil mulai tumbuh.','mint',['sound-hunt','syllables','tracing','speech','sentences','my-book']),
  world('farm','Friendly Farm','Peternakan Ramah','Meet the farmer','Kenalan dengan peternak',['hen','cow','milk'],['ayam','sapi','susu'],'A busy morning on the farm.','Pagi yang sibuk di peternakan.','yellow',['sound-hunt','blending','spelling','speech','reader','comprehension']),
  world('kitchen','Little Kitchen','Dapur Kecil','Meet the cook','Kenalan dengan juru masak',['mix','pan','cook'],['aduk','panci','masak'],'Help make a tasty little meal.','Bantu menyiapkan makanan.','coral',['syllables','spelling','transform','speech','sentences','comprehension']),
  world('park','Playtime Park','Taman Bermain','Meet a new friend','Kenalan dengan teman baru',['run','hop','play'],['lari','lompat','main'],'There is room for everyone to play.','Ayo bermain bersama teman.','blue',['sound-hunt','blending','transform','speech','sentences','my-book']),
  world('clinic','Kindness Clinic','Klinik Ramah','Meet the doctor','Kenalan dengan dokter',['help','rest','well'],['bantu','istirahat','sehat'],'Help a teddy bear feel better.','Bantu boneka beruang merasa nyaman.','pink',['syllables','speech','sentences','reader','comprehension','my-book']),
  world('fire','Friendly Fire Station','Pos Pemadam','Meet the firefighter','Kenalan dengan pemadam',['hat','hose','help'],['topi','selang','bantu'],'Get the team ready to help.','Bantu tim bersiap menolong.','coral',['letters','blending','spelling','speech','comprehension','my-book']),
  world('workshop','Fix-it Workshop','Bengkel Perbaikan','Meet the mechanic','Kenalan dengan montir',['van','fix','wheel'],['mobil','perbaiki','roda'],'Give a little toy car a helping hand.','Bantu memperbaiki mobil mainan.','yellow',['letters','tracing','blending','transform','speech','sentences']),
  world('transport','Around Our Town','Keliling Kota','Meet the bus driver','Kenalan dengan sopir bus',['bus','stop','go'],['bus','berhenti','jalan'],'Help everyone find their stop.','Bantu penumpang menemukan halte.','blue',['sound-hunt','spelling','reader','speech','sentences','comprehension'])
 ];
 const speaking=[
  {id:'word',name:{en:'One little word',id:'Satu kata'},example:'apple',goal:{en:'Listen and try a familiar word.',id:'Dengar dan coba kata yang dikenal.'}},
  {id:'phrase',name:{en:'A little phrase',id:'Frasa pendek'},example:'a red apple',goal:{en:'Put a few meaningful words together.',id:'Gabungkan beberapa kata bermakna.'}},
  {id:'sentence',name:{en:'My first sentence',id:'Kalimat pertamaku'},example:'I want an apple.',goal:{en:'Use a sentence for a real purpose.',id:'Gunakan kalimat untuk menyampaikan keinginan.'}},
  {id:'connected',name:{en:'Two or three sentences',id:'Dua atau tiga kalimat'},example:'I have an apple. It is red. I like it.',goal:{en:'Connect ideas with pictures for support.',id:'Hubungkan gagasan dengan bantuan gambar.'}},
  {id:'story',name:{en:'My little story',id:'Cerita kecilku'},example:'First… Then… Finally…',goal:{en:'Retell a familiar experience in your own words.',id:'Ceritakan pengalaman dengan kata sendiri.'}}
 ];
 engines.forEach(e=>{e.available=true;e.releaseStatus='pilot'});
 const catalog={version:'2026-10-29',engines,worlds,speaking};
 if(typeof module!=='undefined'&&module.exports)module.exports=catalog;
 root.WophLearningCatalog=catalog;
})(typeof window!=='undefined'?window:globalThis);
