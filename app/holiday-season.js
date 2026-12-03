// Served from app/ (backend falls back to app/ for unlisted files).
// Year-end holiday accents (Christmas & New Year) for the production home.
// Active by device date (1 Dec – 10 Jan). QA override: ?season=holiday|off,
// remembered in localStorage. Adds festive decoration and a free holiday
// practice card; the practice runs through WophDiscovery.play, which has no
// premium gate, so every family (free included) can play it.
(function(){
 const KEY='woph-season';
 function override(){
  try{const q=new URLSearchParams(location.search).get('season');if(q==='holiday'||q==='off'){localStorage.setItem(KEY,q);return q}if(q==='auto'){localStorage.removeItem(KEY);return null}return localStorage.getItem(KEY)}catch(_){return null}
 }
 function phase(now=new Date()){
  const forced=override();if(forced==='off')return null;
  const m=now.getMonth(),d=now.getDate();
  if(m===11&&d>=26||m===0&&d<=10)return 'newyear';
  if(m===11)return 'christmas';
  return forced==='holiday'?'christmas':null;
 }
 const current=phase();
 window.WophSeason={phase:current,isHoliday:!!current};
 if(!current)return;
 document.documentElement.classList.add('holiday-season','holiday-'+current);

 const text=(en,id)=>(window.WophDiscovery?.language==='id'?id:en);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const base=()=>window.WophDiscovery?.assetBase||'assets/';
 const bulbs=['#e94b4b','#f6c343','#3fae6a','#4a8fe7','#f08bd0','#f6c343','#e94b4b','#3fae6a','#4a8fe7'];

 function garland(){
  const el=document.createElement('div');el.className='holiday-garland';el.setAttribute('aria-hidden','true');
  el.innerHTML=`<svg viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 6 Q50 30 100 10 T200 10 T300 10 T400 6" fill="none" stroke="#2f6b3f" stroke-width="2.5"/></svg>`+
   bulbs.map((c,i)=>`<i style="--x:${6+i*11}%;--c:${c};--d:${(i%3)*0.6}s"></i>`).join('')+
   Array.from({length:10},(_,i)=>`<b style="--x:${(i*37)%100}%;--s:${6+(i*5)%7}px;--t:${7+(i%4)*2}s;--w:${(i*1.3)%6}s"></b>`).join('');
  return el;
 }
 function hat(){const s=document.createElement('span');s.className='holiday-hat';s.setAttribute('aria-hidden','true');
  s.innerHTML=`<svg viewBox="0 0 64 48"><path d="M8 38 C14 14 34 2 52 10 L58 30 Z" fill="#e23b3b"/><path d="M52 10 Q62 14 58 30" fill="#c42c2c"/><rect x="2" y="34" width="50" height="11" rx="5.5" fill="#fff"/><circle cx="57" cy="32" r="6" fill="#fff"/></svg>`;return s}
 function card(){
  const isNY=current==='newyear';
  const el=document.createElement('section');el.className='holiday-card';el.setAttribute('aria-labelledby','holiday-card-title');
  el.innerHTML=`<div class="holiday-card-copy"><small>${esc(isNY?text('HAPPY NEW YEAR','SELAMAT TAHUN BARU'):text('MERRY CHRISTMAS','SELAMAT NATAL'))} · ${esc(text('FREE FOR EVERYONE','GRATIS UNTUK SEMUA'))}</small>
   <strong id="holiday-card-title">${esc(text('Year-end holiday adventure','Petualangan Libur Akhir Tahun'))}</strong>
   <em>${esc(text('Find the holiday gifts with Wopi!','Temukan hadiah liburan bersama Wopi!'))}</em></div>
   <div class="holiday-gifts" aria-hidden="true">${['teddy','ball','book'].map(a=>`<img src="${base()}words/${a}-3d-v2.webp" alt="" draggable="false">`).join('')}</div>
   <div class="holiday-actions"><button type="button" data-holiday="listen-point">🎧 ${esc(text('Listen & point','Dengar & tunjuk'))}</button><button type="button" data-holiday="read-picture">📖 ${esc(text('Read & match','Baca & cocokkan'))}</button></div>`;
  el.addEventListener('click',e=>{const b=e.target.closest('[data-holiday]');if(!b)return;window.WophAudio?.tap?.();window.WophDiscovery?.play(b.dataset.holiday,'holiday')});
  return el;
 }
 function decorate(){
  const home=document.querySelector('.everyday-home.word-home');if(!home)return;
  if(!home.querySelector(':scope>.holiday-garland'))home.prepend(garland());
  const hero=home.querySelector('.world-hero');
  if(hero&&!hero.querySelector('.holiday-hat'))hero.append(hat());
  if(hero&&!home.querySelector('.holiday-card'))hero.after(card());
 }
 const start=()=>{decorate();new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true})};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
