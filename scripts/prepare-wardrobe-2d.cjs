/* Delivery preparation only: retain every original imagegen master unchanged. */
const fs=require('node:fs'),path=require('node:path');
const sharp=require(process.env.WOPH_SHARP_PATH||'C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const {items}=require('../prototype/wardrobe-core.js');
const root=path.resolve(__dirname,'..'),source=path.join(root,'design/hamster-2d/wardrobe/masters'),out=path.join(root,'prototype/assets/pet-2d/wardrobe');
const baseBoxes={top:[75,327,390,300],bottom:[82,548,386,155],outfit:[76,326,392,380],neck:[204,314,192,92],head:[122,4,310,140],face:[187,133,211,90],bag:[50,435,142,195],'bag-charm':[88,525,42,58]};
const overrides={'mint-glasses':[130,116,270,115],'rose-glasses':[124,113,278,122],'yellow-bow':[245,322,120,57],'pink-bow':[245,322,120,57],'pink-head-bow':[125,27,116,86],'flower-headband':[140,22,265,112],'blue-cap':[147,4,273,143],'amber-goggles':[180,124,228,102],'teal-trousers':[85,528,380,178]};
async function prepare(){fs.mkdirSync(out,{recursive:true});const pngDir=path.join(root,'design/hamster-2d/wardrobe/layers-png');fs.mkdirSync(pngDir,{recursive:true});fs.mkdirSync(path.join(out,'icons'),{recursive:true});const catalog=[];
 for(const item of items){const file=path.join(source,item.id+'.png');if(!fs.existsSync(file))continue;
  const image=sharp(file),meta=await image.metadata();if(!meta.hasAlpha)throw Error('No alpha: '+item.id);
  const trimmed=await image.trim({threshold:8}).png().toBuffer();const [x,y,width,height]=overrides[item.id]||baseBoxes[item.slot];
  let fitted=await sharp(trimmed).resize({width,height,fit:'inside'}).png().toBuffer({resolveWithObject:true});
  let left=x+Math.round((width-fitted.info.width)/2),top=y+Math.round((height-fitted.info.height)/2);if(item.id==='blue-glasses'){fitted=await sharp(trimmed).resize({width:245,height:111,fit:'fill'}).rotate(-16,{background:'#00000000'}).png().toBuffer({resolveWithObject:true});left=170;top=76;}
  const canvas=await sharp({create:{width:512,height:768,channels:4,background:'#00000000'}}).composite([{input:fitted.data,left,top}]).png().toBuffer();fs.writeFileSync(path.join(pngDir,item.id+'.png'),canvas);await sharp(canvas).webp({quality:92,alphaQuality:100}).toFile(path.join(out,item.id+'.webp'));
  await sharp(trimmed).resize({width:256,height:256,fit:'contain',background:'#00000000'}).png().toFile(path.join(out,'icons',item.id+'.png'));
  const {model,...illustrated}=item;catalog.push({...illustrated,layer:'pet-2d/wardrobe/'+item.id+'.webp',image:'pet-2d/wardrobe/icons/'+item.id+'.png',box:{left,top,width:fitted.info.width,height:fitted.info.height},assetStatus:'illustrated-2d'});
 }
 // Restore just the original fingers in front of clothing. This is source-image occlusion, not new painted artwork.
 const mask=Buffer.from('<svg width="512" height="768"><path fill="white" d="M133 419 C141 397 177 397 212 404 C240 401 264 408 279 425 C296 449 276 464 252 467 C208 475 153 465 136 446 C128 436 127 429 133 419Z M376 401 C402 390 431 394 440 411 C452 433 430 454 409 459 C385 467 367 458 364 440 C361 424 366 412 376 401Z"/></svg>');
 await sharp(path.join(root,'design/hamster-2d/wardrobe/hamster-registration.png')).composite([{input:await sharp(mask).blur(1.5).png().toBuffer(),blend:'dest-in'}]).webp({quality:95,alphaQuality:100}).toFile(path.join(out,'paws-front.webp'));
 fs.writeFileSync(path.join(root,'design/hamster-2d/wardrobe/catalog.json'),JSON.stringify({version:3,canvas:{width:512,height:768},items:catalog},null,2));
 console.log(JSON.stringify({prepared:catalog.length,total:items.length}));
}
prepare().catch(e=>{console.error(e);process.exitCode=1});
