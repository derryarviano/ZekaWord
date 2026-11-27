// Actual shipped pet renderer and styles, with a synthetic in-memory profile.
// Does not connect to the account backend or read saved family data.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('C:/Users/asus/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const links=fs.readFileSync(path.join(root,'app/index.html'),'utf8').match(/<link[^>]*>/g).join('');
const scripts=['wardrobe-core','wardrobe-2d','pet-care-core','pet-scenes','wardrobe-player'];
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1);
 if(name==='store-pet.html'){
  res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${links}</head><body><main id="app"></main>${scripts.map(s=>`<script src="/${s}.js"></script>`).join('')}</body></html>`);return;
 }
 const file=[path.join(root,'app',name),path.join(root,'prototype',name)].find(p=>p.startsWith(root+path.sep)&&fs.existsSync(p)&&fs.statSync(p).isFile());
 if(!file){res.writeHead(404);res.end();return}
 const type=types[path.extname(file)]||'application/octet-stream';res.setHeader('Content-Type',type+(type.startsWith('text/')||type==='application/javascript'?'; charset=utf-8':''));fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 console.log('Local synthetic pet server ready');
 const browser=await chromium.launch({headless:true,timeout:20000,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 console.log('Capture browser ready');
 const output=path.join(root,'release/production/store-assets');fs.mkdirSync(output,{recursive:true});
 try{
  for(const lang of ['en','id']){
   const page=await browser.newPage({viewport:{width:540,height:960},deviceScaleFactor:2,reducedMotion:'reduce'});
   await page.goto(`http://127.0.0.1:${server.address().port}/store-pet.html`,{waitUntil:'domcontentloaded',timeout:20000});
   console.log(lang+': renderer page loaded');
   await page.evaluate(language=>{
    const memory=new Map(),now=Date.now(),id='synthetic-store-pet';
    memory.set('woph-wardrobe-v1',JSON.stringify({version:1,profiles:[{id,balance:24,owned:WophWardrobeCore.items.map(i=>i.id),equipped:{top:'blue-shirt',bottom:'navy-shorts'},claimed:[],petStyle:'boy',pet:{name:'Pip',stamina:75,fullness:65,sleepStartedAt:null,lastBrushedAt:now}}]}));
    window.WophWardrobe=new WophWardrobeCore.Wardrobe({getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)});
    window.WophPetScenes.begin=()=>Object.freeze({...WophPetScenes.scenes[1]});
    WophWardrobePlayer.open({profileId:id,language,assetBase:'/assets/'});
   },lang);
   await page.locator('#woph-wardrobe').waitFor({state:'visible'});
   await page.evaluate(async()=>{document.querySelectorAll('img[loading="lazy"]').forEach(i=>i.loading='eager');await Promise.race([Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))]),new Promise((_,reject)=>setTimeout(()=>reject(Error('Artwork loading timed out')),15000))])});
   const broken=await page.locator('#woph-wardrobe img').evaluateAll(imgs=>imgs.filter(i=>!i.complete||!i.naturalWidth).map(i=>i.getAttribute('src')));
   if(broken.length)throw Error('Missing pet artwork: '+broken.join(','));
   await page.evaluate(()=>document.activeElement?.blur());
   await page.screenshot({path:path.join(output,`woph-store-pet-${lang}.png`)});
   console.log(`${lang}: 1080x1920 screenshot, real renderer, synthetic data, no missing images`);
   await page.close();
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
