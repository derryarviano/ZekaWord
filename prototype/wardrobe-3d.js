/* Assemble modular, uncompressed GLBs locally; no model/data uploads. */
(function(root){
 function parse(buffer){const d=new DataView(buffer);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2)throw Error('glb');const n=d.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n))),offset=20+n,length=d.getUint32(offset,true);return {json,bin:new Uint8Array(buffer,offset+8,length)}}
 function combine(parts){const out={asset:{version:'2.0',generator:'WOPH local wardrobe'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[]};let length=0;const chunks=[];
  for(const {json:j,bin} of parts){if(j.images?.length||j.skins?.length||j.animations?.length)throw Error('unsupported');const no=out.nodes.length,mo=out.meshes.length,ma=out.materials.length,ao=out.accessors.length,vo=out.bufferViews.length;length=(length+3)&~3;chunks.push({offset:length,bin});
   for(const v of j.bufferViews||[])out.bufferViews.push({...v,buffer:0,byteOffset:(v.byteOffset||0)+length});
   for(const a of j.accessors||[])out.accessors.push({...a,bufferView:a.bufferView+vo});
   for(const m of j.materials||[])out.materials.push(m);
   for(const m of j.meshes||[])out.meshes.push({...m,primitives:m.primitives.map(p=>({...p,attributes:Object.fromEntries(Object.entries(p.attributes).map(([k,v])=>[k,v+ao])),...(p.indices===undefined?{}:{indices:p.indices+ao}),...(p.material===undefined?{}:{material:p.material+ma})}))});
   for(const n of j.nodes||[])out.nodes.push({...n,...(n.mesh===undefined?{}:{mesh:n.mesh+mo}),...(n.children?{children:n.children.map(i=>i+no)}:{})});
   out.scenes[0].nodes.push(...j.scenes[j.scene||0].nodes.map(i=>i+no));length+=bin.length;
  }
  const binary=new Uint8Array((length+3)&~3);for(const c of chunks)binary.set(c.bin,c.offset);out.buffers=[{byteLength:binary.length}];let text=new TextEncoder().encode(JSON.stringify(out));const pad=new Uint8Array((text.length+3)&~3);pad.fill(32);pad.set(text);const result=new ArrayBuffer(28+pad.length+binary.length),v=new DataView(result);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,result.byteLength,true);v.setUint32(12,pad.length,true);v.setUint32(16,0x4e4f534a,true);new Uint8Array(result,20,pad.length).set(pad);const at=20+pad.length;v.setUint32(at,binary.length,true);v.setUint32(at+4,0x004e4942,true);new Uint8Array(result,at+8).set(binary);return result
 }
 function petMotion(buffer){
  const p=parse(buffer),j=p.json;let byteLength=p.bin.length;const chunks=[{offset:0,data:p.bin}];j.animations=[];
  function track(values,type){const n=type==='SCALAR'?1:3,a=new Float32Array(values.flat()),offset=(byteLength+3)&~3;chunks.push({offset,data:new Uint8Array(a.buffer)});byteLength=offset+a.byteLength;const view=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:offset,byteLength:a.byteLength});const id=j.accessors.length;const accessor={bufferView:view,componentType:5126,count:a.length/n,type};if(n===1){accessor.min=[Math.min(...a)];accessor.max=[Math.max(...a)]}j.accessors.push(accessor);return id}
  const eye=j.nodes.find(n=>n.name==='HERO_eye_1');if(!eye)return buffer;
  const crumbs=[];const material=j.materials.length;j.materials.push({name:'Pet food crumbs',pbrMetallicRoughness:{baseColorFactor:[.3,.55,.08,1],metallicFactor:0,roughnessFactor:1}});const mesh=j.meshes.length;j.meshes.push({...j.meshes[eye.mesh],primitives:j.meshes[eye.mesh].primitives.map(x=>({...x,material}))});
  for(let k=0;k<3;k++){const index=j.nodes.length;j.nodes.push({name:'PET_crumb_'+k,mesh,translation:[.07+k*.023,.95-k*.014,.976],scale:[.014,.009,.009]});crumbs.push(index);j.scenes[0].nodes.push(index)}
  function animation(name,times,closed){const a={name,samplers:[],channels:[]},input=track(times,'SCALAR');function channel(node,path,values){const sampler=a.samplers.length;a.samplers.push({input,output:track(values,'VEC3'),interpolation:'STEP'});a.channels.push({sampler,target:{node,path}})}
   j.nodes.forEach((n,i)=>{if(/^HERO_(eye|glint)_/.test(n.name)){const s=n.scale||[1,1,1];channel(i,'scale',times.map((_,k)=>closed(k)?(n.name.includes('glint')?[.00001,.00001,.00001]:[s[0],s[1]*.06,s[2]]):s))}if(name==='Eat'&&n.name==='HERO_mouth')channel(i,'scale',times.map((_,k)=>[1,k%2?1.5:1,1]));});
   crumbs.forEach(i=>channel(i,'scale',times.map(()=>name==='Eat'?[.014,.009,.009]:[.00001,.00001,.00001])));j.animations.push(a)
  }
  animation('Blink',[0,2.8,2.94,3.08,4],k=>k===1||k===2);animation('Eat',[0,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8,2,2.4],k=>k===4);animation('Sleep',[0,1,2],()=>true);
  const binary=new Uint8Array((byteLength+3)&~3);for(const c of chunks)binary.set(c.data,c.offset);j.buffers[0].byteLength=binary.length;const text=new TextEncoder().encode(JSON.stringify(j)),json=new Uint8Array((text.length+3)&~3);json.fill(32);json.set(text);const out=new ArrayBuffer(28+json.length+binary.length),v=new DataView(out);v.setUint32(0,0x46546c67,true);v.setUint32(4,2,true);v.setUint32(8,out.byteLength,true);v.setUint32(12,json.length,true);v.setUint32(16,0x4e4f534a,true);new Uint8Array(out,20,json.length).set(json);const at=20+json.length;v.setUint32(at,binary.length,true);v.setUint32(at+4,0x004e4942,true);new Uint8Array(out,at+8).set(binary);return out
 }
 const cache=new Map();async function load(url){if(!cache.has(url))cache.set(url,fetch(url).then(r=>{if(!r.ok)throw Error('model');return r.arrayBuffer()}).then(parse).catch(e=>{cache.delete(url);throw e}));return cache.get(url)}
 root.WophWardrobe3D={parse,combine,async assemble(base,items){const parts=await Promise.all([base+'wardrobe/models/hamster-base.glb',...items.map(i=>base+i.model)].map(load));if(items.some(i=>['top','bottom','outfit'].includes(i.slot))){const body={json:JSON.parse(JSON.stringify(parts[0].json)),bin:parts[0].bin};const hidden=new Set(body.json.nodes.map((n,i)=>n.name==='HERO_belly'?i:-1).filter(i=>i>=0));for(const n of body.json.nodes)if(n.children)n.children=n.children.filter(i=>!hidden.has(i));parts[0]=body}return petMotion(combine(parts))}};
 root.WophWardrobe3D.petMotion=petMotion;
 if(typeof module!=='undefined'&&module.exports)module.exports={parse,combine,petMotion};
})(typeof window!=='undefined'?window:globalThis);
