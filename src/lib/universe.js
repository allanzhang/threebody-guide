const hero = document.querySelector('.universe');
const scenes = [...hero.querySelectorAll('.scene')];
const links = [...hero.querySelectorAll('[data-go]')];
const info = hero.querySelector('.view-info');
let current = 0;
let requested = 0;
async function display(index) {
  const i = requested = (index + scenes.length) % scenes.length;
  if (i === current) return;
  const scene = scenes[i];
  const image = scene.querySelector('img');
  if (!image.hasAttribute('src')) image.src = image.dataset.file;
  try { await image.decode(); } catch { if (!image.naturalWidth) return; }
  if (i !== requested) return;
  scenes[current].classList.remove('current');
  scenes[current].setAttribute('aria-hidden', 'true');
  links[current].setAttribute('aria-pressed','false');
  scene.classList.add('current');
  scene.setAttribute('aria-hidden', 'false');
  links[i].setAttribute('aria-pressed', 'true');
  hero.querySelector('.frame').textContent = String(i+1).padStart(2,'0');
  hero.querySelector('.segments').style.setProperty('--mark', i * 100 / (scenes.length - 1) + '%');
  info.href = scene.dataset.detail;
  info.querySelector('strong').textContent = scene.dataset.label;
  info.querySelector('small').textContent = scene.dataset.place;
  current = i;
  document.dispatchEvent(new CustomEvent('scene',{detail:i}));
}
links.forEach((el,i) => el.addEventListener('click', () => display(i)));
hero.querySelectorAll('[data-turn]').forEach(btn => btn.addEventListener('click', () => display(requested+Number(btn.dataset.turn))));
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open],.mast.open') ||
      hero.getBoundingClientRect().bottom < window.innerHeight * .55) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    display(requested + (e.key === 'ArrowRight' ? 1 : -1));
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
  if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.8) display(requested + (dx<0 ? 1 : -1));
  touch = null;
},{passive:true});
