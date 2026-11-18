/* Register local facial patches; every state shares one immutable body/head. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sharp=require(process.env.WOPH_SHARP_PATH||'C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'prototype/assets/pet-2d'),review=path.join(root,'artifacts/pet-animation');
const transparent={create:{width:512,height:768,channels:4,background:'#00000000'}};
async function pixels(input){return (await sharp(input).ensureAlpha().raw().toBuffer())}
async function darkAnchor(frame,rect){const image=await sharp(frame).extract(rect).ensureAlpha().raw().toBuffer();const seen=new Uint8Array(rect.width*rect.height),components=[];
 for(let p=0;p<seen.length;p++){if(seen[p])continue;const dark=i=>image[i*4]<100&&image[i*4+1]<83&&image[i*4+2]<80&&image[i*4+3]>200;if(!dark(p))continue;const queue=[p];seen[p]=1;let sx=0,sy=0;for(let n=0;n<queue.length;n++){const i=queue[n],x=i%rect.width,y=Math.floor(i/rect.width);sx+=x;sy+=y;for(const q of [x?i-1:-1,x<rect.width-1?i+1:-1,y?i-rect.width:-1,y<rect.height-1?i+rect.width:-1])if(q>=0&&!seen[q]&&dark(q)){seen[q]=1;queue.push(q)}}components.push({x:rect.left+sx/queue.length,y:rect.top+sy/queue.length,size:queue.length})}
 const best=components.sort((a,b)=>b.size-a.size)[0];if(!best||best.size<8)throw Error('Facial landmark not found');return best;
}
async function patch(frame,source,target,shape='round'){const width=source.width,height=source.height,svg=Buffer.from(`<svg width="${width}" height="${height}">${shape==='eye'?`<ellipse cx="${width/2}" cy="${height/2}" rx="${width/2-5}" ry="${height/2-5}" fill="white"/>`:`<rect x="7" y="7" width="${width-14}" height="${height-14}" rx="20" fill="white"/>`}</svg>`),mask=await sharp(svg).blur(4).png().toBuffer();const image=await sharp(frame).extract(source).composite([{input:mask,blend:'dest-in'}]).png().toBuffer();return {input:image,left:target.left,top:target.top}}
async function overlay(parts){const image=await sharp(transparent).composite(parts).png().toBuffer();const nose=Buffer.from('<svg width="512" height="768"><rect x="287" y="195" width="51" height="43" fill="white"/></svg>');return sharp(image).composite([{input:nose,blend:'dest-out'}]).png().toBuffer()}
async function main(){fs.mkdirSync(out,{recursive:true});fs.mkdirSync(review,{recursive:true});const sheet=path.join(out,'hamster-expressions-v1.png'),frames=[];for(let i=0;i<4;i++)frames.push(await sharp(sheet).extract({left:(i%2)*512,top:Math.floor(i/2)*768,width:512,height:768}).png().toBuffer());
 const base=frames[0],closed=frames[1],eating=frames[3],mouthRect={left:260,top:243,width:105,height:46};
 const left=await darkAnchor(closed,{left:189,top:170,width:90,height:39}),right=await darkAnchor(closed,{left:316,top:158,width:82,height:42});
 const eyeParts=[];for(const [anchor,target]of [[left,{left:181,top:137}],[right,{left:304,top:125}]])eyeParts.push(await patch(closed,{left:Math.round(anchor.x)-50,top:Math.round(anchor.y)-54,width:100,height:92},target,'eye'));
 const blink=await overlay(eyeParts),idleMouth=await darkAnchor(base,mouthRect),closedMouth=await darkAnchor(closed,mouthRect),eatMouth=await darkAnchor(eating,mouthRect);
 const closedPart=await patch(closed,{left:260,top:235,width:114,height:70},{left:260+Math.round(idleMouth.x-closedMouth.x),top:235+Math.round(idleMouth.y-closedMouth.y)});
 const eatPart=await patch(eating,{left:224,top:233,width:158,height:91},{left:224+Math.round(idleMouth.x-eatMouth.x),top:233+Math.round(idleMouth.y-eatMouth.y)});
 const sleep=await overlay([...eyeParts,closedPart]),eatClosed=await overlay([eatPart]);
 const mouthOpen=await patch(base,{left:276,top:241,width:72,height:43},{left:276,top:241});
 const eatOpen=await overlay([{input:eatClosed,left:0,top:0},mouthOpen]);
 const images={'hamster-base-registered-v2':base,'hamster-blink-v2':blink,'hamster-sleep-v2':sleep,'hamster-eat-closed-v2':eatClosed,'hamster-eat-open-v2':eatOpen};
 for(const [name,image]of Object.entries(images))await sharp(image).webp({lossless:true,effort:4}).toFile(path.join(out,name+'.webp'));
 const states={idle:base,blink:await sharp(base).composite([{input:blink}]).png().toBuffer(),sleep:await sharp(base).composite([{input:sleep}]).png().toBuffer(),'eat-closed':await sharp(base).composite([{input:eatClosed}]).png().toBuffer(),'eat-open':await sharp(base).composite([{input:eatOpen}]).png().toBuffer()};
 const original=await pixels(base),report={canvas:{width:512,height:768},bodySource:'hamster-base-registered-v2.webp',anchors:{closedLeft:left,closedRight:right,mouth:idleMouth},states:{}};
 const allowed=[{x:181,y:137,w:100,h:92},{x:304,y:125,w:100,h:92},{x:eatPart.left,y:eatPart.top,w:158,h:91},{x:closedPart.left,y:closedPart.top,w:114,h:70},{x:276,y:241,w:72,h:43}];
 for(const [name,image]of Object.entries(states)){await sharp(image).toFile(path.join(review,name+'.png'));const data=await pixels(image);let silhouetteChanges=0,bodyChanges=0,noseChanges=0;for(let y=0;y<768;y++)for(let x=0;x<512;x++){const i=(y*512+x)*4;if((data[i+3]>16)!==(original[i+3]>16))silhouetteChanges++;const diff=Math.max(...[0,1,2].map(c=>Math.abs(data[i+c]-original[i+c])));if(original[i+3]>250&&diff>1&&!allowed.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h))bodyChanges++;if(x>=292&&x<332&&y>=198&&y<232&&diff>1)noseChanges++}report.states[name]={silhouetteChanges,bodyChanges,noseChanges};assert.equal(silhouetteChanges,0,name+' silhouette moved');assert.equal(bodyChanges,0,name+' body changed');assert.equal(noseChanges,0,name+' nose moved')}
 fs.writeFileSync(path.join(review,'registration-report.json'),JSON.stringify(report,null,2));
 const sequence=['idle','blink','idle','eat-closed','eat-open','eat-closed','eat-open','sleep'],raw=[];for(const name of sequence)raw.push(await pixels(states[name]));await sharp(Buffer.concat(raw),{raw:{width:512,height:768*sequence.length,channels:4,pageHeight:768}}).gif({loop:0,delay:[1400,140,900,300,300,300,300,1800]}).toFile(path.join(review,'registered-animation.gif'));
 console.log(JSON.stringify(report));
}
main().catch(e=>{console.error(e);process.exitCode=1});
