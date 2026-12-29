import {replaceAddress} from './address.js';
import {cues,labels,filmLocation,segmentAt} from './cues.mjs';
import {remember} from './journal.js';
import {stage} from './space/stage.js';
import {stillDiagram} from './space/diagrams.js';
import {scenes} from './chronology.mjs';

const $=id=>document.getElementById(id);
const buttons=Array.from(document.querySelectorAll('[data-film]'));
const articles=document.querySelectorAll('.brief');
const notes=document.querySelectorAll('.film-notes article');
const theater=$('theater'),screen=$('film-surface'),menu=$('reel-menu');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
const keyframe=$('keyframe');
let poster=params.get('poster')==='1'||(!params.has('scene')&&!params.has('t'));
let ultra=false;
const timings={
 echo:[16,.50,.99,1],suns:[15,.52,.98,2],cycles:[18,.49,.99,4],computer:[23,.32,.831,1],rend:[26,.617,.954,2],
 departure:[18,.54,.97,2],sophon:[26,.641,.962,3],canal:[18,.48,.95,2],stair:[17,.48,.97,1],
 forest:[18,.39,.78,0],city:[16,.5,.97,3],fleet:[36,.235,.954,2],battle:[18,.47,.97,2],
 grave:[17,.56,.97,0],handover:[19,.56,1,1],four:[25,.59,.965,4],strike:[17,.42,.86,2],
 fable:[17,.44,.97,4],shelter:[19,.64,.97,3],cleaner:[16,.57,.96,1],foil:[30,.421,.989,3],
 wake:[18,.42,.95,3],layers:[16,.54,.98,4],miss:[25,.436,.998,0],end:[31,.544,.981,4]
};
let silent=false,lastCue=-1;
const frames=[...document.querySelectorAll('[data-frames]')];
const currentCaption=()=>articles[film].querySelector('p');
const segments=[...notes].map(n=>[...n.querySelectorAll('[data-clip]')].map(a=>({a,id:a.dataset.clip,start:Number(a.dataset.from)})));
let previousSegment;
function syncEpisode(time){
 const target=segmentAt(segments[film],silent?0:time);
 if(previousSegment===target)return;
 previousSegment?.a.removeAttribute('aria-current');
 previousSegment=target;
 target.a.setAttribute('aria-current','step');
 const data=target.a.dataset,brief=articles[film],note=notes[film];
 const article=brief.querySelector('[data-episode]'),sky=brief.querySelector('[data-location]');
 article.hash=target.id;sky.search='?event='+target.id;
 article.title='阅读事件 · '+data.title;sky.title='星图定位 · '+data.title;
 note.querySelector('.eye-name').textContent='第 '+String(film+1).padStart(2,'0')+' 幕 · '+data.book;
 note.querySelector('h2').textContent=data.title;
 const thread=note.querySelector('[data-scene-story]');
 thread.href=data.story;thread.querySelector('span').textContent='故事主线 · '+data.topic;
 note.querySelector('.eye-name').textContent+=' · '+data.where;
 note.querySelector('[data-synopsis]').textContent=data.summary;
 note.querySelector('[data-turning]').textContent=data.turn;
 const book=note.querySelector('[data-book-link]');
 book.search='?part='+data.chapter;book.querySelector('span').textContent='回到原著顺序 · '+data.section;
}
function cueAt(time){
 syncEpisode(time);
 const id=index(),cuts=cues[id];
 if(!cuts)return;
 const n=cuts.findLastIndex(([at])=>time>=at);
 if(n===lastCue)return;
 lastCue=n;
 currentCaption().textContent=silent&&id==='forest'?
   (time<650?'假设你收起了天线。恒星仍在，谁也没有看见另一端的选择。':'这里没有因你而传出的坐标。沉默能让等待延续，无法保证永久安全。'):
   cuts[n][2];
 const banner=articles[film].querySelector('.film-date');
 if(labels[id])banner.textContent=silent&&id==='forest'?'思想实验 · 静默':labels[id].findLast(([t])=>time>=t)[1];
 const buttons=frames.find(group=>group.dataset.frames===id)?.children;
 if(buttons)for(const [i,node] of [...buttons].entries())node.setAttribute('aria-current',String(i===n));
}
let film=0,p=0,playing=false,alt=false,studio,ready=false,chain=false,seen=true,rendered='',lastCut=-1;
const index=()=>scenes[film][0];
function displayMode(still){
  theater.classList.toggle('priming',poster&&!still&&keyframe.complete&&!!keyframe.naturalWidth);
  theater.classList.remove('reveal');
  poster=still;
  theater.classList.toggle('still',still);
  const control=$('poster');
  control.setAttribute('aria-pressed',String(still));
  control.title=still?'返回场景':'查看剧照';
  control.setAttribute('aria-label',control.title);
  control.querySelector('span').textContent=still?'返回场景':'剧照';
  keyframe.hidden=!still;
  if(still){
    const button=buttons[film];
    keyframe.alt=button.dataset.alt;
    if(keyframe.getAttribute('src')!==button.dataset.art){
      keyframe.src=button.dataset.art;
      keyframe.classList.toggle('loading',!keyframe.complete);
    }
    currentCaption().textContent=button.dataset.caption||scenes[film][4];
    articles[film].querySelector('.film-date').textContent='第 '+String(film+1).padStart(2,'0')+' 幕 · 剧照';
    if(theater.dataset.film!==index())remember('scene:'+index());
    theater.dataset.film=index();
  }else{
    lightUp();
    lastCue=-1;
    const date=articles[film].querySelector('.film-date');
    date.textContent=date.dataset.date;
    cueAt(Math.round(p*1000));
    view.request();
  }
}
for(const brief of articles){
  const date=brief.querySelector('.film-date');
  date.dataset.date=date.textContent;
}
const locationForFrame=()=>filmLocation(index(),Math.round(p*1000),alt,silent)+(poster?'&poster=1':'');
function play(on){
  if(on&&poster)displayMode(false);
  playing=on;$('run').setAttribute('aria-label',on?'暂停场景':'播放场景');$('run').setAttribute('aria-pressed',String(on));
  view.run(on&&seen&&ready&&!document.querySelector('dialog[open]'));
}
function url(){
 const target=locationForFrame();
 replaceAddress(target);
 try {localStorage.setItem('threebody:reel',target)}catch{}
}
function progress(value){
 p=Math.min(1,Math.max(0,value));
 const time=Math.round(p*1000);
 cueAt(time);
 $('scrub').value=time;$('scrub').style.setProperty('--fraction',p*100+'%');
 const percentage=Math.round(p*100)+'%';
 $('phase').textContent=percentage;
 $('scrub').setAttribute('aria-valuetext',percentage);
 const [duration,a,b,channel]=timings[index()];
 const active=p<a*.65?0:p<a+(b-a)*.58?1:2;
 if(active!==lastCut){
   lastCut=active;
   [...$('marks').children].forEach((el,i)=>el.setAttribute('aria-current',String(i===active)));
   if(playing&&ready&&!(silent&&index()==='forest'))document.dispatchEvent(new CustomEvent('passage',{detail:{channel,step:active}}));
 }
 if(p>=1){
   if(chain&&playing&&film+1<scenes.length){choose(film+1,0,true);return}
   play(false);url();
 }
}
function seek(value){if(poster)displayMode(false);play(false);progress(value);url();view.request()}
// A broken set must not turn the rest of a continuous screening into diagrams.
// A lost or unavailable GL context, on the other hand, affects the whole session.
let unavailableShot='';
function offline(isolated=false){
 if(isolated)unavailableShot=index();
 else{studio?.release();studio=null;unavailableShot=''}
 rendered='';screen.hidden=true;
 $('ultra').hidden=true;
 theater.dataset.projection='diagram';$('shot-mode').textContent='轻量星图 · 空间示意';
}
const view=stage($('optic'),frame=>{
 if(!ready||poster)return;
 if(playing&&seen&&!document.querySelector('dialog[open]'))progress(p+frame.dt/timings[index()][0]);
 if(studio&&unavailableShot!==index()){
   try {
     studio.render(index(),p,alt,{...frame,ultra,clean:theater.classList.contains('bare'),silent:silent&&index()==='forest'});
     if(rendered!==index()){
       unavailableShot='';rendered=index();screen.hidden=false;$('ultra').hidden=false;
       theater.dataset.projection='3D';
       $('shot-mode').textContent='实时三维 · 双机位';
     }
   } catch(e) {console.warn('切换至轻量星图',e);offline(true)}
 }
 if(!studio||unavailableShot===index())stillDiagram(index(),silent&&index()==='forest'?0:p,frame,alt);
 $('projecting').hidden=true;
 if(theater.classList.contains('priming')){
   theater.classList.remove('priming');
   if(studio&&!unavailableShot&&!reduced.matches)theater.classList.add('reveal');
 }
 if(theater.dataset.film!==index())remember('scene:'+index());
 theater.dataset.film=index();
},undefined,true);
function angle(other){
 alt=other;view.orient(0,0);
 $('angle').setAttribute('aria-pressed',String(alt));
 const label=alt?'主机位':'切换机位';
 $('angle').title=label;$('angle').setAttribute('aria-label',label);$('angle').querySelector('span').textContent=label;
}
function choose(n,start,auto,other=false,quiet=false){
 film=(n+scenes.length)%scenes.length;
 const [id,title,,,,...marks]=scenes[film],timing=timings[id];
 lastCut=lastCue=-1;
 silent=false;
 frames.forEach(group=>group.hidden=group.dataset.frames!==id);
 angle(other);
 $('index-label').textContent=String(film+1).padStart(2,'0')+' / '+scenes.length;
 document.title=title+' · 史诗场景 · 三体宇宙';
 articles.forEach((el,i)=>{el.hidden=notes[i].hidden=film!==i});
 buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(film===i)));
 theater.style.setProperty('--still','url("'+buttons[film].dataset.art+'")');
 theater.style.setProperty('--thumb','url("'+buttons[film].querySelector('img').src+'")');
 theater.style.setProperty('--focus',buttons[film].dataset.focus);
 $('marks').replaceChildren(...marks.map((text,i)=>{
   const b=document.createElement('button');b.textContent=text;b.onclick=()=>seek(i?timing[i]:0);return b;
 }));
 silent=id==='forest'&&quiet;setBranch();
 document.dispatchEvent(new CustomEvent('scene',{detail:timing[3]}));
 play(false);progress(start??(reduced.matches&&!poster?timing[1]:0));
 if(poster)displayMode(true);
 else play(auto??!reduced.matches);
 url();
}
function setBranch(){
 $('cue-sheet').hidden=silent||!cues[index()];
 [...$('marks').children].forEach((el,i)=>el.textContent=silent?['静默','没有广播','仍在等待'][i]:scenes[film][5+i]);
 $('silent-film').setAttribute('aria-pressed',String(silent));
 $('call-film').setAttribute('aria-pressed',String(!silent));
}
function branch(value){
 silent=value;setBranch();lastCue=-1;
 progress(0);play(true);url();
}
$('silent-film').onclick=()=>branch(true);
$('call-film').onclick=()=>branch(false);
document.querySelectorAll('[data-cut]').forEach(btn=>btn.onclick=()=>{
 if(silent)branch(false);
 seek(Math.min(1,(+btn.dataset.cut+16)/1000));
 theater.scrollIntoView({block:'start'});$('optic').focus({preventScroll:true});
});
function toggle(){if(p>=1)progress(0);play(!playing);url()}
theater.addEventListener('animationend',e=>{
 if(e.animationName==='project-film')theater.classList.remove('reveal');
});
$('poster').onclick=()=>{play(false);displayMode(!poster);url()};
keyframe.onload=()=>keyframe.classList.remove('loading');
keyframe.onerror=()=>{if(poster){displayMode(false);url()}};
$('ultra').onclick=()=>{
 ultra=!ultra;
 $('ultra').setAttribute('aria-pressed',String(ultra));
 $('ultra').title=ultra?'切换到自动画质':'超清渲染，可能降低帧率';
 view.request();
};
$('angle').onclick=()=>{angle(!alt);url()};
$('again').onclick=()=>{progress(0);play(true);url()};
$('scrub').oninput=()=>seek(+$('scrub').value/1000);
$('run').onclick=toggle;
$('sequence').onclick=()=>{chain=!chain;$('sequence').setAttribute('aria-pressed',String(chain))};
$('prev-film').onclick=()=>choose(film-1);
$('next-film').onclick=()=>choose(film+1);
$('optic').ondblclick=()=>view.orient();
$('open-reel').onclick=()=>{
 menu.showModal();buttons[film].focus({preventScroll:true});buttons[film].scrollIntoView({block:'nearest'});
};
$('close-reel').onclick=()=>menu.close();
menu.addEventListener('click',e=>{if(e.target===menu)menu.close()});
buttons.forEach((b,i)=>b.onclick=()=>{menu.close();choose(i)});
const bare=on=>{
 theater.classList.toggle('bare',on);
 view.request();
 $('restore').hidden=!on;$(on?(poster?'theater':'optic'):'clean').focus({preventScroll:true});
};
$('clean').onclick=()=>bare(true);
$('restore').onclick=()=>bare(false);
const fullscreen=()=>{
 const active=document.fullscreenElement===theater||theater.classList.contains('maxed');
 $('full').setAttribute('aria-pressed',String(active));
 $('full').setAttribute('aria-label',$('full').title=active?'退出全屏':'进入全屏');
};
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(theater.requestFullscreen&&!theater.classList.contains('maxed')){
   try{await theater.requestFullscreen();return}catch{}
 }
 theater.classList.toggle('maxed');fullscreen();
};
document.addEventListener('fullscreenchange',fullscreen);
document.addEventListener('keydown',e=>{
 if(e.isComposing||document.querySelector('dialog[open]')||!seen||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'){
   if(theater.classList.contains('bare'))bare(false);
   else if(theater.classList.contains('maxed')){theater.classList.remove('maxed');fullscreen()}
 }
 if(e.target.closest('input,textarea,select,button,a,[contenteditable]'))return;
 if(e.code==='Space'){e.preventDefault();toggle()}
});
reduced.addEventListener('change',e=>{if(e.matches)play(false)});
new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;play(playing)}).observe(theater);
const dialogs=new MutationObserver(()=>play(playing));
document.querySelectorAll('dialog').forEach(el=>dialogs.observe(el,{attributes:true,attributeFilter:['open']}));
screen.addEventListener('webglcontextlost',event=>{event.preventDefault();offline();view.request()});
window.addEventListener('pagehide',()=>{try{localStorage.setItem('threebody:reel',locationForFrame())}catch{}});
const queryTime=params.get('t');
const timestamp=queryTime&&/^\d{1,4}$/.test(queryTime)?Math.min(+queryTime,1000)/1000:undefined;
choose(Math.max(0,scenes.findIndex(s=>s[0]===params.get('scene'))),timestamp,timestamp===undefined?!reduced.matches:false,params.get('angle')==='2',params.get('quiet')==='1');
let lighting=false;
async function lightUp(){
 if(lighting||ready)return;
 lighting=true;
 try{
   if(!window.WebGL2RenderingContext||!screen.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})){offline();return}
   studio=(await import('./cinema/studio.js')).director(screen);
   $('ultra').hidden=false;
 }catch(e){console.warn('三维渲染暂不可用',e);offline()}
 finally{ready=true;play(playing);view.request()}
}
if(!poster)lightUp();

let hideTimer;
function wakeControls(){
 if(!theater.classList.contains('bare'))return;
 theater.classList.add('awake');
 clearTimeout(hideTimer);
 hideTimer=setTimeout(()=>theater.classList.remove('awake'),1650);
}
theater.addEventListener('pointermove',wakeControls,{passive:true});
theater.addEventListener('pointerdown',wakeControls,{passive:true});
$('clean').addEventListener('click',wakeControls);
