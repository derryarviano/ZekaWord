/* Geometry is shared by the trace engine and validated without UI. */
(function(root){
 const circle=Array.from({length:121},(_,i)=>{const angle=Math.PI-i*2*Math.PI/120;return [150+92*Math.cos(angle),150+92*Math.sin(angle)]});circle[circle.length-1]=circle[0].slice();
 const sides=points=>points.slice(0,-1).map((p,i)=>[p,points[i+1]]);
 const pentagon=Array.from({length:6},(_,i)=>{const angle=-Math.PI/2-i*2*Math.PI/5;return [150+101*Math.cos(angle),150+101*Math.sin(angle)]});pentagon[5]=pentagon[0].slice();
 const course=[{id:'circle',strokes:[circle]},{id:'square',strokes:sides([[230,70],[70,70],[70,230],[230,230],[230,70]])},{id:'triangle',strokes:sides([[150,55],[55,235],[245,235],[150,55]])},{id:'rectangle',strokes:sides([[245,85],[55,85],[55,215],[245,215],[245,85]])},{id:'pentagon',strokes:sides(pentagon)}];
 if(typeof module!=='undefined'&&module.exports){module.exports={course};return}
 root.WophShapesJourney={open(options={}){
 if(document.querySelector('#woph-trace-player')||document.querySelector('#woph-play-player'))return;
 const english=options.language!=='id',t=(a,b)=>english?b:a;let index=0;
 function trace(){const item=course[index],name=word(item.id);const closeTrace=WophTracePlayer.open('shapes',{...options,title:'Figures & Shapes',eyebrow:`${index+1} / ${course.length} · ${t('TELUSURI','TRACE')} ${name}`,activeStrokeOnly:true,course:[{...item,symbol:name,label:name}],onComplete(){closeTrace();match()}})}
 function word(id){const item=WophPlayCore.shapes.find(s=>s.id===id);return english?item.enWord:item.idWord}
 function match(){WophPlayPlayer.open('shapes',{...options,journey:true,roundIndex:index,onRoundComplete(){index++;trace()},onRestart(){index=0;trace()}})}
 trace();
 }};
})(typeof window!=='undefined'?window:globalThis);
