/* Create delivery copies only. Keep imagegen PNG masters unchanged. */
const fs=require('node:fs'),path=require('node:path');
const sharp=require(process.env.WOPH_SHARP_PATH||'sharp');
const base=path.resolve(__dirname,'../prototype/assets');
(async()=>{
 let count=0,bytes=0;
 for(const [dir,width]of Object.entries({'ui-3d':128,words:320,characters:384,'category-icons':256,ornaments:256})){
  for(const name of fs.readdirSync(path.join(base,dir)).filter(n=>/-v2\.png$/.test(n))){
   const source=path.join(base,dir,name),target=source.replace(/\.png$/,'.webp');
   let pipeline=sharp(source);if(!name.startsWith('count-park'))pipeline=pipeline.trim().extend({top:8,bottom:8,left:8,right:8,background:'#00000000'});
   await pipeline.resize({width:name.startsWith('count-park')?640:width,withoutEnlargement:true}).webp({quality:90,alphaQuality:100}).toFile(target);
   count++;bytes+=fs.statSync(target).size;
  }
 }
 console.log(JSON.stringify({assets:count,deliveryBytes:bytes}));
})().catch(e=>{console.error(e);process.exitCode=1});
