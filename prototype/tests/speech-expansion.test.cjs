const {test}=require('node:test'),assert=require('node:assert/strict');const {planSpeech,speechBank,Session}=require('../play-core.js');
test('the correct picture appears in each slot once, and different draws change the slot order',()=>{
 const positions=draw=>planSpeech([],()=>draw).map(round=>round.choices.indexOf(round.id));
 const first=positions(.1),second=positions(.9);
 assert.deepEqual([...first].sort(),[0,1,2]);
 assert.deepEqual([...second].sort(),[0,1,2]);
 assert.notDeepEqual(first,second);
 const session=new Session('speech',{rounds:planSpeech([],()=>.1)});
 const before=[...session.current.choices];
 session.practice();
 assert.equal(session.choose(before.find(id=>id!==session.current.id)),false);
 assert.deepEqual(session.current.choices,before);
 assert.equal(session.choose(session.current.id),true);
});
test('speech picture bank rotates unseen words, keeps choices in the session and does not imply pronunciation scoring',()=>{assert.equal(speechBank.length,39);let hist=[];const seen=new Set();for(let visit=0;visit<3;visit++){const rounds=planSpeech(hist,()=>.5);assert.equal(rounds.length,3);const ids=rounds.map(x=>x.id);for(const r of rounds){assert.ok(!seen.has(r.id));assert.equal(new Set(r.choices).size,3);assert.deepEqual([...r.choices].sort(),[...ids].sort());seen.add(r.id)}const s=new Session('speech',{rounds});for(const r of rounds){assert.equal(s.practice(),true);assert.equal(s.choose(r.id),true);assert.equal(s.next(),true)}hist.push({startedAt:visit+1,answers:rounds.map(r=>({questionId:'speech:'+r.id,at:visit+1}))})}assert.equal(seen.size,9)});
