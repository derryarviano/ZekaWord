/* Local-only child profiles for the standalone preview; not an online account. */

(function(root){

 class PreviewFamily{

  constructor(storage){this.storage=storage;this.key='woph-preview-family-v1'}

  read(){let s;try{s=JSON.parse(this.storage.getItem(this.key)||'null')}catch{};if(!s||!Array.isArray(s.profiles)||!s.profiles.length){let nickname='';try{nickname=JSON.parse(this.storage.getItem('woph-preview-profile')||'{}').nickname||''}catch{}return {active:'local-preview',profiles:[{id:'local-preview',nickname:String(nickname).slice(0,30)}]}}const profiles=s.profiles.filter(p=>p&&typeof p.id==='string'&&typeof p.nickname==='string');if(!profiles.length)return {active:'local-preview',profiles:[{id:'local-preview',nickname:''}]};return {active:profiles.some(p=>p.id===s.active)?s.active:profiles[0].id,profiles}}

  write(value){this.storage.setItem(this.key,JSON.stringify(value))}

  current(){const data=this.read();return data.profiles.find(p=>p.id===data.active)}

  add(nickname){const name=String(nickname||'').trim().slice(0,30);if(!name)throw Error('name');const s=this.read();if(s.profiles.length>=3)throw Error('limit');let id;do{id='preview-'+(root.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2))}while(s.profiles.some(p=>p.id===id));s.profiles.push({id,nickname:name});s.active=id;this.write(s);return id}

  choose(id){const s=this.read();if(!s.profiles.some(p=>p.id===id))throw Error('profile');s.active=id;this.write(s)}

  rename(name){const s=this.read(),profile=s.profiles.find(p=>p.id===s.active);profile.nickname=String(name||'').trim().slice(0,30);this.write(s)}

 }

 if(typeof module!=='undefined'&&module.exports)module.exports={PreviewFamily};

 if(typeof document!=='undefined'){try{root.WophPreviewFamily=new PreviewFamily(root.localStorage)}catch{}}

})(typeof window!=='undefined'?window:globalThis);

