(()=>{
'use strict';
const $=id=>document.getElementById(id), ja=navigator.language.startsWith('ja'), t=(a,b)=>ja?a:b;
const frame=$('game'), promo=$('promo'), queue=[];
let unity,active=false,paidStarted=false,adTimer;
const send=(key,v='')=>unity?unity.SendMessage('MasaWeb',key,v):queue.push([key,v]);
if(!ja){
 document.documentElement.lang='en';document.title='Hitting Genius 3D | MasaMisaGames';
 document.querySelector('h1').textContent='Hitting Genius 3D';
 $('title').textContent='Hitting Genius 3D';$('hit').textContent='Hit';$('next').textContent='Next';
 $('copy').innerHTML='Hit the blocks. Just the doll? Tap Next.<br>How fast can you clear all ten?';
 $('pitch').textContent='Try the mobile game';$('detail').textContent='View app ↗';
 $('resume').textContent='Back to game';$('app').textContent='Hitting Genius 3D · App';
 $('privacy').textContent='Privacy';$('privacy').href='./privacyEn.html';document.querySelector('.foot a:last-child').textContent='Website';$('again').textContent='Reload';
}
for(const a of document.querySelectorAll('a.link'))a.href=/Android/i.test(navigator.userAgent)?'https://play.google.com/store/apps/details?id=com.MasaMisaTV.DarumaOtoshi':'https://apps.apple.com/app/id6444901473';
function error(){ $('percent').textContent=t('読み込みに失敗しました','Could not load the game');$('again').hidden=false; }
function closeAd(){
 if(!active)return; active=false;clearTimeout(adTimer);
 frame.inert=false;frame.focus();send('WebClosed');
}
promo.onclose=closeAd;
$('resume').onclick=()=>promo.close();
function ad(age){
 if(active||document.hidden||!unity)return false;
 active=true;frame.inert=true;paidStarted=false;
 // No ad-network calls without the verified adult web provider and current regional consent.
 if(age===18 && window.masaH5?.permitted?.()===true){
   try {
     adTimer=setTimeout(()=>{if(!paidStarted)closeAd()},8000);
     window.masaH5.adBreak({type:'next',name:'daruma-round',beforeAd(){if(!active)return;paidStarted=true;clearTimeout(adTimer);send('WebShown')},afterAd:closeAd,adBreakDone:closeAd});
     return true;
   }catch{closeAd();return true}
 }
 try{promo.showModal();$('resume').focus();queueMicrotask(()=>{if(active)send('WebShown')});return true}
 catch{active=false;frame.inert=false;return false}
}
function share(data,title){
 const file=new File([data],'renda.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]}) && navigator.userActivation?.isActive){
   navigator.share({title,text:title,files:[file]}).catch(e=>{if(e.name!=='AbortError')download()});return;
 }
 function download(){let a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
 download();
}
function store(){queueMicrotask(()=>send('WebOwnership','off'))}
const chunksByType={"data": ["data0-d8d25a65cd.bin", "data1-7569938dfe.bin", "data2-9015a6271c.bin", "data3-2c78e2c395.bin"], "wasm": ["wasm0-76e51c0d26.bin", "wasm1-425fdaad18.bin", "wasm2-60dcbb1f98.bin", "wasm3-b43ea84cbc.bin", "wasm4-8d35fcc0a6.bin"]};let loaded=0;
function progress(n){document.querySelector('progress').value=n;$('percent').textContent=Math.floor(n)+'%'}
async function unpack(name,type){
 const chunks=[];
 for(let i=0;i<chunksByType[name].length;i++){
  const res=await fetch('./'+chunksByType[name][i]);
  if(!res.ok)throw Error('asset '+name+i);
  const blob=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).blob();
  chunks.push(blob);progress(++loaded*72/9);
 }
 const file=new Blob(chunks,{type});
 if(file.size!==(name==='data'?68746945:80081165))throw Error('size mismatch');
 return URL.createObjectURL(file)
}
async function boot(){
 if(!window.createUnityInstance)return error();
 const cfg={frameworkUrl:'Web.framework-b78644e818.js',companyName:'MasaMisaGames',productName:'Hitting Genius 3D',productVersion:'6.3',devicePixelRatio:Math.min(devicePixelRatio,2),streamingAssetsUrl:'.'};
 try{
  if(!window.DecompressionStream){$('percent').textContent=t('新しいブラウザで開いてください','Please update your browser');return}
  [cfg.dataUrl,cfg.codeUrl]=await Promise.all([unpack('data','application/octet-stream'),unpack('wasm','application/wasm')]);
  unity=await createUnityInstance(frame,cfg,n=>{progress(72+n*28)});
  URL.revokeObjectURL(cfg.dataUrl);URL.revokeObjectURL(cfg.codeUrl);$('load').hidden=true;frame.focus();for(const msg of queue)send(...msg);queue.length=0;
 }catch(e){console.error(e);error()}
}
window.masaGame={ad,banner:on=>{$('banner').hidden=!on},share,store,boot,error};
})();
window.masaGame.notify=function(op){
 const key='mmg-notify', ja=navigator.language.startsWith('ja');
 try{
  if(op===1){
   if(localStorage.getItem(key)==='1')localStorage.removeItem(key);
   else {
    localStorage.setItem(key,'1');
    if('Notification' in window && Notification.permission==='default')Notification.requestPermission().catch(()=>{});
   }
  }
  const on=localStorage.getItem(key)==='1';
  if(on && op>1){
   const id='reward-'+op+'-'+new Date().toISOString().slice(0,10);
   if(!localStorage.getItem(id)){
    const text=op===3?(ja?'ランキング特典　広告なし＋金のだるま':'Ranking reward · Ad-free + Gold Daruma'):(ja?'ランキング特典　広告なし':'Ranking reward · Ad-free');
    const note=document.createElement('div');note.setAttribute('role','status');note.textContent=text;
    note.style.cssText='position:fixed;top:12%;left:50%;transform:translateX(-50%);background:#142433;color:#ffe4a7;padding:12px;border-radius:15px;pointer-events:none;text-align:center;width:min(360px,90%)';
    document.body.append(note);setTimeout(()=>note.remove(),4000);
    localStorage.setItem(id,'1');
    if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification(text,{tag:'renda',icon:'./fukudaruma-817332ee.png'});
   }
  }
  return on?1:0;
 }catch{return 0}
};
