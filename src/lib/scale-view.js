import {replaceAddress} from './address.js';
import { atOneCentimeter, formatLength, scales, logAt, logPercent, nearestIndex } from './scale.mjs';
import {remember} from './journal.js';
import { cloudRenderer } from './space/cloud.js';

const $ = selector => document.querySelector(selector);
const section = $('.zoom-atlas');
const canvas = $('#point-model');
const articles = [...section.querySelectorAll('[data-world]')];
const rows = [...document.querySelectorAll('[data-row]')];
const slider = $('.log-scale input');
const play = $('#start-tour');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const defaultStop = Number(section.dataset.start);
const readStop = () => scales.findIndex(s => s.id === location.hash.slice(1));
let current=defaultStop, level=logAt(current), animation=null;
let renderer, dpr=1, yaw=0, pitch=0, drag;
let handle=0, last=0, time=0, visible=false;
let touring=false, elapsed=0;

function initialize() {
  try { renderer=cloudRenderer(canvas); }
  catch (err) { console.warn('图形上下文不可用',err); }
  $('.zoom-model').hidden=!renderer;
}
function mark(log) {
  level=log;
  $('.log-scale').style.setProperty('--index',logPercent(log)+'%');
}
const fit = {paper:.78, fibre:.84, au:.705, galaxy:.97, andromeda:.93};
function paint(scale=1,opacity=1,id=scales[current].id) {
  const angle=yaw+(motion.matches||drag?0:.095*Math.sin(time*.23));
  renderer?.paint({id,yaw:angle,pitch,scale:scale*(fit[id]||1),opacity,time,dpr});
}
function resize() {
  const {width,height}=canvas.getBoundingClientRect();
  if (!width||!height) return;
  dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2600000/(width*height)));
  canvas.width=Math.round(width*dpr);
  canvas.height=Math.round(height*dpr);
  paint();
}
function tour(on) {
  touring=on;
  elapsed=0;
  play.setAttribute('aria-pressed',String(on));
  play.querySelector('span').textContent=on?'暂停漫游':'自动漫游';
  request();
}
function present(index) {
  const s=scales[index];remember('scale:'+s.id);
  articles.forEach((article,i)=>article.hidden=i!==index);
  rows.forEach((row,i)=>row.classList.toggle('here',i===index));
  $('#smaller').disabled=!index;
  $('#larger').disabled=index===scales.length-1;
  canvas.setAttribute('aria-label',s.name+'的三维示意，可拖动旋转');
  slider.setAttribute('aria-valuetext',s.name+'，'+s.measure+s.label);
}
function writeScaleHash() {
  const key='#'+scales[current].id;
  if(location.hash!==key) replaceAddress(key);
}
function select(index,{animate=true,save=true,auto=false}={}) {
  if(!auto) tour(false);
  const previous=current;
  current=Math.max(0,Math.min(scales.length-1,index));
  const next=logAt(current);
  elapsed=0;
  present(current);
  slider.value=String(next);
  if(save) writeScaleHash();
  yaw=pitch=0;
  if(animate&&!motion.matches&&visible&&previous!==current&&renderer) {
    animation={previous,from:level,to:next,age:0,duration:Math.min(.94,.36+Math.abs(next-level)*.073)};
  } else {
    animation=null;
    mark(next);
    paint();
  }
  request();
}
function request() {
  if(!handle && visible && !document.hidden && (animation||touring||(renderer?.accelerated&&!motion.matches))) {
    handle=requestAnimationFrame(tick);
  }
}
function tick(stamp) {
  handle=0;
  if(!visible||document.hidden) {last=0;return;}
  const delta=last?Math.min(.14,(stamp-last)/1000):0;
  if(last && delta<(animation?1/62:1/22)) { request(); return; }
  last=stamp;
  time+=delta;
  if(touring) {
    elapsed+=delta;
    if(elapsed>=7) {
      if(current===scales.length-1) tour(false);
      else select(current+1,{auto:true});
    }
  }
  if(animation) {
    const a=animation;
    a.age+=delta;
    const t=Math.min(1,a.age/a.duration);
    // 标尺用对数坐标插值。切换时只渲染当前入镜的模型，图形各有自己的观察距离。
    mark(a.from+(a.to-a.from)*t*t*(3-2*t));
    const zoomingOut=a.to>a.from, old=t<.5;
    const length=old?t*2:(1-t)*2;
    const scale=Math.pow(2,(zoomingOut===old?-1.8:1.35)*length*length);
    paint(scale,1-length**2,scales[old?a.previous:current].id);
    if(t===1) animation=null;
  } else if(renderer?.accelerated&&!motion.matches&&!drag) paint();
  request();
}
function synchronize() {
  last=0;
  if(motion.matches&&animation) { animation=null; mark(logAt(current)); }
  if(!visible||document.hidden) {
    cancelAnimationFrame(handle); handle=0;
  } else {
    paint();
    request();
  }
}

