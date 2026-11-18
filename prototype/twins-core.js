/* WOPH grid paths: no network, timers, UI or account data. */
(function(root){
 const boards=[{"size": 5, "pairs": [{"id": "a", "letters": ["A", "a"], "ends": [2, 12]}, {"id": "c", "letters": ["C", "c"], "ends": [3, 9]}, {"id": "m", "letters": ["M", "m"], "ends": [14, 23]}, {"id": "l", "letters": ["L", "l"], "ends": [20, 22]}, {"id": "b", "letters": ["B", "b"], "ends": [6, 15]}], "example": [2, 7, 12], "solutions": [[2, 7, 12], [3, 4, 9], [14, 19, 24, 23], [20, 21, 22], [6, 5, 10, 15]]}, {"size": 5, "pairs": [{"id": "a", "letters": ["A", "a"], "ends": [1, 5]}, {"id": "c", "letters": ["C", "c"], "ends": [2, 12]}, {"id": "m", "letters": ["M", "m"], "ends": [8, 18]}, {"id": "l", "letters": ["L", "l"], "ends": [10, 21]}, {"id": "b", "letters": ["B", "b"], "ends": [19, 22]}], "example": [1, 0, 5], "solutions": [[1, 0, 5], [2, 7, 12], [8, 13, 18], [10, 15, 20, 21], [19, 24, 23, 22]]}, {"size": 5, "pairs": [{"id": "a", "letters": ["A", "a"], "ends": [1, 10]}, {"id": "c", "letters": ["C", "c"], "ends": [2, 12]}, {"id": "m", "letters": ["M", "m"], "ends": [15, 21]}, {"id": "l", "letters": ["L", "l"], "ends": [7, 18]}, {"id": "b", "letters": ["B", "b"], "ends": [4, 22]}], "example": [1, 0, 5, 10], "solutions": [[1, 0, 5, 10], [2, 3, 8, 13, 12], [15, 20, 21], [7, 6, 11, 16, 17, 18], [4, 9, 14, 19, 24, 23, 22]]}];
 // Mirrors reuse proven paths while yielding distinct layouts and stable IDs.
 boards.forEach((b,i)=>{b.id='board-'+(i+1)});
 for(const [i,b] of [...boards].entries()){const flip=cell=>Math.floor(cell/b.size)*b.size+(b.size-1-cell%b.size);boards.push({...b,id:'board-'+(i+4),pairs:b.pairs.map(p=>({...p,ends:p.ends.map(flip)})),solutions:b.solutions.map(path=>path.map(flip)),example:b.example.map(flip)})}
 for(const [i,b] of boards.slice(0,3).entries()){const rotate=cell=>(cell%b.size)*b.size+(b.size-1-Math.floor(cell/b.size));boards.push({...b,id:'board-'+(i+7),pairs:b.pairs.map(p=>({...p,ends:p.ends.map(rotate)})),solutions:b.solutions.map(path=>path.map(rotate)),example:b.example.map(rotate)})}
 for(const [i,b] of boards.slice(0,3).entries()){const flip=cell=>(b.size-1-Math.floor(cell/b.size))*b.size+(cell%b.size);boards.push({...b,id:'board-'+(i+10),pairs:b.pairs.map(p=>({...p,ends:p.ends.map(flip)})),solutions:b.solutions.map(path=>path.map(flip)),example:b.example.map(flip)})}
 // Later boards also introduce different uppercase/lowercase pairs.
 const letterGroups=[['H','S','D','T','P'],['K','P','R','H','S'],['D','L','T','K','R']];
 boards.slice(3).forEach((b,i)=>{const letters=letterGroups[Math.floor(i/3)];b.pairs=b.pairs.map((p,j)=>({...p,id:letters[j].toLowerCase(),letters:[letters[j],letters[j].toLowerCase()]}))});
 class Board {
  constructor(definition){this.size=definition.size;this.pairs=definition.pairs;this.routes={};this.active=null;this.endpoints=new Map();for(const pair of this.pairs)pair.ends.forEach((cell,i)=>this.endpoints.set(cell,{id:pair.id,label:pair.letters[i]}))}
  valid(cell){return Number.isInteger(cell)&&cell>=0&&cell<this.size*this.size}
  adjacent(a,b){return Math.abs(Math.floor(a/this.size)-Math.floor(b/this.size))+Math.abs(a%this.size-b%this.size)===1}
  owner(cell){for(const [id,path] of Object.entries(this.routes))if(path.includes(cell))return id;return null}
  connected(id){const path=this.routes[id]||[],pair=this.pairs.find(p=>p.id===id);return path.length>1&&pair.ends.includes(path[0])&&pair.ends.includes(path.at(-1))&&path[0]!==path.at(-1)}
  get complete(){return this.pairs.every(pair=>this.connected(pair.id))}
  begin(cell){const end=this.endpoints.get(cell),owner=this.owner(cell);if(end){this.active=end.id;this.routes[end.id]=[cell];return {ok:true,reason:'started'}}if(owner){this.active=owner;this.routes[owner]=this.routes[owner].slice(0,this.routes[owner].indexOf(cell)+1);return {ok:true,reason:'backtrack'}}return {ok:false,reason:'start'}}
  step(cell){
   if(!this.valid(cell)||!this.active)return {ok:false,reason:'start'};
   const id=this.active,path=this.routes[id],tail=path.at(-1);
   if(cell===tail)return {ok:true,reason:'same'};
   if(this.connected(id))return {ok:false,reason:'connected'};
   if(!this.adjacent(tail,cell))return {ok:false,reason:'adjacent'};
   const end=this.endpoints.get(cell),owner=this.owner(cell);
   if(end&&end.id!==id)return {ok:false,reason:'blocked'};let replaced=false;if(owner&&owner!==id){delete this.routes[owner];replaced=true;}
   const index=path.indexOf(cell);
   if(index>=0){this.routes[id]=path.slice(0,index+1);return {ok:true,reason:'backtrack'}}
   path.push(cell);return {ok:true,reason:this.connected(id)?'paired':replaced?'replaced':'extended'};
  }
  extend(cell){
   if(!this.valid(cell)||!this.active)return {ok:false,reason:'start'};
   const tail=this.routes[this.active].at(-1),row=Math.floor(tail/this.size),col=tail%this.size;
   if(row!==Math.floor(cell/this.size)&&col!==cell%this.size)return {ok:false,reason:'adjacent'};
   const stride=row===Math.floor(cell/this.size)?Math.sign(cell-tail):Math.sign(cell-tail)*this.size;
   if(!stride)return {ok:true,reason:'same'};
   let result={ok:true,reason:'same'};
   for(let at=tail+stride;stride>0?at<=cell:at>=cell;at+=stride){result=this.step(at);if(!result.ok)return result}
   return result;
  }
  tap(cell){if(!this.valid(cell))return {ok:false,reason:'start'};const end=this.endpoints.get(cell),owner=this.owner(cell);if(!end&&owner&&(owner!==this.active||this.connected(owner)))return this.begin(cell);if(end&&end.id!==this.active)return this.begin(cell);if(this.active&&this.connected(this.active)&&end)return this.begin(cell);if(end&&end.id===this.active)return this.extend(cell);return this.step(cell)}
 }
 // Small boards introduce the same rules before the established five-pair puzzles.
 const starterBoards=[
  {id:'starter-1',size:3,pairs:[{id:'a',letters:['A','a'],ends:[0,2]},{id:'c',letters:['C','c'],ends:[6,8]}],solutions:[[0,1,2],[6,7,8]]},
  {id:'starter-2',size:3,pairs:[{id:'m',letters:['M','m'],ends:[0,6]},{id:'l',letters:['L','l'],ends:[2,8]}],solutions:[[0,3,6],[2,5,8]]},
  {id:'starter-3',size:4,pairs:[{id:'b',letters:['B','b'],ends:[0,3]},{id:'s',letters:['S','s'],ends:[4,11]},{id:'t',letters:['T','t'],ends:[12,15]}],solutions:[[0,1,2,3],[4,5,6,7,11],[12,13,14,15]]}
 ];
 const api={Board,boards,starterBoards};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WophTwinsCore=api;
})(typeof window!=='undefined'?window:globalThis);
