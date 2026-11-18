const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync(require.resolve('../../app/app.js'),'utf8').split('\n').find(line=>line.startsWith('function confirmProfile()'));
const render=new Function('state','ui','esc','ph','button','char',source+';return confirmProfile()');
const ui=(id,en)=>en,esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
test('an earlier nickname is reused without asking for it again',()=>{const html=render({onboard:{nickname:'Test <child>',ageBand:'2-3',language:'en'},me:{profiles:[]}},ui,esc,()=>'',()=>'',()=>'' );assert.match(html,/type="hidden" name="nickname"/);assert.doesNotMatch(html,/<label>Nickname/);assert.match(html,/Test &lt;child&gt;/)});
test('missing nickname from an older incomplete setup still has one recovery field',()=>{const html=render({onboard:{nickname:'',ageBand:'2-3',language:'en'},me:{profiles:[]}},ui,esc,()=>'',()=>'',()=>'' );assert.match(html,/<label>Nickname/);assert.match(html,/name="nickname" maxlength="30" required/)});
