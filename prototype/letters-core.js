(function(root){
 function course(kind){const letters=kind==='lowercase'?['a','c','m','b','d','l']:['A','C','M','B','D','L'];return letters.map((target,i)=>{const choices=[target,letters[(i+2)%6],letters[(i+4)%6]];const shift=i%3;return {target,choices:choices.slice(shift).concat(choices.slice(0,shift))}})}
 class Lesson{constructor(kind){this.rounds=course(kind);this.index=0;this.solved=false}get current(){return this.rounds[this.index]}get complete(){return this.index===this.rounds.length}choose(letter){if(this.complete||this.solved||letter!==this.current.target)return false;this.solved=true;return true}next(){if(!this.solved)return false;this.index++;this.solved=false;return true}}
 const api={course,Lesson};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WophLettersCore=api;
})(typeof window!=='undefined'?window:globalThis);
