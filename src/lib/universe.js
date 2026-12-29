import {readLog,resume} from './journal.js';
const hero = document.querySelector('.universe');
const scenes = [...hero.querySelectorAll('.scene')];
const links = [...hero.querySelectorAll('[data-go]')];
const info = hero.querySelector('.view-info');
const reel=hero.querySelector('.enter-film');
const filmLabels=['三日凌空','红岸回声','末日战役','太阳系二维化','宇宙尽头'];
const readerLink = document.getElementById('home-reader');
const storyLink = document.getElementById('home-story');
const order = storyLink.dataset.order.split(' ');
const startLabel = storyLink.querySelector('span').textContent;
function resumeReading(){
  resume(readerLink,document.getElementById('home-map'),document.getElementById('home-film'));
  const id = readLog().find(key=>key.startsWith('story:') && order.includes(key.slice(6)))?.slice(6);
  const index = order.indexOf(id);
  storyLink.hash = index > 0 ? id : '';
  storyLink.querySelector('span').textContent = index > 0 ? '主线 · 第 '+(index+1)+' 问' : startLabel;
  if(index > 0) storyLink.setAttribute('aria-label','继续阅读故事主线第 '+(index+1)+' 问');
  else storyLink.removeAttribute('aria-label');
  for(const link of document.querySelectorAll('#overview [data-stage]')){
    if(index > 0 && link.dataset.stage === id) link.setAttribute('aria-current','step');
    else link.removeAttribute('aria-current');
  }
}
resumeReading();
window.addEventListener('pageshow',resumeReading);
window.addEventListener('storage',resumeReading);
let current = 0;
// 图片慢或断网时保留内嵌预览。重新选择同一场景会再次请求原图。
for (const scene of scenes) {
  const image = scene.querySelector('img');
  const fallback = () => {
    if (image.hasAttribute('src')) image.removeAttribute('src');
  };
  // 部分浏览器会从上往下分段显示原图，等整幅到齐再淡入。
  if (!image.complete) image.dataset.pending = '';
  image.addEventListener('load', () => delete image.dataset.pending);
  image.addEventListener('error', fallback);
  if (image.hasAttribute('src') && image.complete && !image.naturalWidth) fallback();
}
function display(index) {
  const i = (index + scenes.length) % scenes.length;
  const scene = scenes[i];
  const image = scene.querySelector('img');
  if (!image.hasAttribute('src')) {
    image.dataset.pending = '';
    image.src = image.dataset.file;
  }
  if (i === current) return;
  scenes[current].classList.remove('current');
  scenes[current].setAttribute('aria-hidden', 'true');
  links[current].setAttribute('aria-pressed','false');
  scene.classList.add('current');
  scene.setAttribute('aria-hidden', 'false');
  links[i].setAttribute('aria-pressed', 'true');
  hero.querySelector('.frame').textContent = String(i+1).padStart(2,'0');
  hero.querySelector('.segments').style.setProperty('--mark', i * 100 / (scenes.length - 1) + '%');
  info.href = scene.dataset.detail;
  reel.href=scene.dataset.projection;
  reel.title='观看'+filmLabels[i];reel.setAttribute('aria-label',reel.title);
  info.querySelector('strong').textContent = scene.dataset.label;
  info.querySelector('small').textContent = scene.dataset.place;
  current = i;
  document.dispatchEvent(new CustomEvent('scene',{detail:i}));
}
links.forEach((el,i) => el.addEventListener('click', () => display(i)));
hero.querySelectorAll('[data-turn]').forEach(btn => btn.addEventListener('click', () => display(current+Number(btn.dataset.turn))));
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open],.mast.open') ||
      hero.getBoundingClientRect().bottom < window.innerHeight * .55) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    display(current + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
let touch;
hero.addEventListener('touchstart', e => {
  touch = e.touches.length === 1 && !e.target.closest('a,button') ? e.touches[0] : null;
},{passive:true});
hero.addEventListener('touchend', e => {
  if (!touch) return;
  const dx = e.changedTouches[0].clientX - touch.clientX;
  const dy = e.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.8) display(current + (dx<0 ? 1 : -1));
  touch = null;
},{passive:true});
