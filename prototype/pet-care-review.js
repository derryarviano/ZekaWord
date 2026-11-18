document.querySelector('#start').onclick=()=>{
 const memory=new Map(),now=Date.now(),id='synthetic-care-review';
 memory.set('woph-wardrobe-v1',JSON.stringify({version:1,profiles:[{id,balance:20,owned:WophWardrobeCore.items.map(i=>i.id),equipped:{top:'blue-shirt',bottom:'navy-shorts',bag:'coral-backpack'},claimed:[],petStyle:'boy',pet:{name:'Demo hamster',stamina:45,fullness:40,sleepStartedAt:null,lastBrushedAt:now-18*3600000}}]}));
 window.WophWardrobe=new WophWardrobeCore.Wardrobe({getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)});
 WophWardrobePlayer.open({profileId:id,language:document.querySelector('#language').value,assetBase:'assets/'});
};
