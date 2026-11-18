const {test}=require('node:test'),assert=require('node:assert/strict');
const {permitted,plans,free}=require('../premium-access.js');
const policy=require('../../config/access-policy.json');
test('exactly three activities per group and three free worlds',()=>{for(const ids of Object.values(policy.freeGroups)){assert.equal(ids.length,3);for(const id of ids)assert(permitted(id,false),id)}for(const world of policy.freeWorlds)assert(permitted('world-'+world,false));assert.equal(policy.freeWorlds.length,3)});
test('advanced modules, other worlds, brushing and clothing need premium',()=>{for(const id of ['digits','sound-hunt','blending','syllables','transform','sentences','comprehension','my-book','world-zoo','pet-brush','store-buy','pet-equip']){assert(!permitted(id,false),id);assert(permitted(id,true))}});
test('pet feeding/sleep entry, store browsing and speaking path remain free',()=>{for(const id of ['my-pet','store','speaking-path'])assert(permitted(id,false))});
test('approved prices and monthly trial match the release catalog',()=>{
 const {premium}=require('../../config/release.json');
 assert.deepEqual(plans.map(({id,priceIDR,trialDays})=>[id,priceIDR,trialDays]),premium.plans.map(({basePlanId,priceIDR,trialDays})=>[basePlanId,priceIDR,trialDays]));
});
test('direct and contextual entry cannot open a locked world',()=>{const access=globalThis.WophPremiumAccess;let opened=0,blocked=0;const discovery={open(){opened++},play(){opened++},openEngine(){opened++},openWorld(){opened++},marketQuest(){opened++},gameCard(){return ''},worldCard(){return ''},nextIdea(){return {id:'sentences'}},games(){return [{id:'uppercase'}]}};const notice=access.notice;access.notice=()=>blocked++;try{access.configure({premium:false});access.install(discovery);discovery.play('uppercase');discovery.open('my-pet');discovery.openWorld('market');discovery.play('uppercase','zoo');discovery.openEngine('sentences');assert.equal(opened,3);assert.equal(blocked,2);assert.equal(discovery.nextIdea().id,'uppercase');access.configure({premium:true,expires:Date.now()/1000-1});assert(!access.allowed('pet-brush'));access.configure({premium:true,expires:Date.now()/1000+3600});discovery.openWorld('zoo');assert.equal(opened,4)}finally{access.notice=notice;access.configured=false}});

test('nonpremium wardrobe blocks spending and brushing but permits rest',()=>{const access=globalThis.WophPremiumAccess,{Wardrobe}=require('../wardrobe-core.js');const values=new Map(),store=new Wardrobe({getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)});try{access.configure({premium:false});const before=store.snapshot('qa');assert.throws(()=>store.buy('qa','blue-shirt'),/premium/);assert.throws(()=>store.brush('qa'),/premium/);assert.throws(()=>store.equip('qa','mint-shirt'),/premium/);assert.equal(store.snapshot('qa').balance,before.balance);store.rest('qa');assert.notEqual(store.snapshot('qa').pet.sleepStartedAt,null);store.wake('qa');assert.equal(store.snapshot('qa').pet.sleepStartedAt,null)}finally{access.configured=false}});

test('checkout uses Play prices and requires an explicit offer choice',()=>{
 const access=globalThis.WophPremiumAccess;
 const offers=[
  {basePlanId:'annual',offerToken:'annual-token',phases:[{formattedPrice:'$9.99',billingPeriod:'P1Y',billingCycleCount:0,recurrenceMode:1}]},
  {basePlanId:'monthly',offerToken:'monthly-token',phases:[{formattedPrice:'$0',billingPeriod:'P1W',billingCycleCount:1,recurrenceMode:2},{formattedPrice:'$1.99',billingPeriod:'P1M',billingCycleCount:0,recurrenceMode:1}]}
 ];
 const html=access.checkoutMarkup({offers});
 assert(html.includes('$9.99'));
 assert(html.includes('$1.99'));
 assert(html.includes('1 week'));
 assert(!html.includes(' checked'));
 assert(!html.includes('Rp10.000'));
 assert.equal(access.productId,require('../../config/release.json').premium.productId);
});

test('eligible offer text is escaped and Indonesian labels are present',()=>{
 const html=globalThis.WophPremiumAccess.checkoutMarkup({language:'id',offers:[{basePlanId:'monthly',offerToken:'token',phases:[{formattedPrice:'<img src=x>',billingPeriod:'P1M',billingCycleCount:0,recurrenceMode:1}]}]});
 assert(html.includes('&lt;img src=x&gt;'));
 assert(html.includes('Bulanan'));
 assert(html.includes('1 bulan'));
 assert(html.includes('Lanjut ke Google Play'));
});

test('an active family sees management instead of another purchase form',()=>{
 const html=globalThis.WophPremiumAccess.checkoutMarkup({premium:true,expires:2000000000});
 assert(html.includes('Premium is active'));
 assert(html.includes('Manage subscription'));
 assert(!html.includes('name="billing-offer"'));
 assert(!html.includes('data-action="subscribe-plan"'));
});