$('#smaller').onclick=()=>select(current-1);
$('#larger').onclick=()=>select(current+1);
play.onclick=()=>{
  if(touring) return tour(false);
  if(current===scales.length-1 || current===defaultStop) select(0,{animate:false});
  tour(true);
};
slider.oninput=()=>{
  const log=slider.valueAsNumber;
  const i=nearestIndex(log);
  if(touring) tour(false);
  animation=null;
  mark(log);
  if(current!==i) {
    current=i; present(i); writeScaleHash(); yaw=pitch=0; paint();
  }
};
const snap = () => select(nearestIndex(slider.valueAsNumber),{animate:false});
slider.onchange=snap;
slider.onpointerup=snap;
slider.onpointercancel=snap;
const locate=()=>{
  const index=readStop();
  if(index>=0 || !location.hash) select(index>=0?index:defaultStop,{save:false,animate:false});
};
rows.forEach((row,i)=>row.querySelector('.zoom-jump').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
  e.preventDefault();
  select(i,{animate:false});
  section.scrollIntoView({block:'start',behavior:'instant'});
  if(e.detail===0) slider.focus({preventScroll:true});
}));
window.addEventListener('hashchange',locate);
document.addEventListener('keydown',e=>{
  if(!visible||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||
    document.querySelector('dialog[open],.mast.open')||e.target.closest('.scale-index')||
    (e.target!==slider && e.target.closest('input,textarea,select,[contenteditable]'))) return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') select(current+(e.key==='ArrowRight'?1:-1));
  else if(e.target===slider && (e.key==='Home'||e.key==='End')) select(e.key==='Home'?0:scales.length-1);
  else return;
  e.preventDefault();
});
const home=()=>{yaw=pitch=0;paint();};
$('#zoom-origin').onclick=home;
canvas.ondblclick=home;
canvas.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary) return;
  tour(false);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id) return;
  yaw=drag.yaw+(e.clientX-drag.x)*.008;
  pitch=drag.pitch+(e.clientY-drag.y)*.008;
  paint();
};
canvas.onlostpointercapture=()=>{drag=null;};
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  renderer=null; paint();
  $('.zoom-model').classList.add('lost');
});
canvas.addEventListener('webglcontextrestored',()=>{
  initialize(); resize(); synchronize();
  $('.zoom-model').classList.remove('lost');
});
const from=$('#length-from');
const to=$('#length-to');
function compare() {
  const a=scales[Number(from.value)], b=scales[Number(to.value)];
  $('[data-measure="0"]').textContent=a.measure;
  $('[data-measure="1"]').textContent=b.measure;
  const {significand, exponent, unit}=formatLength(atOneCentimeter(a.metres,b.metres));
  const result=$('#converted strong');
  result.textContent=significand;
  if(exponent) {
    const power=document.createElement('sup');
    power.textContent=exponent;
    result.append(' × 10',power);
  }
  result.append(' '+unit);
}
from.onchange=to.onchange=compare;
$('#swap-size').onclick=()=>{
  [from.value,to.value]=[to.value,from.value];
  compare();
};
compare();
window.addEventListener('pageshow',compare);
from.disabled=to.disabled=$('#swap-size').disabled=false;

initialize();
resize();
slider.disabled=play.disabled=$('#zoom-origin').disabled=false;
locate();
if(location.hash&&readStop()<0) select(current,{save:false,animate:false});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;synchronize();},{threshold:.2}).observe(section);
document.addEventListener('visibilitychange',synchronize);
motion.addEventListener('change',synchronize);
