/* Explicit spoken directions; never infer questions/answers from page text. */
(function(root){
 const phrases={
  trace:['Start at the yellow dot. Follow the arrows with your finger.','Mulai di titik kuning. Ikuti arah panah dengan jarimu.'],
  twins:['Start at a big letter. Draw a path through the empty spaces to its little letter.','Mulai dari huruf besar. Gambar jalur melalui ruang kosong menuju huruf kecil pasangannya.'],
  count:['Start with one. Tap the numbers in order.','Mulai dari satu. Ketuk angka secara berurutan.'],
  letters:['Look at the example. Tap the same letter.','Lihat contohnya. Ketuk huruf yang sama.'],
  spelling:['Listen to the word. Tap the letters to build it.','Dengarkan katanya. Ketuk huruf untuk menyusunnya.'],
  shapes:['Look at the shape. Tap the shape that matches.','Lihat bentuknya. Ketuk bentuk yang sama.'],
  speech:['Listen to the word. Have a go at saying it.','Dengarkan katanya. Coba ucapkan bersama.'],
  order:['Listen to the sentence. Tap the words to put them in order.','Dengarkan kalimatnya. Ketuk kata untuk mengurutkannya.'],
  beats:['Listen to the word. Tap once for each beat you hear.','Dengarkan katanya. Ketuk sekali untuk setiap suku kata.'],
  transform:['Listen to the new word. Change the marked letter.','Dengarkan kata barunya. Ganti huruf yang ditandai.'],
  'pet-intro':['Drag a carrot to my mouth. Brush dusty spots gently. Tap the bed for a little rest.','Seret wortel ke mulutku. Sikat bercak debu dengan lembut. Ketuk tempat tidur untuk beristirahat.'],
  'pet-feed':['Drag the carrot to my mouth.','Seret wortel ke mulutku.'],
  'pet-brush':['Gently brush each dusty spot back and forth a few times.','Sikat setiap bercak debu bolak-balik dengan lembut beberapa kali.'],
  'pet-clean':['All clean! Thank you for brushing gently.','Sudah bersih! Terima kasih sudah menyikat lembut.'],
  'pet-hello':['Hello, little friend!','Halo, teman kecil!'],
  'pet-eat':['Yum! Thank you for feeding me.','Nyam! Terima kasih sudah memberiku makan.'],
  'pet-full':['My tummy is full. Let us play and learn!','Aku sudah kenyang. Ayo bermain dan belajar!'],
  'pet-sleep':['Time for a little rest. Good night!','Waktunya beristirahat sebentar. Selamat tidur!'],
  'pet-wake':['Good morning! I am ready to play.','Selamat pagi! Aku siap bermain.'],
  'pet-earn':['Let us play a learning game to earn more coins.','Ayo selesaikan permainan belajar untuk mendapat koin lagi.']
 };
 let serial=0,timer=null;const introduced=new WeakSet();
 function text(key,language){return phrases[key]?.[language==='id'?1:0]||key}
 function cancel(){serial++;clearTimeout(timer);root.WophNarrator?.cancel()}
 function say(key,language='en',element=null,after=null){cancel();const ticket=serial,copy=text(key,language),valid=()=>ticket===serial&&(!element||element.isConnected);let finished=false,localTimer=null;const done=()=>{if(finished)return;finished=true;clearTimeout(localTimer);if(valid())after?.()};if(!root.SpeechSynthesisUtterance){done();return false}const u=new root.SpeechSynthesisUtterance(copy);root.WophNarrator?.prepare(u,language);u.lang=language==='id'?'id-ID':'en-US';u.onend=done;u.onerror=e=>{if(['interrupted','canceled'].includes(e.error)){finished=true;clearTimeout(localTimer)}else done()};localTimer=setTimeout(done,12000);timer=localTimer;if(root.WophNarrator)root.WophNarrator.speak(u);else if(root.speechSynthesis)root.speechSynthesis.speak(u);else done();return true}
 function once(scope,element,key,language='en',after=null){if(introduced.has(scope)){after?.();return}introduced.add(scope);say(key,language,element,after)}
 const api={phrases,text,say,once,cancel};root.WophChildGuide=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
