import {questionIndex} from './question-index.js';
import {remember} from './journal.js';
const events = [...document.querySelectorAll('details.event')];
const sections = [...document.querySelectorAll('.epoch')];
const nav = document.querySelector('.epoch-index nav');
const links = [...nav.querySelectorAll('a')];
const filters = [...document.querySelectorAll('[data-major]')];
const expand = document.querySelector('#expand-timeline');
const updateExpand = () => {
  const all = events.every(el => el.hidden || el.open);
  expand.setAttribute('aria-expanded', String(all));
  expand.querySelector('span').textContent = all ? '全部收起' : '全部展开';
};
function filter(major) {
  filters.forEach(el => el.setAttribute('aria-pressed',String(el.dataset.major === String(major))));
  events.forEach(el => el.hidden = major && !el.classList.contains('major'));
  updateExpand();
}
filters.forEach(el => el.addEventListener('click', () => filter(el.dataset.major === 'true')));
expand.addEventListener('click', () => {
  const open = expand.getAttribute('aria-expanded') !== 'true';
  events.forEach(el => { if (!el.hidden) el.open = open; });
  updateExpand();
});
function syncHash() {
  syncQuestion();
  const target = document.getElementById(location.hash.slice(1));
  if (!target?.matches('.event,.epoch,#questions')) return;
  if (target.matches('.event')) {
    if (target.hidden) filter(false);
    target.open = true;
    remember('event:'+target.id);
  }
  const destination=location.href;
  requestAnimationFrame(() => {
    if(location.href===destination)target.scrollIntoView({behavior:'instant', block:'start'});
  });
}
let activeIndex = -1;
function syncIndex() {
  const top = document.querySelector('#mast').offsetHeight + nav.offsetHeight * (innerWidth<=920 ? 1 : 0) + 100;
  const id = Math.max(sections.findIndex(s=>!s.hidden), sections.findLastIndex(s => !s.hidden&&s.getBoundingClientRect().top < top));
  if (id<0 || activeIndex === id) return;
  activeIndex = id;
  links.forEach((el,i) => i === id ? el.setAttribute('aria-current','location') : el.removeAttribute('aria-current'));
  const active = links[id];
  if (nav.scrollWidth>nav.clientWidth) nav.scrollLeft = active.offsetLeft + (active.offsetWidth - nav.clientWidth)/2;
}
events.forEach(el => {
  el.addEventListener('toggle', () => { updateExpand(); syncIndex(); });
  el.querySelector('summary').addEventListener('click', () => {
    if(!el.open)remember('event:'+el.id);
    const hash = el.open ? '#' + el.closest('.epoch').id : '#' + el.id;
    history.replaceState(history.state, '', hash);
    syncQuestion();
  });
});
window.addEventListener('hashchange', syncHash);
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (link?.hash && link.pathname === location.pathname && link.hash === location.hash) syncHash();
});
window.addEventListener('scroll', syncIndex, {passive:true});
window.addEventListener('resize', syncIndex);
// 直接浏览先给出关键事件，外部链接和纪元目录保留完整上下文。
filter(!location.hash);
const syncQuestion=questionIndex(events,sections,()=>filter(false));
document.querySelector('#line-pick').addEventListener('change',syncIndex);
document.querySelector('#leave-line').addEventListener('click',syncIndex);
window.addEventListener('popstate',syncHash);
syncHash();
syncIndex();
