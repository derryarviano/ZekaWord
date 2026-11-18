(function(root){
 // Carefully spaced boards, with different paths and starting positions.
 const rounds=[
 {numbers:[1,2,3],positions:[[22,78],[50,46],[78,20]],trace:'1'},
 {numbers:[3,1,4,2],positions:[[24,24],[73,80],[25,61],[73,42]],trace:'2'},
 {numbers:[2,5,1,4,3],positions:[[20,43],[50,22],[20,82],[80,39],[80,76]],trace:'3'},
 {numbers:[3,1,2],positions:[[23,22],[75,75],[24,75]],trace:'1'},
 {numbers:[4,2,1,3],positions:[[78,23],[27,42],[22,80],[72,64]],trace:'4'},
 {numbers:[5,3,1,4,2],positions:[[20,22],[50,49],[79,80],[79,22],[20,80]],trace:'5'},
 {numbers:[2,1,3],positions:[[50,25],[22,78],[78,78]],trace:'2'},
 {numbers:[3,4,1,2],positions:[[72,42],[25,20],[25,80],[72,80]],trace:'3'},
 {numbers:[4,1,5,2,3],positions:[[25,23],[20,80],[76,21],[50,66],[76,43]],trace:'4'},
 {numbers:[3,1,2],positions:[[76,28],[24,27],[50,77]],trace:'3'},
 {numbers:[2,4,3,1],positions:[[25,28],[78,78],[50,52],[76,23]],trace:'4'},
 {numbers:[1,4,2,5,3],positions:[[25,80],[75,40],[25,40],[75,80],[50,21]],trace:'5'}
 ];
 // Keep previous board IDs and add three denser layouts for confident learners.
 rounds.push(
  {numbers:[6,2,4,1,5,3],positions:[[20,20],[50,20],[80,20],[20,80],[50,80],[80,80]],trace:'6'},
  {numbers:[4,7,2,6,1,5,3],positions:[[20,20],[50,20],[80,20],[50,50],[20,80],[50,80],[80,80]],trace:'7'},
  {numbers:[6,3,8,1,5,7,2,4],positions:[[20,20],[50,20],[80,20],[20,50],[80,50],[20,80],[50,80],[80,80]],trace:'8'}
 );
 rounds.forEach((r,i)=>{r.id='board-'+(i+1)});
 class Round{constructor(def){this.definition=def;this.expected=1;this.visited=[]}get complete(){return this.visited.length===this.definition.numbers.length}choose(n){if(this.complete||n!==this.expected)return false;this.visited.push(n);this.expected++;return true}position(n){return this.definition.positions[this.definition.numbers.indexOf(n)]}}
 const api={rounds,Round};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WophCountCore=api;
})(typeof window!=='undefined'?window:globalThis);
