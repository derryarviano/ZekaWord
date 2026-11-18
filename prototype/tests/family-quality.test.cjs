const {test}=require('node:test');const assert=require('node:assert/strict');
const {planCourse}=require('../literacy-core.js');const {PracticeLog}=require('../learning-progress.js');
const course={engine:'sound-hunt',worldId:null,rounds:Array.from({length:7},(_,i)=>({id:'q'+i,choices:[{value:'a'},{value:'b'},{value:'c'}]}))};
test('short sessions prioritize unseen questions and preserve the source bank',()=>{
 const original=JSON.stringify(course),history=[{activityId:'sound-hunt',worldId:null,startedAt:5,answers:[0,1,2].map(i=>({questionId:'q'+i,at:5}))}];
 assert.deepEqual(planCourse(course,history,3,()=>.999).rounds.map(r=>r.id),['q3','q4','q5']);assert.equal(JSON.stringify(course),original);
 history.push({activityId:'sound-hunt',worldId:null,startedAt:6,answers:[3,4,5].map(i=>({questionId:'q'+i,at:6}))});
 const next=planCourse(course,history,3,()=>.999);assert.deepEqual(next.rounds.map(r=>r.id),['q6','q0','q1']);assert.equal(next.rounds[0].choices[0].value,'a');
});
test('connected story questions retain narrative order even after attempts',()=>{
 const story={...course,engine:'comprehension',rounds:course.rounds.slice(0,3)};
 assert.deepEqual(planCourse(story,[{answers:[{questionId:'q0',at:99}]}]).rounds.map(r=>r.id),['q0','q1','q2']);
});
test('weekly notebook isolates child and language, counts distinct questions, excludes old/future records',()=>{
 const now=new Date(2026,9,30,12).getTime(),rows=[
 {profileId:'a',language:'en',startedAt:now-1000,activeMs:60000,status:'completed',answers:[{questionId:'q1'},{questionId:'q1'}]},
 {profileId:'b',language:'en',startedAt:now-1000,activeMs:90000,status:'completed'},
 {profileId:'a',language:'id',startedAt:now-1000,activeMs:90000,status:'completed'},
 {profileId:'a',language:'en',startedAt:now-8*86400000,activeMs:90000,status:'completed'},
 {profileId:'a',language:'en',startedAt:now+86400000,activeMs:90000,status:'completed'}];
 const log=new PracticeLog({storage:{getItem:()=>JSON.stringify(rows)},now:()=>now});const week=log.weekly('a','en');assert.equal(week.days.length,7);assert.equal(week.completed,1);assert.equal(week.activeMs,60000);assert.equal(week.uniqueQuestions,1);assert.equal(week.activeDays,1);
});
