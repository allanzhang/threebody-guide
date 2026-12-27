import { clocks, elapsed, percentage, destinations, speeds } from './voyage.mjs';
import { makeRenderer } from './space/universe.js';

const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const view=$('#cosmos');
const hero=$('.expedition');
const start=$('#depart'),range=$('#velocity');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const state={id:'trisolaris',zoom:1,yaw:0,pitch:0,time:0,position:1};
let target, trip, renderer, raf=0, last=0, playing=false, visible=false;
function init() {
  try { renderer=makeRenderer(view); }
  catch (e) { console.warn('无法渲染三维视图',e); }
  hero.classList.toggle('gpu',!!renderer);
}
init();
function render() {
  renderer?.paint({...state,still:motion.matches});
}
function face(which,seconds) {
  const [value,unit]=elapsed(seconds);
  const clock=$(which);
  clock.firstElementChild.textContent=value;
  clock.lastElementChild.textContent=unit;
}
function tick() {
  const f=state.position;
  face('#earth-clock',trip.earth*f);
  face('#vessel-clock',trip.ship*f);
  $('#clock-gap').textContent=elapsed((trip.earth-trip.ship)*f).join(' ');
  $('#rounding').hidden = !f || $('#earth-clock').textContent!==$('#vessel-clock').textContent;
  $('#voyage-progress progress').value=f;
  $('#voyage-progress b').textContent=Math.floor(f*100)+'%';
}
function transport(run,message) {
  playing=run;
  $('#flight-state').textContent=message;
  $('#flight-state').hidden=!message;
  start.querySelector('span').textContent=playing?'暂停航行':state.position<1?'继续航行':message?'再次出发':'开始航行';
  start.classList.toggle('running',run);
  sync();
}
function calculate() {
  const beta=speeds[range.valueAsNumber];
  const text='光速的 '+percentage(beta);
  range.setAttribute('aria-valuetext',text);
  range.style.setProperty('--filled',Number(range.value)/Number(range.max)*100+'%');
  $('#velocity-value').value=text;
  for(const button of all('[data-velocity]')) button.setAttribute('aria-pressed',String(range.value===button.dataset.velocity));
  trip=clocks(target.distance,beta);
  state.position=1;
  $('#voyage-progress').hidden=true;
  tick();
  transport(false,'');
}
function home() { state.yaw=0;state.pitch=0;state.zoom=1;render(); }
function showStill() {
  const still=$('.space-fallback');
  still.alt=target.name+'的艺术示意';
  still.src=$('[data-destination="'+target.id+'"]').dataset.art;
}
function route(destination) {
  target=destination;
  state.id=target.id;
  const selected=$('[data-destination="'+state.id+'"]');
  for (const link of all('[data-destination]')) {
    if (link===selected) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  const bar=$('.destinations');
  bar.scrollLeft=selected.offsetLeft+selected.offsetWidth/2-bar.clientWidth/2;
  if (!renderer) showStill();
  view.setAttribute('aria-label',target.name+'的艺术示意，可拖动旋转视角');
  $('.mission-head h1').textContent=target.name;
  $('#route-length').textContent=target.label;
  $('#flight-type').textContent=target.type;
  for(const el of all('[data-log]')) el.hidden=el.dataset.log!==target.id;
  calculate(); home();
}
function hashRoute() {
  const match=location.hash.slice(1);
  const next=destinations.find(d=>d.id===match);
  if(next||!target||!match) route(next||destinations.find(d=>d.id==='trisolaris'));
}
function loop(time) {
  raf=0;
  if (!visible||document.hidden) return;
  const dt=last?Math.min(.15,(time-last)/1000):0;
  if (!last || dt>=1/(playing?60:20)-.001) {
    state.time+=dt;
    last=time;
    if (playing) {
      state.position=Math.min(1,state.position+dt/12);
      tick();
      if (state.position===1) {
        transport(false,'已抵达'+target.name);
        return;
      }
    }
    render();
  }
  if (playing||(state.position===1 && !motion.matches && renderer)) raf=requestAnimationFrame(loop);
}
function sync() {
  cancelAnimationFrame(raf);
  last=0;
  if (!visible||document.hidden) return;
  render();
  if (playing||(state.position===1 && !motion.matches && renderer)) raf=requestAnimationFrame(loop);
}

range.oninput=calculate;
for (const b of all('[data-velocity]')) b.onclick=()=>{range.value=b.dataset.velocity;calculate();};
for (const b of all('[data-camera]')) b.onclick=()=>{
  const key=b.dataset.camera;
  if(key==='home') home();
  else {
    state.zoom=Math.max(.55,Math.min(1.8,state.zoom*(key==='near'?1.18:1/1.18)));
    render();
  }
};
start.onclick=()=>{
  if (state.position===1) {
    state.position=0;
    $('#voyage-progress').hidden=false;
    tick();
  }
  transport(!playing,playing?'已暂停':'');
};
$('#reset-flight').onclick=()=>{calculate();home();};
let drag;
view.addEventListener('pointerdown',e=>{
  if (e.button!==0 || !e.isPrimary) return;
  drag=[e.clientX,e.clientY,state.yaw,state.pitch];
  view.setPointerCapture(e.pointerId);
});
view.addEventListener('pointermove',e=>{
  if (!drag||!view.hasPointerCapture(e.pointerId)) return;
  state.yaw=drag[2]+(e.clientX-drag[0])*.006;
  state.pitch=Math.min(1.4,Math.max(-1.4,drag[3]+(e.clientY-drag[1])*.005));
  render();
});
view.addEventListener('lostpointercapture',()=>{drag=null;});
view.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  renderer=null;
  hero.classList.remove('gpu');
  showStill();
});
view.addEventListener('webglcontextrestored',()=>{init();sync();});
hashRoute();
window.addEventListener('hashchange',hashRoute);
document.addEventListener('visibilitychange',sync);
motion.addEventListener('change',sync);
new ResizeObserver(()=>{renderer?.resize();render();}).observe(view);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(hero);
