// Match Unity's single-touch input across the browser's distinct input sources.
// Ignore overlapping presses until released. Do not debounce separate taps.
(()=>{
'use strict';
const canvas=document.getElementById('game');
const held=new Set();
let owner=null;
const listen=(name,handler)=>window.addEventListener(name,handler,{capture:true,passive:false});
function reject(e){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
function begin(id){
 if(held.has(id))return false;
 held.add(id);
 if(owner!==null)return false;
 owner=id;return true
}
function end(id){
 held.delete(id);
 if(owner!==id)return false;
 owner=null;return true
}
const key=e=>['Space','Enter','NumpadEnter'].includes(e.code)?e.code:null;
listen('keydown',e=>{
 const id=key(e);if(!id||e.target!==canvas||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.repeat||!begin(id))reject(e);
});
listen('keyup',e=>{
 const id=key(e);if(id&&held.has(id)&&!end(id))reject(e);
});
listen('mousedown',e=>{
 if(e.target!==canvas||e.button!==0)return;
 if(e.sourceCapabilities?.firesTouchEvents||!begin('mouse'))reject(e)
});
listen('mouseup',e=>{if(e.button===0&&held.has('mouse')&&!end('mouse'))reject(e)});
function touch(e){
 if(e.target!==canvas)return;
 const changed=Array.from(e.changedTouches);
 let accepted=owner;
 if(e.type==='touchstart'){
  if(e.cancelable)e.preventDefault();
  canvas.focus({preventScroll:true});
  for(const t of changed)if(begin('t'+t.identifier))accepted=owner;
 }else if(e.type!=='touchmove'){
  for(const t of changed)end('t'+t.identifier)
 }
 const mine=t=>'t'+t.identifier===accepted;
 if(!changed.some(mine)){reject(e);return}
 // Emscripten reads both active and changed touches, including ignored fingers.
 for(const k of ['touches','targetTouches','changedTouches']){
  const list=Array.from(e[k]).filter(mine);
  if(list.length!==e[k].length){
   list.item=i=>list[i]??null;
   try{Object.defineProperty(e,k,{value:list,configurable:true})}catch{ /* Unity also disables multi-touch. */ }
  }
 }
}
for(const event of ['touchstart','touchmove','touchend','touchcancel'])listen(event,touch);
function reset(){held.clear();owner=null}
listen('blur',e=>{if(e.target===window)reset()});
listen('pagehide',reset);
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
})();
