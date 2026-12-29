import {replaceAddress} from './address.js';
import {stage} from './space/stage.js';
import {stillDiagram} from './space/diagrams.js';
import {remember} from './journal.js';

const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const host=document.querySelector('[data-almanac]'),rows=all('[data-day]'),stations=all('[data-jump]');
const view=$('turn-view'),film=$('calendar-film'),seek=$('turn-seek'),play=$('days-play');
const tabs=all('[data-voice]'),phases=all('[data-age]');
const params=new URLSearchParams(location.search);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const grouped=pos=>Number(rows[pos].dataset.ageLabel);
let scene,art,idx=0,time=.54,alt=params.get('angle')==='2',documented=params.get('read')==='source';
let studio,loaded=false,ready=true,autoplay=false;
const frameTime=()=>+art.start+(+art.end-art.start)*time;
const runnable=()=>ready&&loaded&&!document.querySelector('dialog[open],.mast.open');
function save(){
 const query=new URLSearchParams({turn:art.day});
 if(documented)query.set('read','source');
 if(alt)query.set('angle',2);
 query.set('t',seek.value);
 replaceAddress('?'+query);
}
function update(t){
 time=Math.max(0,Math.min(1,t));seek.value=Math.round(time*1000);
 seek.style.setProperty('--turn',time*100+'%');
 seek.setAttribute('aria-valuetext',Math.round(time*100)+'%');
 syncLink();
}
function syncLink(){
 const link=rows[idx].querySelectorAll('.day-links a')[1];
 if(autoplay&&!link.matches(':hover,:focus'))return;
 link.search='?scene='+scene+'&t='+Math.round(frameTime()*1000)+(alt?'&angle=2':'');
}
function spin(on){
 autoplay=on;
 if(!on&&art)syncLink();
 play.setAttribute('aria-pressed',String(on));
 play.setAttribute('aria-label',on?'暂停':'连续播放');
 sky.run(on&&runnable());
}
function off(){
 try{studio?.release()}catch{}
 studio=null;film.hidden=true;host.dataset.projection='diagram';
}
const sky=stage(view,f=>{
 if(!loaded||!ready||!f.width||!f.height)return;
 if(autoplay&&runnable()){
   update(time+f.dt/15);
   if(time>=1){
     if(idx===rows.length-1){spin(false);save()}
     else pick(idx+1,0);
   }
 }
 if(studio)try{
   studio.render(scene,frameTime(),alt,f);
   film.hidden=false;host.dataset.projection='3D';return;
 }catch{off()}
 stillDiagram(scene,frameTime(),f,alt);
},null,true);
function pick(n,start=.54){
 idx=Math.min(rows.length-1,Math.max(0,n));art=rows[idx].dataset;
 scene=art.sceneId;
 rows.forEach((r,i)=>r.hidden=i!==idx);
 stations.forEach((b,i)=>{
   if(idx===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 });
 phases.forEach((b,i)=>b.setAttribute('aria-pressed',String(grouped(idx)===i)));
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===documented)));
 host.classList.toggle('with-record',documented);
 $('turn-angle').setAttribute('aria-pressed',String(alt));
 $('calendar-art').src=art.still;
 $('turn-count').textContent=String(idx+1).padStart(2,'0')+' / '+rows.length;
 $('turn-back').disabled=idx===0;
 $('turn-ahead').setAttribute('aria-label',idx===rows.length-1?'回到开仓':'下一个时刻');
 $('turn-ahead').title=$('turn-ahead').getAttribute('aria-label');
 update(start);
 document.dispatchEvent(new CustomEvent('observer',{detail:idx<13?2:idx===13?3:5}));
 remember('day:'+art.day);
 if(idx>=7&&idx<=12)remember('civilization:trisolaris');
 save();sky.orient();
}
function select(i){spin(false);pick(i)}
$('turn-back').onclick=()=>select(idx-1);
$('turn-ahead').onclick=()=>select((idx+1)%rows.length);
phases.forEach((b,i)=>b.onclick=()=>select(rows.findIndex((_,n)=>grouped(n)===i)));
stations.forEach((b,i)=>b.onclick=()=>select(i));
tabs.forEach((b,i)=>b.onclick=()=>{documented=!!i;spin(false);pick(idx,time)});
$('turn-angle').onclick=()=>{alt=!alt;$('turn-angle').setAttribute('aria-pressed',String(alt));update(time);sky.orient();save()};
play.onclick=()=>{
 if(autoplay){spin(false);save();return}
 if(time>=.999)pick((idx+1)%rows.length,0);
 spin(true);
};
seek.oninput=()=>{spin(false);update(+seek.value/1000);sky.request()};
seek.onchange=save;
view.ondblclick=()=>sky.orient();
view.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();play.click()}});
film.addEventListener('webglcontextlost',e=>{e.preventDefault();off();sky.request()});
reduced.addEventListener('change',e=>{if(e.matches)spin(false)});
new IntersectionObserver(([e])=>{
 ready=e.isIntersecting;
 spin(autoplay);
 if(ready)sky.request();
}).observe(host);
const pause=new MutationObserver(()=>spin(autoplay));
for(const node of all('dialog,.mast'))pause.observe(node,{attributes:true,attributeFilter:['open','class']});
const init=rows.findIndex(el=>el.dataset.day===params.get('turn'));
pick(init,/^\d{1,4}$/.test(params.get('t'))?Number(params.get('t'))/1000:.54);
async function project(){
 try{
   if(!film.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'})){off();return}
   studio=(await import('./cinema/studio.js')).director(film);
 }catch{off()}
 finally{loaded=true;spin(autoplay);sky.request()}
}
project();
