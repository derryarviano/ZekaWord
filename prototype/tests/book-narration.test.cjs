const {test}=require('node:test'),assert=require('node:assert/strict');
const content=require('../literacy-content.js'),catalog=require('../learning-catalog.js');

test('composed books expose three reusable spoken sentences in both languages',()=>{
 for(const language of ['en','id'])for(const place of catalog.worlds)for(const character of content.bookCharacters){
  const lines=content.bookLines(language,place,character,language==='id'?'apel':'apple');
  assert.equal(lines.length,3);
  assert.ok(lines.every(line=>line.startsWith(character+' ')&&line.endsWith('.')&&!line.includes('undefined')));
  assert.ok(content.bookProps[place.id].length>0);
  assert.match(lines[1],language==='id'?/melihat apel\./:/sees an apple\./);
 }
 const place=catalog.worlds.find(w=>w.id==='home');
 assert.equal(content.bookLines('en',place,'Wopi','book')[1],'Wopi sees a book.');
});
