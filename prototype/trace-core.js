/* Shared ordered tracing geometry. Coordinates use the SVG viewBox. */
(function(root){
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function sample(points,spacing=5){const out=[points[0].slice()];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/spacing);for(let j=1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return out}
 // Sample a continuous Catmull–Rom curve once, then share these points between
 // drawing, touch validation, the active arrow and the demonstration.
 function smooth(points,closed=false){
  const knots=closed?points.slice(0,-1):points;
  const out=[knots[0].slice()],count=closed?knots.length:knots.length-1;
  const at=i=>closed?knots[(i+knots.length)%knots.length]:knots[Math.max(0,Math.min(knots.length-1,i))];
  for(let i=0;i<count;i++){
   const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2),steps=Math.max(8,Math.ceil(distance(p1,p2)/2));
   for(let j=1;j<=steps;j++){
    const t=j/steps,t2=t*t,t3=t2*t;
    out.push([0,1].map(axis=>.5*((2*p1[axis])+(-p0[axis]+p2[axis])*t+(2*p0[axis]-5*p1[axis]+4*p2[axis]-p3[axis])*t2+(-p0[axis]+3*p1[axis]-3*p2[axis]+p3[axis])*t3)));
   }
  }
  return out;
 }
 class Stroke {
  constructor(points,tolerance=22){this.points=sample(points);this.index=0;this.tolerance=tolerance;this.active=false;this.done=false}
  get cursor(){return this.points[this.index]}
  start(point){this.active=!this.done&&distance(point,this.cursor)<=this.tolerance;return this.active}
  move(point){
   if(!this.active||this.done)return false;
   // Never bridge a large jump or award completion for touching the endpoint.
   if(distance(point,this.cursor)>this.tolerance*2.4)return false;
   let best=this.index,bestDistance=Infinity;
   for(let i=this.index,travel=0;i<this.points.length;i++){if(i>this.index)travel+=distance(this.points[i-1],this.points[i]);if(travel>this.tolerance*2.4)break;const d=distance(point,this.points[i]);if(d<bestDistance){best=i;bestDistance=d}}
   if(bestDistance>this.tolerance)return false;
   this.index=best;
   if(this.index>=this.points.length-2&&distance(point,this.points.at(-1))<this.tolerance/2){this.index=this.points.length-1;this.done=true;this.active=false}
   return true;
  }
  stop(){this.active=false}
 }
 const lessons={
  tracing:[{symbol:'l',label:'huruf l',strokes:[[[150,55],[150,245]]]},{symbol:'c',label:'huruf c',strokes:[[[218,88],[194,65],[160,58],[125,65],[97,88],[80,120],[76,153],[84,192],[108,224],[141,240],[178,240],[210,223]]]},{symbol:'a',label:'huruf a',strokes:[[[202,100],[175,84],[143,86],[116,106],[102,136],[103,171],[119,201],[147,214],[177,208],[200,186],[204,153],[202,100]],[[204,100],[204,215]]]}],
  digits:[{symbol:'1',label:'angka satu',strokes:[[[115,95],[155,55],[155,240]]]},{symbol:'2',label:'angka dua',strokes:[[[83,92],[104,66],[136,55],[172,58],[200,78],[214,108],[208,139],[187,166],[87,240],[217,240]]]},{symbol:'3',label:'angka tiga',strokes:[[[87,72],[120,55],[161,55],[195,70],[207,94],[202,120],[180,142],[150,148],[182,152],[207,171],[216,197],[203,224],[175,240],[135,244],[100,231],[83,215]]]}]
 };
 lessons.tracing[1].strokes[0]=smooth(lessons.tracing[1].strokes[0]);
 lessons.tracing[2].strokes[0]=smooth(lessons.tracing[2].strokes[0],true);
 lessons.digits.push(
  {symbol:'4',label:'angka empat',strokes:[[[188,55],[83,177],[220,177]],[[188,55],[188,240]]]},
  {symbol:'5',label:'angka lima',strokes:[[[210,58],[101,58],[94,143]],smooth([[94,143],[124,126],[159,124],[191,139],[209,165],[212,193],[201,218],[176,236],[143,243],[112,237],[86,220]])]}
 );
 lessons.digits.push(
  {symbol:'6',label:'angka enam',strokes:[smooth([[205,65],[167,57],[124,82],[96,125],[91,182],[112,227],[157,243],[197,221],[212,183],[197,148],[158,136],[120,149],[94,178]])]},
  {symbol:'7',label:'angka tujuh',strokes:[[[86,58],[215,58],[125,240]]]},
  {symbol:'8',label:'angka delapan',strokes:[smooth([[150,145],[111,120],[97,90],[114,66],[149,56],[187,67],[202,93],[186,119],[150,145],[111,172],[92,201],[108,226],[150,242],[192,226],[208,198],[189,170],[150,145]])]}
 );
 lessons.tracing.push(
  {symbol:'b',label:'huruf b',strokes:[[[92,45],[92,232]],smooth([[92,149],[116,121],[150,114],[185,125],[205,152],[207,187],[189,218],[155,231],[120,224],[92,201]])]},
  {symbol:'d',label:'huruf d',strokes:[smooth([[205,150],[188,126],[160,116],[132,123],[111,143],[104,169],[110,197],[128,218],[155,228],[182,219],[202,199],[205,175],[205,150]],true),[[205,45],[205,230]]]},
  {symbol:'m',label:'huruf m',strokes:[[[60,125],[60,230]],smooth([[60,160],[76,132],[102,122],[125,132],[140,157],[140,230]]),smooth([[140,160],[157,133],[183,122],[207,134],[222,158],[222,230]])]},
  {symbol:'s',label:'huruf s',strokes:[smooth([[210,105],[185,88],[150,86],[119,95],[103,114],[109,132],[130,145],[165,153],[192,165],[201,183],[193,203],[171,216],[137,218],[107,204]])]},
  {symbol:'t',label:'huruf t',strokes:[smooth([[145,62],[145,179],[147,207],[160,220],[179,220],[196,209]]),[[101,120],[195,120]]]},
  {symbol:'h',label:'huruf h',strokes:[[[90,45],[90,230]],smooth([[90,160],[108,132],[135,121],[164,128],[186,150],[192,174],[192,230]])]},
  {symbol:'k',label:'huruf k',strokes:[[[90,45],[90,230]],[[190,120],[92,178]],[[92,178],[202,230]]]},
  {symbol:'p',label:'huruf p',strokes:[[[94,120],[94,265]],smooth([[94,150],[115,127],[145,119],[174,127],[194,148],[200,176],[192,202],[172,218],[143,222],[116,212],[94,194]])]},
  {symbol:'r',label:'huruf r',strokes:[[[90,120],[90,230]],smooth([[90,163],[104,137],[128,122],[155,124],[177,138]])]}
 );
 lessons.tracing.push(
  {"symbol":"i","label":"huruf i","strokes":[[[150,121],[150,230]],[[150,76],[150,81]]]},
  {"symbol":"g","label":"huruf g","strokes":[[[199,150],[196.03,144.61],[192.86,139.7],[189.5,135.27],[185.94,131.31],[182.18,127.83],[178.23,124.83],[174.09,122.3],[169.75,120.25],[165.21,118.68],[160.48,117.58],[155.56,116.96],[150.44,116.81],[145.12,117.14],[139.61,117.95],[133.9,119.24],[128.0,121.0],[122.73,123.25],[117.92,125.77],[113.57,128.54],[109.69,131.56],[106.26,134.85],[103.3,138.39],[100.79,142.19],[98.75,146.25],[97.17,150.57],[96.05,155.14],[95.39,159.97],[95.19,165.06],[95.45,170.41],[96.17,176.02],[97.36,181.88],[99.0,188.0],[100.89,193.03],[103.06,197.62],[105.52,201.78],[108.25,205.5],[111.27,208.78],[114.56,211.62],[118.14,214.03],[122.0,216.0],[126.14,217.53],[130.56,218.62],[135.27,219.28],[140.25,219.5],[145.52,219.28],[151.06,218.62],[156.89,217.53],[163.0,216.0],[165.95,215.07],[168.81,214.02],[171.58,212.85],[174.25,211.56],[176.83,210.16],[179.31,208.64],[181.7,207.0],[184.0,205.25],[186.2,203.38],[188.31,201.39],[190.33,199.29],[192.25,197.06],[194.08,194.72],[195.81,192.27],[197.45,189.69],[199.0,187.0]],[[199,121],[199,228],[198.85,233.1],[198.41,237.91],[197.66,242.41],[196.62,246.62],[195.29,250.54],[193.66,254.16],[191.73,257.48],[189.5,260.5],[186.98,263.23],[184.16,265.66],[181.04,267.79],[177.62,269.62],[173.91,271.16],[169.91,272.41],[165.6,273.35],[161.0,274.0],[156.8,274.29],[152.7,274.41],[148.71,274.35],[144.81,274.12],[141.02,273.73],[137.33,273.16],[133.74,272.41],[130.25,271.5],[126.86,270.41],[123.58,269.16],[120.39,267.73],[117.31,266.12],[114.33,264.35],[111.45,262.41],[108.68,260.29],[106.0,258.0]]]},
  {"symbol":"n","label":"huruf n","strokes":[[[86,122],[86,230]],[[86,159],[88.95,153.7],[92.06,148.78],[95.33,144.26],[98.75,140.12],[102.33,136.38],[106.06,133.03],[109.95,130.07],[114.0,127.5],[118.2,125.32],[122.56,123.53],[127.08,122.13],[131.75,121.12],[136.58,120.51],[141.56,120.28],[146.7,120.45],[152.0,121.0],[158.3,121.8],[164.19,122.97],[169.67,124.49],[174.75,126.38],[179.42,128.62],[183.69,131.22],[187.55,134.18],[191.0,137.5],[194.05,141.18],[196.69,145.22],[198.92,149.62],[200.75,154.38],[202.17,159.49],[203.19,164.97],[203.8,170.8],[204.0,177.0],[204,230]]]},
  {"symbol":"w","label":"huruf w","strokes":[[[62,120],[107,230],[150,158],[193,230],[238,120]]]},
  {"symbol":"z","label":"huruf z","strokes":[[[93,121],[207,121],[93,230],[207,230]]]}
 );
 const lowerOval=[[205,169],[190,131],[150,117],[111,132],[95,169],[110,213],[150,230],[190,214],[205,169]];
 const upperOval=[[150,55],[104,72],[77,114],[75,162],[99,213],[150,239],[201,213],[225,162],[223,114],[196,72],[150,55]];
 const alphabetAdditions={
  E:[[[204,55],[89,55],[89,238],[209,238]],[[89,143],[186,143]]],
  F:[[[89,238],[89,55],[207,55]],[[89,144],[185,144]]],
  J:[[[92,55],[211,55]],smooth([[181,55],[181,187],[170,220],[145,237],[112,236],[89,216]])],
  O:[smooth(upperOval,true)],
  Q:[smooth(upperOval,true),[[167,186],[229,250]]],
  U:[smooth([[80,55],[80,174],[91,216],[117,236],[150,241],[183,236],[209,216],[220,174],[220,55]])],
  V:[[[75,55],[150,239],[225,55]]],
  X:[[[84,55],[216,239]],[[216,55],[84,239]]],
  Y:[[[78,55],[150,150],[222,55]],[[150,150],[150,239]]],
  e:[smooth([[96,174],[203,174],[197,143],[178,123],[148,117],[118,129],[100,153],[96,184],[111,212],[140,229],[172,229],[198,215]])],
  f:[smooth([[193,61],[171,50],[148,55],[132,77],[130,124],[130,230]]),[[100,124],[177,124]]],
  j:[smooth([[168,122],[168,226],[161,253],[147,270],[125,273],[109,264]]),[[168,76],[168,81]]],
  o:[smooth(lowerOval,true)],
  q:[smooth(lowerOval,true),[[205,122],[205,271]]],
  u:[smooth([[94,122],[94,181],[101,211],[123,228],[153,229],[181,216],[202,190]]),[[202,122],[202,230]]],
  v:[[[93,122],[150,230],[207,122]]],
  x:[[[99,122],[201,230]],[[201,122],[99,230]]],
  y:[[[92,122],[150,220]],[[207,122],[123,271]]]
 };
 for(const symbol of 'efjoquvxy')lessons.tracing.push({symbol,label:'huruf '+symbol,strokes:alphabetAdditions[symbol]});

 // Prioritize unseen and least recently used items, and vary ties across sessions.
 function plan(items,rows=[],prefix='',limit=3,rng=Math.random){
  const seen=new Map();
  for(const row of rows)for(const answer of row.answers||[]){
   if(!answer.questionId?.startsWith(prefix))continue;
   seen.set(answer.questionId,Math.max(seen.get(answer.questionId)||0,answer.at||row.startedAt||0));
  }
  return items.map(item=>({item,last:seen.get(prefix+(item.id||item.symbol))||0,order:rng()}))
   .sort((a,b)=>a.last-b.last||a.order-b.order).slice(0,limit).map(entry=>entry.item);
 }

 const api={Stroke,sample,smooth,distance,lessons,alphabetAdditions,plan};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WophTraceCore=api;
})(typeof window!=='undefined'?window:globalThis);
