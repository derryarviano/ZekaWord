// Read-only conversion of approved web content to platform-neutral Flutter data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
// Some legacy directories are junctions to F:. Resolve the requested workspace,
// not this script's realpath, so output stays beside its Flutter project.
const root=process.cwd(),out=path.join(root,'flutter/assets');
fs.mkdirSync(out,{recursive:true});
const sandbox={console,Math,Date,Set,Map,JSON};sandbox.globalThis=sandbox;
vm.createContext(sandbox);
const sources=['learning-catalog','trace-core','twins-core','spelling-core','play-core','count-core','literacy-content','syllable-content','materials-expansion','wardrobe-core'];
for(const name of sources)vm.runInContext(fs.readFileSync(path.join(root,'prototype',name+'.js'),'utf8'),sandbox,{filename:name,timeout:10000});
const s=sandbox,courses={};
const books={};
for(const lang of ['en','id']){books[lang]={};for(const world of s.WophLearningCatalog.worlds){
 const props=s.WophLiteracyContent.bookProps[world.id].map(art=>({art,word:s.WophMaterialsExpansion.bank(lang).find(w=>w.art===art).word}));
 books[lang][world.id]={props,lines:Object.fromEntries(s.WophLiteracyContent.bookCharacters.map(character=>[character,Object.fromEntries(props.map(p=>[p.art,s.WophLiteracyContent.bookLines(lang,world,character,p.word)]))]))};
}}
const shapePaths=require(path.join(root,'prototype/shapes-journey.js')).course;
const countPlayer=fs.readFileSync(path.join(root,'prototype/count-player.js'),'utf8');
const glyphSource=countPlayer.slice(countPlayer.indexOf(' const digitPaths='),countPlayer.indexOf(' const glyph='));
const numberGlyphs=vm.runInContext('(function(){'+glyphSource+';return digitPaths;})()',sandbox);
// Capture the exact authored A-Z paths without running any DOM/player code.
const journey=fs.readFileSync(path.join(root,'prototype/uppercase-journey.js'),'utf8');
const geometry=journey.slice(journey.indexOf(' const allLessons='),journey.indexOf(' const prefix='));
const alphabetCourses={};
for(const lang of ['en','id']){alphabetCourses[lang]={};for(const lower of [false,true]){
 sandbox.lower=lower;sandbox.english=lang==='en';sandbox.smooth=s.WophTraceCore.smooth;
 alphabetCourses[lang][lower?'lowercase':'uppercase']=vm.runInContext('(function(){'+geometry+';return allLessons;})()',sandbox);
}}
for(const lang of ['en','id']){courses[lang]={};for(const engine of s.WophLearningCatalog.engines){
 if(['letters','spelling','tracing','speech','syllable-read','word-board'].includes(engine.id))continue;
 const course=s.WophLiteracyContent.makeCourse(engine.id,lang);
 if(course?.rounds?.length)courses[lang][engine.id]=course;
}for(const world of s.WophLearningCatalog.worlds)for(const engine of world.missions){
 if(['letters','tracing','spelling','speech','my-book'].includes(engine))continue;
 const course=s.WophLiteracyContent.makeCourse(engine,lang,world.id);
 if(course?.rounds?.length)courses[lang][world.id+':'+engine]=course;
}}
const data={schema:1,catalog:s.WophLearningCatalog,courses,books,alphabetCourses,shapePaths,numberGlyphs,spelling:s.WophSpellingCore.banks,syllables:s.WophSyllableContent,tracing:s.WophTraceCore.lessons,alphabet:s.WophTraceCore.alphabetAdditions,twins:s.WophTwinsCore.boards,numbers:s.WophCountCore.rounds,shapes:s.WophPlayCore.shapes,speech:s.WophPlayCore.speechBank,wardrobe:s.WophWardrobeCore.items,access:JSON.parse(fs.readFileSync(path.join(root,'config/access-policy.json')))};
fs.writeFileSync(path.join(out,'content.json'),JSON.stringify(data));
const assetRoot=path.join(root,'prototype/assets'),files=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else if((/\.(webp|png|svg|jpg|jpeg|ttf|mp3|json|txt)$/i.test(entry.name)||entry.name==='LICENSE')&&!/(?:staging|archive|models|source)/i.test(path.relative(assetRoot,p)))files.push(p)}}walk(assetRoot);
// PNG source twins are not runtime assets when an approved WebP exists.
const narration=new Set();for(const name of ['manifest','expanded-manifest','guide-manifest','piper-preview-manifest','letters-manifest']){
 for(const value of Object.values(JSON.parse(fs.readFileSync(path.join(assetRoot,'audio/narrator',name+'.json')))))if(typeof value==='string'&&/^[-a-z0-9]+\.mp3$/.test(value))narration.add(value);
}
const selected=files.filter(f=>{const rel=path.relative(assetRoot,f).replaceAll('\\','/');
 if(rel.endsWith('.png')&&fs.existsSync(f.slice(0,-4)+'.webp'))return false;
 if(rel==='pet-2d/hamster-expressions-v1.png'||rel.endsWith('.ttf')&&!['fonts/fredoka-variable.ttf','fonts/Andika-Regular.ttf','fonts/Andika-Bold.ttf'].includes(rel))return false;
 if(rel.startsWith('audio/narrator/')&&rel.endsWith('.mp3')&&!narration.has(path.basename(f)))return false;
 if(rel.startsWith('audio/')&&rel.endsWith('.mp3')&&!rel.startsWith('audio/narrator/')&&!['audio/woph-home-bgm-v2.mp3','audio/sfx/drum-dung-v1.mp3','audio/sfx/correct-chime-v1.mp3','audio/sfx/try-again-v1.mp3','audio/sfx/star-pop-v1.mp3','audio/sfx/mic-on-v1.mp3','audio/sfx/celebrate-v1.mp3'].includes(rel))return false;
 return true;
});
let bytes=0;for(const f of selected){const rel=path.relative(assetRoot,f),dest=path.join(out,'art',rel);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(f,dest);bytes+=fs.statSync(f).size}
// Remove only generated copies that have just been excluded; source assets stay intact.
const generatedRoot=path.resolve(out,'art')+path.sep,keep=new Set(selected.map(f=>path.resolve(out,'art',path.relative(assetRoot,f))));
for(const f of files){const generated=path.resolve(out,'art',path.relative(assetRoot,f));if(!generated.startsWith(generatedRoot))throw Error('Unsafe output path');if(!keep.has(generated)&&fs.existsSync(generated))fs.unlinkSync(generated);}
const manifest={schema:1,sourceHashes:Object.fromEntries([...sources,'uppercase-journey'].map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'prototype',n+'.js'))).digest('hex')])),courses:Object.fromEntries(Object.entries(courses).map(([l,c])=>[l,Object.values(c).reduce((n,x)=>n+x.rounds.length,0)])),assets:selected.length,bytes};
fs.writeFileSync(path.join(out,'migration-manifest.json'),JSON.stringify(manifest,null,2));
const dirs=[...new Set(selected.map(f=>'assets/art/'+path.relative(assetRoot,path.dirname(f)).replaceAll('\\','/')+'/'))].sort();
fs.writeFileSync(path.join(root,'flutter/pubspec.yaml'),`name: woph\ndescription: Native Flutter migration of WOPH\npublish_to: none\nversion: 0.4.0+13\nenvironment:\n  sdk: '>=3.10.0 <4.0.0'\ndependencies:\n  flutter:\n    sdk: flutter\n  flutter_svg: ^2.2.0\n  shared_preferences: ^2.5.3\n  audioplayers: ^6.5.1\n  http: ^1.4.0\n  crypto: ^3.0.6\n  flutter_secure_storage: ^9.2.4\ndev_dependencies:\n  flutter_test:\n    sdk: flutter\n  flutter_lints: ^6.0.0\nflutter:\n  uses-material-design: true\n  assets:\n    - assets/content.json\n    - assets/migration-manifest.json\n${dirs.map(d=>'    - '+d).join('\n')}\n  fonts:\n    - family: Fredoka\n      fonts:\n        - asset: assets/art/fonts/fredoka-variable.ttf\n    - family: Andika\n      fonts:\n        - asset: assets/art/fonts/Andika-Regular.ttf\n        - asset: assets/art/fonts/Andika-Bold.ttf\n          weight: 700\n`);
console.log(JSON.stringify(manifest,null,2));
