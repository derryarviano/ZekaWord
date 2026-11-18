/* Device-local wardrobe. Currency is earned practice credit, never money. */

(function(root){

 const rows=[

 ['mint-shirt','top','Mint tee','Kaos mint',0,'#79cbb3'],['blue-shirt','top','Sky tee','Kaos biru',5,'#70b9ee'],['pink-shirt','top','Rose tee','Kaos merah muda',5,'#ef9eaf'],['coral-shirt','top','Coral tee','Kaos koral',5,'#ed8672'],['explorer-vest','top','Explorer vest','Rompi penjelajah',15,'#318f87'],['lavender-cardigan','top','Lavender cardigan','Kardigan ungu',15,'#bba1dc'],['sun-sweater','top','Sunshine sweater','Sweter cerah',10,'#edc459'],['garden-blouse','top','Garden blouse','Blus kebun',10,'#92bf8c'],

 ['tan-shorts','bottom','Safari shorts','Celana krem',5,'#c4a174'],['navy-shorts','bottom','Navy shorts','Celana biru tua',5,'#465d89'],['pink-shorts','bottom','Rose shorts','Celana merah muda',5,'#da93aa'],['teal-trousers','bottom','Teal trousers','Celana toska',10,'#479c91'],['lavender-skirt','bottom','Lavender skirt','Rok ungu',10,'#bba1dc'],['coral-skirt','bottom','Coral skirt','Rok koral',10,'#ed8672'],

 ['yellow-overalls','outfit','Sunny overalls','Overall kuning',15,'#edc459'],['blue-overalls','outfit','Blue overalls','Overall biru',15,'#70b9ee'],['rose-dress','outfit','Rose dress','Gaun merah muda',15,'#ef9eaf'],['lavender-dress','outfit','Lavender dress','Gaun ungu',20,'#bba1dc'],

 ['coral-bandana','neck','Coral bandana','Bandana koral',5,'#ed8672'],['orange-bandana','neck','Orange bandana','Bandana jingga',5,'#ed9c50'],['yellow-bow','neck','Yellow bow tie','Dasi kupu kuning',5,'#edc459'],['pink-bow','neck','Pink bow tie','Dasi kupu merah muda',5,'#ef9eaf'],

 ['straw-hat','head','Garden hat','Topi kebun',5,'#d5b478'],['blue-cap','head','Blue cap','Topi biru',5,'#70b9ee'],['pink-head-bow','head','Pink hair bow','Pita merah muda',5,'#ef9eaf'],['flower-headband','head','Flower headband','Bando bunga',5,'#bba1dc'],

 ['mint-glasses','face','Round mint glasses','Kacamata mint',10,'#79cbb3'],['rose-glasses','face','Rose glasses','Kacamata merah muda',10,'#ef9eaf'],['amber-goggles','face','Explorer goggles','Kacamata penjelajah',10,'#c4a174'],['blue-glasses','face','Blue glasses','Kacamata biru',10,'#70b9ee'],

 ['ochre-backpack','bag','Adventure backpack','Ransel penjelajah',15,'#c4a174'],['coral-backpack','bag','School backpack','Ransel sekolah',10,'#ed8672'],['pink-backpack','bag','Rose backpack','Ransel merah muda',10,'#ef9eaf'],['leaf-satchel','bag','Leaf satchel','Tas daun',15,'#92bf8c'],['star-bag','bag','Star bag','Tas bintang',15,'#bba1dc'],['apple-charm','bag-charm','Apple charm','Gantungan apel',5,'#ed8672']

 ];

 const items=rows.map(([id,slot,en,idName,coins,color])=>({id,slot,name:{en,id:idName},coins,color,model:'wardrobe/models/'+id+'.glb',image:'pet-2d/wardrobe/icons/'+id+'.png',layer:'pet-2d/wardrobe/'+id+'.webp',worn:{front:'pet-2d/wardrobe/worn/'+id+'-front.webp',back:slot==='bag'?'pet-2d/wardrobe/worn/'+id+'-back.webp':null,arms:['top','outfit'].includes(slot)?'pet-2d/wardrobe/worn/'+id+'-arms.webp':null,integratedPaws:['top','outfit'].includes(slot),integratedFeet:['tan-shorts','navy-shorts','pink-shorts','lavender-skirt'].includes(id)}}));

 const slots=['top','bottom','outfit','neck','head','face','bag','bag-charm'];

 const eligible=new Set(['uppercase','lowercase','twins','tracing','spelling','digits','shapes','speech','blending','sound-hunt','syllables','syllable-read','transform','reader','sentences','comprehension','my-book',...['market','home','school','garden','kitchen','park','clinic','zoo','farm','fire','workshop','transport'].map(x=>'quest-'+x),'market-quest']);

 class Wardrobe{

  constructor(storage,{now=()=>Date.now()}={}){this.storage=storage;this.key='woph-wardrobe-v1';this.catalog=items;this.now=now}

  all(){if(!this.storage)throw Error('storage');let raw,x;try{raw=this.storage.getItem(this.key);if(raw===null||raw===undefined)return {version:1,profiles:[]};x=JSON.parse(raw)}catch{throw Error('storage')}if(!x||x.version!==1||!Array.isArray(x.profiles))throw Error('storage');return x}

  entry(data,id){if(typeof id!=='string'||!id)throw Error('profile');let p=data.profiles.find(p=>p.id===id);if(!p){p={id,balance:0,owned:['mint-shirt'],equipped:{top:'mint-shirt'},claimed:[],petStyle:'boy'};data.profiles.push(p)}if(!Number.isSafeInteger(p.balance)||p.balance<0||!Array.isArray(p.owned)||!Array.isArray(p.claimed)||!p.equipped||typeof p.equipped!=='object')throw Error('storage');return p}

  save(data){if(!this.storage)throw Error('storage');this.storage.setItem(this.key,JSON.stringify(data))}

  pet(p){if(!p.pet)p.pet={name:'',stamina:70,fullness:65,sleepStartedAt:null,lastBrushedAt:this.now()};if(!Number.isFinite(p.pet.lastBrushedAt)||p.pet.lastBrushedAt<0)p.pet.lastBrushedAt=this.now();return p.pet}

  rested(pet){return pet.sleepStartedAt===null?pet.stamina:Math.min(100,pet.stamina+Math.floor(Math.max(0,this.now()-pet.sleepStartedAt)/1000)*2)}

  snapshot(id){const d=this.all(),existing=d.profiles.find(p=>p.id===id),migrate=!existing?.pet||!Number.isFinite(existing.pet.lastBrushedAt),p=this.entry(d,id),pet=this.pet(p);if(migrate)this.save(d);const dirtLevel=Math.max(0,Math.min(3,Math.floor(Math.max(0,this.now()-pet.lastBrushedAt)/21600000)));return JSON.parse(JSON.stringify({...p,pet:{...pet,stamina:this.rested(pet),dirtLevel}}))}

  rename(profile,name){name=String(name).replace(/[\u0000-\u001f\u007f]/g,'').trim();if(!name||Array.from(name).length>20)throw Error('name');const d=this.all(),p=this.entry(d,profile);this.pet(p).name=name;this.save(d)}

  feed(profile,food){if(food!=='carrot')throw Error('food');const d=this.all(),p=this.entry(d,profile),pet=this.pet(p);if(pet.sleepStartedAt!==null)throw Error('sleeping');if(pet.fullness>=100)throw Error('full');if(p.balance<2)throw Error('funds');p.balance-=2;pet.stamina=Math.min(100,pet.stamina+20);pet.fullness=Math.min(100,pet.fullness+30);this.save(d)}

  brush(profile){if(root.WophPremiumAccess&&!root.WophPremiumAccess.allowed('pet-brush'))throw Error('premium');const d=this.all(),p=this.entry(d,profile);this.pet(p).lastBrushedAt=this.now();this.save(d)}

  rest(profile){const d=this.all(),p=this.entry(d,profile),pet=this.pet(p);if(pet.sleepStartedAt===null)pet.sleepStartedAt=this.now();this.save(d)}

  wake(profile){const d=this.all(),p=this.entry(d,profile),pet=this.pet(p);pet.stamina=this.rested(pet);pet.sleepStartedAt=null;this.save(d)}

  credit(row){if(!row||row.status!=='completed'||typeof row.id!=='string'||!row.id||!eligible.has(row.activityId)||!Number.isFinite(row.completedAt)||typeof row.profileId!=='string')return 0;const d=this.all(),p=this.entry(d,row.profileId);if(p.claimed.includes(row.id))return 0;p.balance+=5;p.claimed.push(row.id);const pet=this.pet(p);if(pet.sleepStartedAt===null){pet.stamina=Math.max(0,pet.stamina-5);pet.fullness=Math.max(0,pet.fullness-3)}this.save(d);return 5}

  buy(profile,id){if(root.WophPremiumAccess&&!root.WophPremiumAccess.allowed('store-buy'))throw Error('premium');const item=items.find(x=>x.id===id);if(!item)throw Error('item');const d=this.all(),p=this.entry(d,profile);if(p.owned.includes(id))return {duplicate:true};if(p.balance<item.coins)throw Error('funds');p.balance-=item.coins;p.owned.push(id);this.save(d);return {duplicate:false}}

  equip(profile,id){if(root.WophPremiumAccess&&!root.WophPremiumAccess.allowed('pet-equip'))throw Error('premium');const item=items.find(x=>x.id===id);if(!item)throw Error('item');const d=this.all(),p=this.entry(d,profile);if(!p.owned.includes(id))throw Error('ownership');if(item.slot==='bag-charm'&&!p.equipped.bag)throw Error('bag');if(id==='amber-goggles')delete p.equipped.head;if(item.slot==='head'&&p.equipped.face==='amber-goggles')delete p.equipped.face;if(item.slot==='outfit'){delete p.equipped.top;delete p.equipped.bottom}else if(['top','bottom'].includes(item.slot))delete p.equipped.outfit;p.equipped[item.slot]=id;this.save(d)}

  remove(profile,slot){if(!slots.includes(slot))throw Error('slot');const d=this.all(),p=this.entry(d,profile);delete p.equipped[slot];if(slot==='bag')delete p.equipped['bag-charm'];this.save(d)}

  style(profile,style){if(!['boy','girl'].includes(style))throw Error('style');const d=this.all(),p=this.entry(d,profile);p.petStyle=style;this.save(d)}

  removeProfiles(ids){const d=this.all();d.profiles=d.profiles.filter(p=>!ids.includes(p.id));this.save(d)}

 }

 const api={items,slots,Wardrobe};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.WophWardrobeCore=api;

 if(typeof document!=='undefined'){let storage;try{storage=root.localStorage}catch{}root.WophWardrobe=new Wardrobe(storage)}

})(typeof window!=='undefined'?window:globalThis);

