/* Connected-account access policy. Never trusts a local premium purchase flag. */

(function(root){

 const FREE=new Set(["uppercase", "lowercase", "twins", "syllable-read", "spelling", "reader", "tracing", "word-board", "speech", "shapes", "my-pet", "speaking-path", "all-worlds", "store", "wardrobe", "collection", "letters", "world-home", "world-market", "world-school", "world-holiday"]);

 const plans=[{id:'monthly',months:1,priceIDR:10000,trialDays:7},{id:'six-months',months:6,priceIDR:30000},{id:'annual',months:12,priceIDR:49000}];

 const permitted=(id,premium)=>premium||FREE.has(id)||id==='all-worlds';

 const access={productId:'woph_family',plans,free:[...FREE],configured:false,premium:false,expires:0,

  configure({premium=false,expires=0,onParent=()=>{}}){this.configured=true;this.premium=Boolean(premium);this.expires=expires;this.onParent=onParent},

  active(){return this.premium&&this.expires*1000>Date.now()},

  allowed(id){return !this.configured||permitted(id,this.active())},

  install(discovery){if(discovery._premiumGuard)return;discovery._premiumGuard=true;for(const method of ['open','play','openEngine','openWorld','marketQuest']){const original=discovery[method];if(!original)continue;discovery[method]=function(id,...args){const key=['openWorld','marketQuest'].includes(method)?'world-'+id:id;const context=['play','openEngine'].includes(method)?args[0]:null;if(context&&!access.allowed('world-'+context))return access.notice(discovery);if(!access.allowed(key)&&!(context&&access.allowed('world-'+context)))return access.notice(discovery);return original.call(this,id,...args)}}

   function badge(html,id){
    const free=permitted(id,false),locked=!access.allowed(id);
    const label=free?discovery.text('Free','Gratis'):locked?'Premium':discovery.text('Included','Terbuka');
    return html.replace('<button ',`<button data-access="${free?'free':locked?'premium':'unlocked'}" `).replace(/(<strong>)/,`<span class="access-badge ${locked?'is-premium':'is-free'}">${locked?discovery.icon('lock-key'):''}${label}</span>$1`);
   }

   const original=discovery.gameCard;discovery.gameCard=function(game,...args){return badge(original.call(this,game,...args),game.id)};

   const world=discovery.worldCard;discovery.worldCard=function(w,...args){return badge(world.call(this,w,...args),'world-'+w.id)};

   const next=discovery.nextIdea;discovery.nextIdea=function(){const result=next.call(this);return access.allowed(result.id)?result:this.games().find(g=>g.id==='uppercase')};

  },

  notice(discovery){const d=discovery.sheet('premium-parent-notice',discovery.text('A grown-up can help','Minta bantuan orang tua'),`<p>${discovery.text('This activity is in the family pack. You can keep playing your free activities.','Kegiatan ini ada dalam paket keluarga. Kamu tetap bisa bermain kegiatan gratis.')}</p><button class="discovery-return" data-premium-parent>${discovery.text('For parents','Untuk orang tua')}</button><form method="dialog"><button class="discovery-return">${discovery.text('Back to play','Kembali bermain')}</button></form>`);d.querySelector('[data-premium-parent]').onclick=()=>{d.close();this.onParent()}},

  checkoutMarkup({language='en',offers=[],busy=false,loading=false,message='',selectedToken='',premium=false,expires=0}={}){
   const t=(en,id)=>language==='id'?id:en;
   const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const period=value=>{
    const parts=/^P(\d+)([DWMY])$/.exec(value);
    if(!parts)return t('billing period','periode tagihan');
    const singular=parts[1]==='1';
    const labels={D:t(singular?'day':'days','hari'),W:t(singular?'week':'weeks','minggu'),M:t(singular?'month':'months','bulan'),Y:t(singular?'year':'years','tahun')};
    return parts[1]+' '+labels[parts[2]];
   };
   const names={monthly:t('Monthly','Bulanan'),'six-months':t('6 months','6 bulan'),annual:t('Annual','Tahunan')};
   const support=`<a class="billing-help" href="mailto:admin@zeka.co.id">${t('Need help? Contact WOPH','Butuh bantuan? Hubungi WOPH')}</a>`;
   const status=`<p class="billing-message" role="status" aria-live="polite" aria-atomic="true">${escape(message)}</p>`;
   const restore=`<button class="secondary" data-action="restore" ${busy?'disabled':''}>${t('Restore purchases','Pulihkan pembelian')}</button>`;
   if(premium)return `<section class="google-checkout" aria-labelledby="google-checkout-title"><div class="billing-active"><span class="billing-state-label">${t('Active','Aktif')}</span><h3 id="google-checkout-title">WOPH Premium</h3><p>${t('One subscription for up to 3 child profiles.','Satu langganan untuk maksimal 3 profil anak.')}</p>${expires?`<p>${t('Access confirmed until','Akses terkonfirmasi sampai')} <strong>${new Date(expires*1000).toLocaleString(language==='id'?'id-ID':'en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</strong></p>`:''}</div>${status}<button class="primary" data-action="manage-subscription">${t('Manage or cancel in Google Play','Kelola atau batalkan di Google Play')}</button><p class="billing-fine-print">${t('Google Play shows your renewal and cancellation details. Uninstalling WOPH does not cancel a subscription.','Rincian perpanjangan dan pembatalan tersedia di Google Play. Menghapus aplikasi tidak membatalkan langganan.')}</p><div class="billing-tools">${restore}${support}</div></section>`;
   // One choice per base plan. Prefer the eligible free-trial offer supplied by
   // Play, keeping a currently selected offer stable during panel refreshes.
   const freePhase=p=>Number(p.priceMicros)===0||/^(free|gratis)(\s|$)/i.test(p.formattedPrice||'');
   const visible=['monthly','six-months','annual'].map(id=>{
    const group=offers.filter(o=>o.basePlanId===id&&o.phases?.length);
    return group.find(o=>o.offerToken===selectedToken)||group.find(o=>freePhase(o.phases[0]))||group[0];
   }).filter(Boolean);
   const selected=visible.find(o=>o.offerToken===selectedToken);
   const renewal=o=>{const p=o.phases.at(-1);return `${escape(p.formattedPrice)} / ${escape(period(p.billingPeriod))}`};
   const trial=o=>freePhase(o.phases[0])&&o.phases.length>1;
   return `<section class="google-checkout" aria-labelledby="google-checkout-title">
    <h3 id="google-checkout-title">${t('Choose your family plan','Pilih paket keluarga')}</h3>
    <p>${t('One subscription. Up to 3 child profiles.','Satu langganan. Maksimal 3 profil anak.')}</p>
    <ul class="billing-benefits"><li>${t('All learning activities and everyday worlds','Semua kegiatan belajar dan dunia sehari-hari')}</li><li>${t('Pet brushing and clothing purchases with learning coins','Sikat peliharaan dan pembelian pakaian dengan koin belajar')}</li></ul>
    ${visible.length?`<fieldset ${busy?'disabled':''}><legend>${t('Choose a billing period','Pilih periode langganan')}</legend>
     ${visible.map(offer=>`<label class="google-plan"><input type="radio" name="billing-offer" value="${escape(offer.offerToken)}" ${offer.offerToken===selectedToken?'checked':''}>
      <span><strong>${names[offer.basePlanId]||escape(offer.basePlanId)}</strong>
      ${offer.phases.map(phase=>`<span class="google-plan-price">${escape(phase.formattedPrice)} / ${escape(period(phase.billingPeriod))}${phase.billingCycleCount>1?' × '+phase.billingCycleCount:''}</span>`).join('<span class="google-plan-then">'+t('then','lalu')+'</span>')}</span></label>`).join('')}
    </fieldset><p class="billing-selection" id="billing-selection">${selected?(trial(selected)?t('Free trial, then ','Uji coba gratis, lalu '):'')+renewal(selected):t('Select a plan. No payment is made on this screen.','Pilih paket. Tidak ada pembayaran di layar ini.')}</p><button class="primary" data-action="subscribe-plan" ${busy||!selected?'disabled':''}>${t(busy?'Please wait…':'Continue to Google Play',busy?'Tunggu sebentar…':'Lanjut ke Google Play')}</button><p class="billing-fine-print">${t('Subscriptions renew automatically at the price and period shown unless canceled. If a free trial is offered, cancel before it ends to avoid payment. Review and confirm in Google Play; manage or cancel there anytime.','Langganan diperpanjang otomatis sesuai harga dan periode yang tampil kecuali dibatalkan. Jika mendapat uji coba gratis, batalkan sebelum berakhir agar tidak ditagih. Tinjau dan konfirmasi di Google Play; kelola atau batalkan di sana kapan saja.')}</p>`:`<p class="billing-empty">${t(loading?'Loading prices from Google Play…':'No offers loaded. Check your connection and reload.',loading?'Memuat harga dari Google Play…':'Penawaran belum termuat. Periksa koneksi dan muat ulang.')}</p>`}
    <p class="billing-message" role="status" aria-live="polite" aria-atomic="true">${escape(message)}</p>
    <div class="billing-tools"><button class="secondary" data-action="billing-refresh" ${busy||loading?'disabled':''}>${t('Reload prices','Muat ulang harga')}</button>${restore}<button class="quiet" data-action="manage-subscription">${t('Manage or cancel','Kelola atau batalkan')}</button></div><p class="billing-fine-print">${t('Free activities, parent reports and account backup remain available without Premium. Prices and trial eligibility are determined by Google Play.','Kegiatan gratis, laporan orang tua, dan backup akun tetap tersedia tanpa Premium. Harga dan kelayakan trial ditentukan Google Play.')}</p>${support}
   </section>`;
  },

  markup({premium=false,language='en',expires=0}={}){const t=(a,b)=>language==='id'?b:a;return `<section class="panel"><h2>WOPH Family</h2><p>${premium?t('Premium active for all child profiles in this account.','Premium aktif untuk semua profil anak dalam akun ini.'):t('Free: selected activities, Home, Market, School, My Pet feeding/sleeping and the speaking path. Premium unlocks the remaining activities/worlds, brushing and clothing purchases.','Gratis: kegiatan pilihan, Rumah, Pasar, Sekolah, memberi makan/tidur My Pet dan jalur berbicara. Premium membuka kegiatan/dunia lainnya, sikat dan pembelian pakaian.')}</p>${premium?`<p>${t('Current access ends','Akses saat ini sampai')}: ${new Date(expires*1000).toLocaleDateString(language==='id'?'id-ID':'en-GB')}</p>`:''}<div class="premium-plans">${plans.map(p=>`<article><h3>${p.months} ${t(p.months===1?'month':'months','bulan')}</h3><strong>${new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(p.priceIDR)}</strong>${p.months===12?`<p>${t('Save Rp11,000 compared with two 6-month periods.','Hemat Rp11.000 dibanding dua periode 6 bulan.')}</p>`:''}</article>`).join('')}</div><p>${t('Indonesia preview. The planned 7-day trial is for eligible parents on the monthly plan. After the trial, the monthly plan renews at the local price shown by Google Play unless canceled before billing. Basic remains available. Checkout is unavailable in this build.','Pratinjau Indonesia. Uji coba 7 hari direncanakan untuk orang tua yang memenuhi syarat pada paket bulanan. Setelah uji coba, paket bulanan diperpanjang dengan harga lokal di Google Play kecuali dibatalkan sebelum penagihan. Paket Gratis tetap tersedia. Pembayaran belum tersedia di build ini.')}</p><p>${t('Parent reports, profiles and backup remain available without premium. Children never enter a payment screen directly.','Laporan, profil dan backup orang tua tetap tersedia tanpa premium. Anak tidak langsung masuk layar pembayaran.')}</p></section>`}

 };

 if(typeof module!=='undefined'&&module.exports)module.exports={permitted,plans,free:[...FREE]};root.WophPremiumAccess=access;

})(typeof window!=='undefined'?window:globalThis);

