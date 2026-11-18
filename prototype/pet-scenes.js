(function(root){
 const scenes=[{id:'cozy-room',en:'Cozy room',idName:'Ruang nyaman'},{id:'sunny-garden',en:'Sunny garden',idName:'Kebun cerah'},{id:'picnic-park',en:'Picnic park',idName:'Taman piknik'}].map(s=>({...s,image:'pet-2d/scenes/'+s.id+'.webp'}));
 function choose(previous,random=Math.random){const pool=scenes.filter(s=>s.id!==previous),value=Number(random()),index=Math.min(pool.length-1,Math.max(0,Math.floor((Number.isFinite(value)?value:0)*pool.length)));return pool[index]}
 let previous=null;const api={scenes,choose,begin(){const scene=choose(previous);previous=scene.id;return Object.freeze({...scene})}};
 root.WophPetScenes=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
