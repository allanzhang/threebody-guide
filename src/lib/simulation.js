import { initialState, copyState, advance, separation, SAMPLE, perturb, nextSample, LESSON } from './gravity.mjs';

const $ = selector => document.querySelector(selector);
const canvas = $('#orbit');
const ctx = canvas.getContext('2d');
const play = $('#play');
const slider = $('#offset');
const message = $('.lab-status');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const colors = ['#ffb854','#7ebfff','#f8ebc5'];
const radii = [15,12,10];
const TRAIL = 325;
let width, height, scale, originX, originY;
let mode = 'eight', start, orbit, variant;
let paths, altPaths, step, remainder;
let running = !reduced.matches, visible = true, stopped = false;
let speed = 1, delta = 0, dragging = null;
let last = 0, handle = 0;

function project(point) { return [originX+point[0]*scale, originY-point[1]*scale]; }
function historyOf(s) {
  const backwards = copyState(s);
  backwards.forEach(b => { b[2] *= -1; b[3] *= -1; });
  const history = [copyState(s)];
  while (history.length < TRAIL && advance(backwards)) history.push(copyState(backwards));
  return history.reverse();
}

function updateButton() {
  const label = stopped ? '重新播放' : running ? '暂停' : '播放';
  play.title = label;
  play.setAttribute('aria-label',label);
  play.classList.toggle('paused',!running);
}
function reset(playNow = running) {
  running = playNow;
  step = 0;
  last = remainder = 0;
  stopped = false;
  orbit = copyState(start);
  delta = Number(slider.value) / 1000;
  variant = delta ? perturb(start,delta) : null;
  paths = historyOf(orbit);
  altPaths = variant ? [copyState(variant)] : null;
  $('#offset-value').value = delta.toFixed(3);
  $('#compare').hidden = !delta;
  message.hidden = true;
  updateButton();
  draw();
  request();
}
function preset(key, sampleTime = null) {
  mode = key;
  start = initialState(mode);
  slider.value = sampleTime === null ? '0' : String(LESSON.delta*1000);
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.preset === mode)));
  reset(sampleTime === null && !reduced.matches);
  if (sampleTime !== null) {
    while (step<Math.round(sampleTime/SAMPLE) && sample()) { /* 计算到选定时刻 */ }
    draw();
  }
}
function resize() {
  const dpr = Math.min(2,devicePixelRatio||1);
  const box = canvas.getBoundingClientRect();
  width = box.width;
  height = box.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  originX = width/2;
  originY = height/2 - 10;
  if (orbit) draw();
}
function guides() {
  ctx.save();
  ctx.strokeStyle='#accee729';
  ctx.lineWidth=.65;
  for (const r of [.5,1,1.5,2]) {
    ctx.beginPath(); ctx.arc(originX,originY,r*scale,0,Math.PI*2); ctx.stroke();
  }
  ctx.setLineDash([2,8]);
  ctx.beginPath();
  ctx.moveTo(0,originY); ctx.lineTo(width,originY);
  ctx.moveTo(originX,0); ctx.lineTo(originX,height); ctx.stroke();
  ctx.restore();
}
function star(point,i) {
  const [x,y] = project(point);
  const r = radii[i]*(width<500?.66:1);
  const color=colors[i];
  ctx.save();
  ctx.translate(x,y);
  ctx.globalCompositeOperation='lighter';
  const glow = ctx.createRadialGradient(0,0,r*.65,0,0,r*5);
  glow.addColorStop(0,color); glow.addColorStop(.12,color+'82'); glow.addColorStop(.45,color+'22'); glow.addColorStop(1,color+'00');
  ctx.fillStyle=glow; ctx.fillRect(-r*5,-r*5,r*10,r*10);
  const beam=ctx.createLinearGradient(-r*6,0,r*6,0);
  beam.addColorStop(0,color+'00');beam.addColorStop(.5,color+'a8');beam.addColorStop(1,color+'00');
  ctx.fillStyle=beam; ctx.fillRect(-r*6,-.6,r*12,1.2);
  ctx.globalCompositeOperation='source-over';
  const body=ctx.createRadialGradient(-.15*r,-.18*r,0,0,0,r);
  body.addColorStop(0,'#fff'); body.addColorStop(.42,'#fffdec'); body.addColorStop(.92,color); body.addColorStop(1,'#fff');
  ctx.fillStyle=body;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
  ctx.restore();
}
function trail(history, i, ghost) {
  ctx.save();
  ctx.lineWidth = ghost ? 1.25 : 1.65;
  ctx.strokeStyle = ghost ? '#ffdbac' : colors[i];
  if (ghost) ctx.setLineDash([4,4]);
  for (let j=0;j<history.length-1;j+=18) {
    ctx.globalAlpha = Math.min(.96,.085+(TRAIL-history.length+j)/TRAIL);
    ctx.beginPath();
    ctx.moveTo(...project(history[j][i]));
    for(let k=j+1;k<=Math.min(j+18,history.length-1);k++) ctx.lineTo(...project(history[k][i]));
    ctx.stroke();
  }
  if (ghost) {
    ctx.setLineDash([]); ctx.lineWidth=2; ctx.strokeStyle=colors[i];ctx.globalAlpha=1;
    ctx.beginPath();ctx.arc(...project(variant[i]),6,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}
function draw() {
  if (!dragging) {
    const points = variant ? [...orbit,...variant] : orbit;
    const x = Math.max(mode==='binary'?1.85:1.25,...points.map(p=>Math.abs(p[0])+.18));
    const y = Math.max(mode==='binary'?1.85:1.06,...points.map(p=>Math.abs(p[1])+.18));
    scale = Math.min((width-36)/(2*x),(height-116)/(2*y));
  }
  ctx.clearRect(0,0,width,height);
  guides();
  for (let i=0; i<3; i++) {
    trail(paths,i,false);
    if (variant) trail(altPaths,i,true);
  }
  orbit.forEach(star);
  $('#clock').value = (step*SAMPLE).toFixed(2);
  $('#separation').value = (variant?separation(orbit,variant):0).toFixed(3);
}

function request() {
  if (!handle && running && !document.hidden && visible) handle=requestAnimationFrame(frame);
}
function frame(now) {
  handle=0;
  if (!running || document.hidden || !visible) {last=0;return;}
  if (last) remainder += Math.min(.06, (now-last)/1000)*speed;
  last=now;
  while (remainder>=SAMPLE && sample()) remainder-=SAMPLE;
  draw();
  request();
}

function sample() {
  const point=nextSample(orbit,variant);
  if (!point) {
    stopped=true;
    running=false;
    message.textContent='两颗星过于接近，模拟已暂停。请重放或调整初值。';
    message.hidden=false;
    updateButton();
    return false;
  }
  [orbit,variant]=point;
  step++;
  paths.push(orbit);
  if(paths.length>TRAIL) paths.shift();
  if(variant) {
    altPaths.push(variant);
    if(altPaths.length>TRAIL) altPaths.shift();
  }
  return true;
}

function coords(e) {
  const r = canvas.getBoundingClientRect();
  return [e.clientX-r.left,e.clientY-r.top];
}
function hit(x,y) {
  return orbit.findIndex(b=>{ const [sx,sy]=project(b);return Math.hypot(sx-x,sy-y)<27; });
}
canvas.addEventListener('pointerdown',e=>{
  if(dragging || !e.isPrimary || e.button!==0) return;
  const index = hit(...coords(e));
  if(index<0) return;
  dragging={index,run:running,pointer:e.pointerId,moved:false};
  canvas.setPointerCapture(e.pointerId);
  running=false;
  canvas.style.cursor='grabbing';
  updateButton();
});
canvas.addEventListener('pointermove',e=>{
  const [x,y]=coords(e);
  if(!dragging) {canvas.style.cursor=hit(x,y)<0?'default':'grab'; return;}
  if (dragging.pointer!==e.pointerId) return;
  const body=orbit[dragging.index];
  body[0]=(Math.min(width-22,Math.max(22,x))-originX)/scale;
  body[1]=(originY-Math.min(height-72, Math.max(46,y)))/scale;
  dragging.moved=true;
  paths=[copyState(orbit)];
  variant=altPaths=null;
  draw();
});
function drop(e) {
  if (!dragging || e.pointerId!==dragging.pointer) return;
  const {run,moved}=dragging;
  dragging=null;
  canvas.style.cursor='grab';
  if(moved) { start=copyState(orbit); reset(run); }
  else {running=run;last=0;updateButton();request();}
}
canvas.addEventListener('lostpointercapture', drop);
play.addEventListener('click',()=>{
  if(stopped) {reset(true);return;}
  running=!running; last=0; updateButton(); request();
});
$('#reset').addEventListener('click',()=>reset(true));
$('#defaults').addEventListener('click',()=>preset(mode));
slider.addEventListener('input',()=>reset());
document.querySelectorAll('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>preset(btn.dataset.preset)));
const speeds=document.querySelectorAll('[data-speed]');
speeds.forEach(btn=>btn.addEventListener('click',()=>{
  speed=Number(btn.dataset.speed);
  speeds.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
}));
reduced.addEventListener('change',()=>{if(reduced.matches){running=false;updateButton();}});
document.addEventListener('visibilitychange',()=>{last=0;request();});
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;request();}).observe(canvas);
resize();
const selectedTime=new URLSearchParams(location.search).get('sample');
const moment=LESSON.times.find(t=>String(t)===selectedTime);
if (moment===undefined) preset(mode);
else preset(LESSON.mode,moment);
