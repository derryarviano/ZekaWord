/* Non-destructive delivery derivatives; original imagegen PNG masters stay intact. */
const fs=require('node:fs'),path=require('node:path');
const sharp=require(process.env.WOPH_SHARP_PATH||'sharp');
const root=path.resolve(__dirname,'../prototype/assets');
(async()=>{
 const files=[...['worlds','engine-icons'].flatMap(dir=>fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith('.png')).map(f=>({file:path.join(root,dir,f),width:dir==='worlds'?640:256}))),{file:path.join(root,'wopi-3d-v1.png'),width:384}];
 let before=0,after=0;
 for(const {file,width} of files){const target=file.replace(/\.png$/,'.webp');await sharp(file).resize({width,withoutEnlargement:true}).webp({quality:88,alphaQuality:100}).toFile(target);before+=fs.statSync(file).size;after+=fs.statSync(target).size}
 console.log(JSON.stringify({assets:files.length,pngBytes:before,deliveryBytes:after,savedPercent:Math.round((1-after/before)*100)}));
})().catch(e=>{console.error(e.message);process.exitCode=1});
