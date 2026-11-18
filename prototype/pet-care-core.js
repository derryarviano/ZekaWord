/* Deterministic care gestures on the shared 512 x 768 pet stage. */
(function(root){
 const HOUR=3600000,REQUIRED_PASSES=4;
 const spots=[{id:'cheek',x:157,y:275,rx:38,ry:25,angle:-18},{id:'paw',x:190,y:424,rx:34,ry:23,angle:18},{id:'ear',x:130,y:75,rx:23,ry:29,angle:-28}];
 function dirtLevel(lastBrushedAt,now){return Math.max(0,Math.min(3,Math.floor(Math.max(0,now-lastBrushedAt)/(6*HOUR))))}
 function point(rect,x,y){return {x:(x-rect.left)/rect.width*512,y:(y-rect.top)/rect.height*768}}
 function mouthHit(rect,x,y){if(!rect||rect.width<=0||rect.height<=0)return false;const p=point(rect,x,y);return Math.pow((p.x-312)/96,2)+Math.pow((p.y-256)/88,2)<=1}
 class BrushSession{
  constructor(level=0,{coveredEar=false}={}){this.coveredEar=coveredEar;this.spots=spots.slice(0,Math.max(0,Math.min(3,level))).map(s=>({...s,...(s.id==='ear'&&coveredEar?{x:420,y:270,rx:31,ry:23,angle:22}:{}),passes:0,distance:0,direction:null,locked:false,last:null}))}
  lift(){for(const s of this.spots){s.last=null;s.direction=null;s.locked=false;s.distance=0}}
  move(p){let changed=false;for(const s of this.spots){if(s.passes>=REQUIRED_PASSES)continue;const inside=Math.pow((p.x-s.x)/(s.rx+34),2)+Math.pow((p.y-s.y)/(s.ry+34),2)<=1;
   if(!inside){s.last=null;s.direction=null;s.distance=0;s.locked=false;continue}if(!s.last){s.last=p;continue}
   const dx=p.x-s.last.x,dy=p.y-s.last.y,length=Math.hypot(dx,dy);if(length<5)continue;
   // A pointer jump cannot count as a brush stroke.
   if(length>160){s.last=p;s.distance=0;continue}
   const direction={x:dx/length,y:dy/length};if(s.direction&&direction.x*s.direction.x+direction.y*s.direction.y<-.35){s.locked=false;s.distance=0}
   if(!s.locked){s.distance+=length;if(s.distance>=28){s.passes++;s.locked=true;s.distance=0;changed=true}}
   s.direction=direction;s.last=p;
  }return changed}
  get complete(){return this.spots.length>0&&this.spots.every(s=>s.passes>=REQUIRED_PASSES)}
 }
 const api={spots,dirtLevel,point,mouthHit,BrushSession,REQUIRED_PASSES};root.WophPetCareCore=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
