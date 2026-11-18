const test=require('node:test'),assert=require('node:assert/strict');
const {Stroke,lessons}=require('../trace-core.js');
test('all six activities require ordered movement along every stroke',()=>{for(const items of Object.values(lessons))for(const item of items)for(const points of item.strokes){const stroke=new Stroke(points);assert.equal(stroke.start(stroke.cursor),true);for(const p of stroke.points.slice(1))stroke.move(p);assert.equal(stroke.done,true,item.symbol)}});
test('endpoint touch cannot complete a line',()=>{const s=new Stroke([[0,0],[0,200]]);assert.equal(s.start([0,200]),false);assert.equal(s.done,false);assert.equal(s.index,0)});
test('jump from start directly to end is rejected',()=>{const s=new Stroke([[0,0],[0,200]]);s.start([0,0]);assert.equal(s.move([0,200]),false);assert.equal(s.index,0)});
test('moving off the rail preserves earned progress',()=>{const s=new Stroke([[0,0],[0,200]]);s.start([0,0]);s.move([0,30]);const n=s.index;assert.equal(s.move([100,30]),false);assert.equal(s.index,n);assert.equal(s.done,false)});
test('lift and resume at last progress point',()=>{const s=new Stroke([[0,0],[0,200]]);s.start([0,0]);s.move([0,30]);s.stop();assert.equal(s.move([0,40]),false);assert.equal(s.start(s.cursor),true);for(const p of s.points.slice(s.index+1))s.move(p);assert.equal(s.done,true)});
test('closed curve does not complete just because endpoint equals start',()=>{const s=new Stroke([[100,100],[100,200],[200,200],[200,100],[100,100]]);s.start([100,100]);s.move([100,100]);assert.equal(s.done,false);assert.equal(s.index,0)});
test('reverse swipe does not erase or advance progress',()=>{const s=new Stroke([[0,0],[0,200]]);s.start([0,0]);s.move([0,30]);const n=s.index;s.move([0,0]);assert.equal(s.index,n)});
test('completed stroke cannot be started again',()=>{const s=new Stroke([[0,0],[0,50]]);s.start([0,0]);for(const p of s.points)s.move(p);assert.equal(s.done,true);assert.equal(s.start([0,0]),false)});

const {smooth,distance}=require('../trace-core.js');
test('smooth open curves preserve both endpoints and have dense segments',()=>{const points=[[0,50],[40,0],[80,50],[120,0]],out=smooth(points);assert.deepEqual(out[0],points[0]);assert.deepEqual(out.at(-1),points.at(-1));assert.ok(out.length>points.length*5);assert.ok(out.every((p,i)=>!i||distance(p,out[i-1])<4));});
test('closed curve joins continuously and retains a separate straight downstroke',()=>{const curve=lessons.tracing[2].strokes[0],first=curve[0],last=curve.at(-1);assert.ok(distance(first,last)<.00001);const a=[curve[1][0]-first[0],curve[1][1]-first[1]],b=[last[0]-curve.at(-2)[0],last[1]-curve.at(-2)[1]];assert.ok((a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b))>.98);assert.deepEqual(lessons.tracing[2].strokes[1],[[204,100],[204,215]]);});

test('smooth curves accept spaced touch events without depending on sample density',()=>{for(const item of lessons.tracing.slice(1)){const s=new Stroke(item.strokes[0]);s.start(s.cursor);for(let i=10;i<s.points.length;i+=10)s.move(s.points[i]);s.move(s.points.at(-1));assert.equal(s.done,true,item.symbol);}});
