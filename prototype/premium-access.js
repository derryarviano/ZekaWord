/* Connected-account access policy. Never trusts a local premium purchase flag. */

(function(root){

 const FREE=new Set(["uppercase", "lowercase", "twins", "syllable-read", "spelling", "reader", "tracing", "word-board", "speech", "shapes", "my-pet", "speaking-path", "all-worlds", "store", "wardrobe", "collection", "letters", "world-home", "world-market", "world-school"]);

 const plans=[{id:'monthly',months:1,priceIDR:10000,trialDays:7},{id:'six-months',months:6,priceIDR:30000},{id:'annual',months:12,priceIDR:49000}];

 const permitted=(id,premium)=>premium||FREE.has(id)||id==='all-worlds';

 const access={plans,free:[...FREE],configured:false,premium:false,expires:0,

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

  markup({premium=false,language='en',expires=0}={}){const t=(a,b)=>language==='id'?b:a;return `<section class="panel"><h2>WOPH Family</h2><p>${premium?t('Premium active for all child profiles in this account.','Premium aktif untuk semua profil anak dalam akun ini.'):t('Free: selected activities, Home, Market, School, My Pet feeding/sleeping and the speaking path. Premium unlocks the remaining activities/worlds, brushing and clothing purchases.','Gratis: kegiatan pilihan, Rumah, Pasar, Sekolah, memberi makan/tidur My Pet dan jalur berbicara. Premium membuka kegiatan/dunia lainnya, sikat dan pembelian pakaian.')}</p>${premium?`<p>${t('Current access ends','Akses saat ini sampai')}: ${new Date(expires*1000).toLocaleDateString(language==='id'?'id-ID':'en-GB')}</p>`:''}<div class="premium-plans">${plans.map(p=>`<article><h3>${p.months} ${t(p.months===1?'month':'months','bulan')}</h3><strong>${new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(p.priceIDR)}</strong>${p.months===12?`<p>${t('Save Rp11,000 compared with two 6-month periods.','Hemat Rp11.000 dibanding dua periode 6 bulan.')}</p>`:''}</article>`).join('')}</div><p>${t('Indonesia preview. The planned 7-day trial is for eligible parents on the monthly plan. After the trial, the monthly plan renews at the local price shown by Google Play unless canceled before billing. Basic remains available. Checkout is unavailable in this build.','Pratinjau Indonesia. Uji coba 7 hari direncanakan untuk orang tua yang memenuhi syarat pada paket bulanan. Setelah uji coba, paket bulanan diperpanjang dengan harga lokal di Google Play kecuali dibatalkan sebelum penagihan. Paket Gratis tetap tersedia. Pembayaran belum tersedia di build ini.')}</p><p>${t('Parent reports, profiles and backup remain available without premium. Children never enter a payment screen directly.','Laporan, profil dan backup orang tua tetap tersedia tanpa premium. Anak tidak langsung masuk layar pembayaran.')}</p></section>`}

 };

 if(typeof module!=='undefined'&&module.exports)module.exports={permitted,plans,free:[...FREE]};root.WophPremiumAccess=access;

})(typeof window!=='undefined'?window:globalThis);

