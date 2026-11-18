/* Landing categories. New engines are previews, never presented as completed games. */
window.WophDiscovery={
 topics:[
 ['speech','Speech Booster','Dengar & ucapkan','ear','mint','Dengarkan kata, lalu coba ucapkan bersama pendamping.'],
 ['shapes','Figures & Shapes','Kenali bentuk','puzzle-piece','peach','Kenali bentuk dan namanya lewat gambar serta suara.'],
 ['digits','Digits','Kenali angka','123','sky','Dengarkan nama angka dan hubungkan dengan jumlah benda.'],
 ['twins','Twin Connect','Temukan pasangan','hand-tap','pink','Hubungkan pasangan melalui jalur kotak. Mulai dari gambar kembar, lalu huruf besar–kecil sesuai kesiapan.'],
 ['uppercase','Uppercase','Huruf besar','AB','peach','Kenali bentuk huruf besar, dengarkan bunyinya, lalu telusuri.'],
 ['lowercase','Lowercase','Huruf kecil','ab','mint','Kenali huruf kecil dan bunyinya, lalu coba menelusuri.'],
 ['spelling','Spelling','Susun kata','book-open','sky','Dengarkan kata dan susun hurufnya. Untuk anak yang sudah siap.'],
 ['tracing','Tracing','Telusuri huruf','hand-tap','peach','Ikuti titik dan jalur huruf dengan jari, mulai perlahan bersama pendamping.']
 ],
 places:[['home','Rumah','wopi','peach','pintu · door'],['school','Sekolah','mimo-v1','sky','buku · book'],['garden','Kebun','bipi','mint','daun · leaf'],['city','Kota','lumi-v1','pink','bus · bus']],
 adventures:[['space','Tata surya','star','sky','bulan · moon','Jelajahi kata tentang angkasa: dengar, cocokkan, lalu tulis sesuai kesiapan.'],['digital','Dunia digital aman','lock-key','mint','aman · safe','Cerita ringan tentang meminta bantuan orang tua saat layar terasa membingungkan.'],['ocean','Bawah laut','bird','peach','ikan · fish','Temukan kata tentang laut melalui gambar, suara, dan kegiatan huruf.']],
 icon(name){const icons={...(typeof PHOSPHOR!=='undefined'?PHOSPHOR:window.PHOSPHOR),...window.WOPH_WELCOME_ICONS};return icons[name]||''},
 image(base,id){return `<img class="discovery-category-image" src="${base}category-icons/${id}-v1.png?v=verified-2" alt="" draggable="false">`},
 render(base='assets/',options={}){this.assetBase=base;this.language=options.language==='id'?'id':'en';if(this.language==='en')return this.renderEnglish(base);
 return `<section class="discovery-section"><div class="discovery-heading"><h2>Main & temukan</h2><span>Langkah kecil setiap hari</span></div><div class="discovery-grid">${this.topics.map(([id,name,copy,icon,tone])=>`<button class="discovery-card" data-discovery="${id}"><span class="discovery-art ${tone}" aria-hidden="true">${this.image(base,id)}</span><strong>${name}</strong><small>${copy}</small></button>`).join('')}</div></section><section class="discovery-section"><div class="discovery-heading"><h2>Skill Booster</h2><span>Kata-kata di sekitar kita</span></div><div class="discovery-places">${this.places.map(([id,name,char,tone])=>`<button data-discovery="place-${id}" class="discovery-place ${tone}"><span>${name}<small>Jelajah kata</small></span><img src="${base}${char}.png" alt=""></button>`).join('')}</div></section><section class="discovery-section"><div class="discovery-heading"><h2>Adventure</h2><span>Cerita baru, kata baru</span></div><div class="discovery-adventures">${this.adventures.map(([id,name,icon,tone,word],i)=>`<button class="discovery-adventure ${tone}" data-discovery="adventure-${id}"><span class="adventure-illustration" aria-hidden="true">${this.image(base,id)}</span><span><small>JELAJAH ${String(i+1).padStart(2,'0')}</small><strong>${name}</strong><em>${word}</em></span><span class="adventure-arrow" aria-hidden="true">${this.icon('arrow-right')}</span></button>`).join('')}</div></section>`
 },
 renderEnglish(base){
 const subtitles={speech:'Listen & say',shapes:'Explore shapes',digits:'Hop in number order',twins:'Connect letter pairs',uppercase:'Big letter friends',lowercase:'Little letter friends',spelling:'Build a word',tracing:'Follow the path'};
 const places={home:'Home',school:'School',garden:'Garden',city:'City'};
 const adventures={space:['Solar system','moon'],digital:['A safer digital world','safe'],ocean:['Under the sea','fish']};
 return `<section class="discovery-section"><div class="discovery-heading"><h2>Play & discover</h2><span>One little step at a time</span></div><div class="discovery-grid">${this.topics.map(([id,name,copy,icon,tone])=>`<button class="discovery-card" data-discovery="${id}"><span class="discovery-art ${tone}" aria-hidden="true">${this.image(base,id)}</span><strong>${name}</strong><small>${subtitles[id]}</small></button>`).join('')}</div></section><section class="discovery-section"><div class="discovery-heading"><h2>Skill Booster</h2><span>Words in our world</span></div><div class="discovery-places">${this.places.map(([id,name,char,tone])=>`<button data-discovery="place-${id}" class="discovery-place ${tone}"><span>${places[id]}<small>Explore words</small></span><img src="${base}${char}.png" alt=""></button>`).join('')}</div></section><section class="discovery-section"><div class="discovery-heading"><h2>Adventure</h2><span>A new story. A new discovery.</span></div><div class="discovery-adventures">${this.adventures.map(([id,name,icon,tone],i)=>`<button class="discovery-adventure ${tone}" data-discovery="adventure-${id}"><span class="adventure-illustration" aria-hidden="true">${this.image(base,id)}</span><span><small>EXPLORE ${String(i+1).padStart(2,'0')}</small><strong>${adventures[id][0]}</strong><em>${adventures[id][1]}</em></span><span class="adventure-arrow" aria-hidden="true">${this.icon('arrow-right')}</span></button>`).join('')}</div></section>`
 },
 open(id){
 if(id==='digits'&&window.WophCountPlayer){WophCountPlayer.open({assetBase:this.assetBase||'assets/',language:this.language||'en'});return}
 if(['shapes','speech'].includes(id)&&window.WophPlayPlayer){WophPlayPlayer.open(id,{assetBase:this.assetBase||'assets/',language:this.language||'en'});return}
 if(['uppercase','lowercase'].includes(id)&&window.WophUppercaseJourney){WophUppercaseJourney.open({kind:id,assetBase:this.assetBase||'assets/',language:this.language||'en'});return}
 if(['uppercase','lowercase'].includes(id)&&window.WophLettersPlayer){WophLettersPlayer.open(id,{assetBase:this.assetBase||'assets/',language:this.language||'en'});return}
 if(id==='spelling'&&window.WophSpellingPlayer){WophSpellingPlayer.open({assetBase:this.assetBase||'assets/',language:this.language||'en'});return}
 if(id==='twins'&&window.WophTwinsPlayer){WophTwinsPlayer.open({assetBase:this.assetBase||'assets/',language:this.language||'en'});return}
 if(['tracing','digits'].includes(id)&&window.WophTracePlayer){const base=this.assetBase||'assets/';const lang=this.language||'en';WophTracePlayer.open(id,{assetBase:base,language:lang});return}

 let title,copy,word='';const topic=this.topics.find(t=>t[0]===id);
 if(topic){title=topic[1];copy=topic[5]}
 else if(id.startsWith('place-')){const place=this.places.find(t=>t[0]===id.slice(6));if(!place)return;title='Skill Booster · '+place[1];copy='Temukan benda di '+place[1].toLowerCase()+', dengarkan namanya, lalu mainkan huruf dan katanya.';word=place[4]}
 else{const adventure=this.adventures.find(t=>t[0]===id.slice(10));if(!adventure)return;title=adventure[1];copy=adventure[5];word=adventure[4]}
 let dialog=document.querySelector('#discovery-dialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='discovery-dialog';dialog.className='discovery-dialog';document.body.append(dialog)}
 dialog.innerHTML=`<form method="dialog"><button class="discovery-close" aria-label="Tutup kategori">${this.icon('x')}</button></form><p class="discovery-kicker">PRATINJAU AKTIVITAS</p><h2>${title}</h2><p>${copy}</p>${word?`<div class="discovery-word">${word}</div>`:''}<p class="discovery-development">Kategori ini sedang dirancang. Permainan lengkapnya belum tersedia.</p><form method="dialog"><button class="discovery-return">Kembali menjelajah</button></form>`;dialog.showModal()
 }
};
document.addEventListener('click',event=>{const b=event.target.closest('[data-discovery]');if(b){event.stopImmediatePropagation();WophDiscovery.open(b.dataset.discovery)}},true);
