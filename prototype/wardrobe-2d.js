/* Canonical 512 x 768 artwork layers. No 3D runtime or remote requests. */
(function(root){
 const order={bottom:10,outfit:20,top:30,neck:40,bag:50,'bag-charm':60,head:70,face:80};
 function selection(equipped,pending,items){const worn={...equipped};if(pending){const item=items.find(i=>i.id===pending.id);if(!item)throw Error('item');if(item.id==='amber-goggles')delete worn.head;if(item.slot==='head'&&worn.face==='amber-goggles')delete worn.face;if(item.slot==='outfit'){delete worn.top;delete worn.bottom}else if(['top','bottom'].includes(item.slot))delete worn.outfit;if(item.slot!=='bag-charm'||worn.bag)worn[item.slot]=item.id}return worn}
 function layers(equipped,pending,items){return Object.values(selection(equipped,pending,items)).map(id=>items.find(i=>i.id===id)).filter(Boolean).sort((a,b)=>order[a.slot]-order[b.slot])}
 const backpacks=new Set(['ochre-backpack','coral-backpack','pink-backpack']);
 const backpackFit={scale:.86,x:-42,y:-48,originX:130,originY:500},satchelFit={scale:.75,x:0,y:0,originX:400,originY:350};
 function bagFit(id){return backpacks.has(id)?backpackFit:satchelFit}
 function parts(equipped,pending,items){const selected=selection(equipped,pending,items),result=[];for(const item of layers(equipped,pending,items)){
  if(!item.worn?.front)throw Error('Missing worn artwork: '+item.id);
  if(item.slot==='bag'&&backpacks.has(item.id)){
   // The pack is behind the body. Purpose-fitted straps pass over clothes but under paws.
   result.push({id:item.id,part:'rear',src:item.worn.front,depth:-10,fit:backpackFit});
   result.push({id:item.id,part:'straps',src:'pet-2d/wardrobe/worn/'+item.id+'-straps-v5.svg',depth:36});continue;
  }
  const fit=item.slot==='bag'?satchelFit:item.slot==='bag-charm'&&selected.bag?bagFit(selected.bag):null;
  if(item.worn.back)result.push({id:item.id,part:'back',src:item.worn.back,depth:35,fit});
  result.push({id:item.id,part:'front',src:item.worn.front,depth:order[item.slot],fit,integratedPaws:!!item.worn.integratedPaws,integratedFeet:!!item.worn.integratedFeet});
  if(item.worn.arms)result.push({id:item.id,part:'arms',src:item.worn.arms,depth:44});
 }return result.sort((a,b)=>a.depth-b.depth)}
 function fitStyle(fit){return fit?`transform:translate(${fit.x/512*100}%,${fit.y/768*100}%) scale(${fit.scale});transform-origin:${fit.originX/512*100}% ${fit.originY/768*100}%`:''}
 function sprite({equipped={},pending=null,items,assetBase='assets/',name='Your hamster',state='idle',overlay=''}={}){
  const pieces=parts(equipped,pending,items),feet=pieces.some(p=>p.integratedFeet),arms=pieces.some(p=>['back','straps'].includes(p.part))&&!pieces.some(p=>p.integratedPaws),escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const draw=p=>`<img class="pet-wearable" src="${assetBase+p.src}" alt="" data-layer="${p.id}" data-part="${p.part}" style="${fitStyle(p.fit)}" draggable="false">`;
  return `<button class="pet-sprite is-${['idle','sleeping','eating'].includes(state)?state:'idle'}" data-care="hello" aria-label="${escape(name)}" style="--pet-sheet:url('${assetBase}pet-2d/hamster-base-registered-v2.webp');--pet-head-mask:url('${assetBase}pet-2d/wardrobe/worn/head-mask.svg');--pet-base-mask:${feet?`url('${assetBase}pet-2d/wardrobe/worn/upper-body-mask.svg')`:'none'}">${pieces.filter(p=>p.depth<0).map(draw).join('')}<span class="pet-bare-body" aria-hidden="true"></span>${pieces.filter(p=>p.depth>=0&&p.depth<45).map(draw).join('')}${arms?`<img class="pet-wearable" src="${assetBase}pet-2d/wardrobe/paws-front.webp" alt="" draggable="false">`:''}<span class="pet-face" aria-hidden="true"></span>${['blink','sleep','eat-closed','eat-open'].map(part=>`<img class="pet-expression pet-${part}" src="${assetBase}pet-2d/hamster-${part}-v2.webp" alt="" draggable="false">`).join('')}${overlay}${pieces.filter(p=>p.depth>=45).map(draw).join('')}</button>`;
 }
 const api={selection,layers,parts,order,bagFit,fitStyle,sprite};root.WophWardrobe2D=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
