import {stage} from './space/stage.js';
import {tableau} from './space/tableaux.js';
import {scenes} from './chronology.mjs';
const $=id=>document.getElementById(id);
const buttons=[...document.querySelectorAll('[data-film]')],texts=document.querySelectorAll('.brief');
let film,p=0,playing=false,alt=false;
const play=on=>{
 playing=on;$('run').textContent=on?'Ⅱ':'▶';$('run').setAttribute('aria-label',on?'暂停场景':'播放场景');view.run(on);
};
const progress=value=>{
 p=Math.min(1,Math.max(0,value));
 $('scrub').value=Math.round(p*1000);$('scrub').style.setProperty('--fraction',p*100+'%');
 $('phase').textContent=Math.round(p*100)+'%';
 if(p>=1)play(false);view.request();
};
const view=stage($('optic'),frame=>{
 if(playing&&!document.querySelector('dialog[open]'))progress(p+frame.dt/(film===1?22:14));
 tableau(scenes[film][0],p,frame,alt);
});
function angle(){
 const [,normal,other]=[
   ['','星系侧面','正面视角'],['','跟随水滴','舰队全景'],['','猎手视角','目标视角'],
   ['','转到侧面','正面视角'],['','平面俯视','侧面视角'],['','回望生态球','正面视角']
 ][film];
 const [a,b]=(alt?[[.8,.4],[.2,-.1],[1.3,.48],[1.1,.37],[.18,1.46],[1.2,.5]]:[[0,0],[.39,-.46],[0,0],[.38,.31],[.12,.46],[0,0]])[film];
 view.orient(a,b);$('angle').textContent=alt?other:normal;
}
function choose(n){
 film=n;alt=false;angle();
 const [id,,,,,...marks]=scenes[n];
 texts.forEach((el,i)=>el.hidden=n!==i);
 buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
 document.querySelector('.theater').style.setProperty('--nebula','url("'+buttons[n].dataset.art+'")');
 $('marks').replaceChildren(...marks.map((text,i)=>{
   const b=document.createElement('button');b.textContent=text;b.onclick=()=>{play(false);progress(i*.5)};return b;
 }));
 history.replaceState(null,'','?scene='+id);
 document.dispatchEvent(new CustomEvent('scene',{detail:[1,2,0,4,3,4][n]}));
 progress(matchMedia('(prefers-reduced-motion: reduce)').matches?.46:0);
 play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
$('angle').onclick=()=>{alt=!alt;angle()};
$('again').onclick=()=>{progress(0);play(true)};
$('scrub').oninput=()=>{play(false);progress(+$('scrub').value/1000)};
$('run').onclick=()=>{if(p>=1)progress(0);play(!playing)};
buttons.forEach((b,i)=>b.onclick=()=>choose(i));
choose(Math.max(0,scenes.findIndex(s=>s[0]===new URLSearchParams(location.search).get('scene'))));
