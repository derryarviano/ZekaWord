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

  visibleOffers(offers=[],selectedToken=''){
   // One offer per base plan, best value first; prefer the eligible free trial.
   const free=p=>Number(p.priceMicros)===0||/^(free|gratis)(\s|$)/i.test(p.formattedPrice||'');
   return ['annual','six-months','monthly'].map(id=>{const group=offers.filter(o=>o.basePlanId===id&&o.phases?.length);return group.find(o=>o.offerToken===selectedToken)||group.find(o=>free(o.phases[0]))||group[0]}).filter(Boolean);
  },
  // Preselect a plan with a free trial when Play offers one, so the trial headline
  // and the button always describe the plan that will be bought.
  defaultOffer(offers=[]){const visible=this.visibleOffers(offers);const free=p=>Number(p.priceMicros)===0||/^(free|gratis)(\s|$)/i.test(p.formattedPrice||'');return visible.find(o=>o.phases.length>1&&free(o.phases[0]))||visible[0]||null},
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
   // One choice per base plan, best value first. Prefer the eligible free-trial
   // offer supplied by Play, keeping a currently selected offer stable.
   const freePhase=p=>Number(p.priceMicros)===0||/^(free|gratis)(\s|$)/i.test(p.formattedPrice||'');
   const visible=this.visibleOffers(offers,selectedToken);
   const fallback=this.defaultOffer(offers);
   const selected=visible.find(o=>o.offerToken===selectedToken)||visible.find(o=>o.offerToken===fallback?.offerToken);
   const last=o=>o.phases.at(-1);
   const renewal=o=>`${escape(last(o).formattedPrice)} / ${escape(period(last(o).billingPeriod))}`;
   const trial=o=>freePhase(o.phases[0])&&o.phases.length>1;
   const months=value=>{const m=/^P(\d+)([DWMY])$/.exec(value||'');if(!m)return 0;const n=Number(m[1]);return m[2]==='Y'?n*12:m[2]==='M'?n:0};
   const money=(o,micros)=>{const f=last(o).formattedPrice||'';const prefix=(f.match(/^[^\d]*/)||[''])[0],suffix=(f.match(/[^\d]*$/)||[''])[0];const decimals=Number(last(o).priceMicros)%1000000?2:0;return prefix+new Intl.NumberFormat(/\d\.\d{3}(?!\d)/.test(f)&&!/\d,\d{3}(?!\d)/.test(f)?'id-ID':language==='id'?'id-ID':'en-US',{maximumFractionDigits:decimals,minimumFractionDigits:decimals}).format(micros/1e6)+suffix};
   const perMonth=o=>{const m=months(last(o).billingPeriod),micros=Number(last(o).priceMicros);if(m<2||!micros)return '';const step=micros%1000000?10000:1000000;return money(o,Math.round(micros/m/step)*step)};
   const monthly=visible.find(o=>o.basePlanId==='monthly');
   const saving=o=>{if(!monthly||o===monthly)return 0;const m=months(last(o).billingPeriod),base=Number(last(monthly).priceMicros)*m;return base>0?Math.round((1-Number(last(o).priceMicros)/base)*100):0};
   const anyTrial=selected&&trial(selected)?selected:null;
   const trialLength=anyTrial?period(anyTrial.phases[0].billingPeriod):'';
   const ctaLabel=busy?t('Please wait…','Tunggu sebentar…'):selected&&trial(selected)?t(`Start ${period(selected.phases[0].billingPeriod)} free`,`Mulai ${period(selected.phases[0].billingPeriod)} gratis`):t('Continue to Google Play','Lanjut ke Google Play');
   const benefits=[
    ['🔤',t('Every learning game: Sound Detective, Little Reader, Sentence Studio and more','Semua permainan belajar: Detektif Bunyi, Pembaca Kecil, Studio Kalimat, dan lainnya')],
    ['🏡',t('All everyday worlds and story missions','Semua dunia sehari-hari dan misi cerita')],
    ['🐹',t('Pet care and outfits with learning coins','Rawat dan dandani peliharaan dengan koin belajar')],
    ['👨‍👩‍👧',t('One subscription for up to 3 children · no ads','Satu langganan untuk 3 anak · tanpa iklan')]
   ];
   return `<section class="google-checkout paywall" aria-labelledby="google-checkout-title">
    ${anyTrial?`<p class="paywall-badge">${t(`${trialLength.toUpperCase()} FREE`,`GRATIS ${trialLength.toUpperCase()}`)}</p>`:''}
    <h3 id="google-checkout-title">${anyTrial?t(`Try everything free for ${trialLength}`,`Coba semua kegiatan gratis ${trialLength}`):t('Unlock everything in WOPH','Buka semua kegiatan WOPH')}</h3>
    <ul class="billing-benefits paywall-benefits">${benefits.map(([icon,text])=>`<li><span aria-hidden="true">${icon}</span>${text}</li>`).join('')}</ul>
    ${visible.length?`<fieldset ${busy?'disabled':''}><legend>${t('Choose a plan','Pilih paket')}</legend>
     ${visible.map(offer=>{const save=saving(offer),pm=perMonth(offer),isSelected=offer===selected;return `<label class="google-plan ${offer.basePlanId==='annual'?'is-best':''}"><input type="radio" name="billing-offer" value="${escape(offer.offerToken)}" ${isSelected?'checked':''}>
      <span><span class="google-plan-head"><strong>${names[offer.basePlanId]||escape(offer.basePlanId)}</strong>${offer.basePlanId==='annual'?`<em class="plan-tag">${t('Best value','Paling hemat')}</em>`:''}</span>
      <span class="google-plan-price">${renewal(offer)}</span>
      ${pm||save>0?`<span class="google-plan-then">${pm?`≈ ${escape(pm)} / ${t('month','bulan')}`:''}${pm&&save>0?' · ':''}${save>0?t(`save ${save}%`,`hemat ${save}%`):''}</span>`:''}
      ${trial(offer)?`<span class="google-plan-trial">${t(`First ${period(offer.phases[0].billingPeriod)} free`,`${period(offer.phases[0].billingPeriod)} pertama gratis`)}</span>`:''}</span></label>`}).join('')}
    </fieldset>
    <button class="primary paywall-cta" data-action="subscribe-plan" ${busy||!selected?'disabled':''}>${ctaLabel}</button>
    <p class="billing-selection paywall-terms" id="billing-selection">${selected?(trial(selected)?t(`Free for ${period(selected.phases[0].billingPeriod)}, then ${renewal(selected)}. Cancel anytime in Google Play before the trial ends and you won't be charged.`,`Gratis ${period(selected.phases[0].billingPeriod)}, lalu ${renewal(selected)}. Batalkan kapan saja di Google Play sebelum uji coba berakhir, tidak ada tagihan.`):t(`${renewal(selected)}. Cancel anytime in Google Play.`,`${renewal(selected)}. Batalkan kapan saja di Google Play.`)):t('Select a plan. No payment is made on this screen.','Pilih paket. Tidak ada pembayaran di layar ini.')}</p>
    <p class="billing-fine-print">${t('Subscriptions renew automatically at the price and period shown unless canceled. If a free trial is offered, cancel before it ends to avoid payment. Review and confirm in Google Play; manage or cancel there anytime.','Langganan diperpanjang otomatis sesuai harga dan periode yang tampil kecuali dibatalkan. Jika mendapat uji coba gratis, batalkan sebelum berakhir agar tidak ditagih. Tinjau dan konfirmasi di Google Play; kelola atau batalkan di sana kapan saja.')}</p>`:`<p class="billing-empty">${t(loading?'Loading prices from Google Play…':'No offers loaded. Check your connection and reload.',loading?'Memuat harga dari Google Play…':'Penawaran belum termuat. Periksa koneksi dan muat ulang.')}</p>`}
    <p class="billing-message" role="status" aria-live="polite" aria-atomic="true">${escape(message)}</p>
    <div class="billing-tools"><button class="secondary" data-action="billing-refresh" ${busy||loading?'disabled':''}>${t('Reload prices','Muat ulang harga')}</button>${restore}<button class="quiet" data-action="manage-subscription">${t('Manage or cancel','Kelola atau batalkan')}</button></div><p class="billing-fine-print">${t('Free activities, parent reports and account backup remain available without Premium. Prices and trial eligibility are determined by Google Play.','Kegiatan gratis, laporan orang tua, dan backup akun tetap tersedia tanpa Premium. Harga dan kelayakan trial ditentukan Google Play.')}</p>${support}
   </section>`;
  },

  markup({premium=false,language='en',expires=0}={}){const t=(a,b)=>language==='id'?b:a;return `<section class="panel"><h2>WOPH Family</h2><p>${premium?t('Premium active for all child profiles in this account.','Premium aktif untuk semua profil anak dalam akun ini.'):t('Free: selected activities, Home, Market, School, My Pet feeding/sleeping and the speaking path. Premium unlocks the remaining activities/worlds, brushing and clothing purchases.','Gratis: kegiatan pilihan, Rumah, Pasar, Sekolah, memberi makan/tidur My Pet dan jalur berbicara. Premium membuka kegiatan/dunia lainnya, sikat dan pembelian pakaian.')}</p>${premium?`<p>${t('Current access ends','Akses saat ini sampai')}: ${new Date(expires*1000).toLocaleDateString(language==='id'?'id-ID':'en-GB')}</p>`:''}<div class="premium-plans">${plans.map(p=>`<article><h3>${p.months} ${t(p.months===1?'month':'months','bulan')}</h3><strong>${new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(p.priceIDR)}</strong>${p.months===12?`<p>${t('Save Rp11,000 compared with two 6-month periods.','Hemat Rp11.000 dibanding dua periode 6 bulan.')}</p>`:''}</article>`).join('')}</div><p>${t('Indonesia preview. The planned 7-day trial is for eligible parents on the monthly plan. After the trial, the monthly plan renews at the local price shown by Google Play unless canceled before billing. Basic remains available. Checkout is unavailable in this build.','Pratinjau Indonesia. Uji coba 7 hari direncanakan untuk orang tua yang memenuhi syarat pada paket bulanan. Setelah uji coba, paket bulanan diperpanjang dengan harga lokal di Google Play kecuali dibatalkan sebelum penagihan. Paket Gratis tetap tersedia. Pembayaran belum tersedia di build ini.')}</p><p>${t('Parent reports, profiles and backup remain available without premium. Children never enter a payment screen directly.','Laporan, profil dan backup orang tua tetap tersedia tanpa premium. Anak tidak langsung masuk layar pembayaran.')}</p></section>`}

 };

 if(typeof module!=='undefined'&&module.exports)module.exports={permitted,plans,free:[...FREE]};root.WophPremiumAccess=access;

})(typeof window!=='undefined'?window:globalThis);

