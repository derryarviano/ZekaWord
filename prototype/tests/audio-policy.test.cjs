const {test}=require('node:test');const assert=require('node:assert/strict');
const {allowed,clamp}=require('../audio-manager.js');
test('music requires a gesture, visible Home and no activity or parent dialog',()=>{
 const state={enabled:true,level:.4,unlocked:true,home:true,blocked:false,visible:true};
 assert.equal(allowed(state),true);
 for(const [key,value]of Object.entries({enabled:false,level:0,unlocked:false,home:false,blocked:true,visible:false}))assert.equal(!!allowed({...state,[key]:value}),false,key);
});
test('stored music volume stays within bounds without muting lesson speech',()=>{assert.equal(clamp(-5),0);assert.equal(clamp(9),1);assert.equal(clamp('invalid'),.4);assert.equal(clamp(.4),.4)});
