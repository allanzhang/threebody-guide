import { searchEntries, searchPreview } from './search.mjs';
import { setupReceiver } from './receiver.js';
import { remember } from './journal.js';
const entry=document.querySelector('.opening .utility [data-save],.dossier .lead [data-save]');
if(entry)remember(entry.dataset.save);

const mast = document.querySelector('#mast');
const hamburger = mast.querySelector('.hamburger');
const menu = (open) => {
  mast.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
};
const syncHeader = () => mast.classList.toggle('scrolled', window.scrollY > 24);
syncHeader();
window.addEventListener('scroll', syncHeader, {passive:true});
hamburger.addEventListener('click', event => {
  const open = !mast.classList.contains('open');
  menu(open);
  if (open && event.detail === 0) mast.querySelector('#primary a').focus({preventScroll:true});
});
mast.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu(false)));
document.addEventListener('click', (e) => {
  if (!mast.contains(e.target)) menu(false);
});
document.addEventListener('focusin', e => {
  if (!mast.contains(e.target) && mast.classList.contains('open')) menu(false);
});
matchMedia('(max-width:920px)').addEventListener('change', () => menu(false));

const finder = document.querySelector('#finder');
const field = finder.querySelector('#query');
const results = finder.querySelector('#found');
const count = finder.querySelector('#found-count');
const modes = finder.querySelectorAll('[data-mode]');
const key = 'threebody:saved:v1';
const loadSaved = () => {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(list) ? list.filter(x => typeof x === 'string') : [];
  } catch { return []; }
};
let saved = loadSaved();
const saveButtons = document.querySelectorAll('[data-save]');
function syncSaves() {
  saveButtons.forEach(button => {
    const on = saved.includes(button.dataset.save);
    button.setAttribute('aria-pressed', String(on));
    button.querySelector('span').textContent = on ? '已收藏' : '收藏';
  });
}
syncSaves();
saveButtons.forEach(button => {
  button.addEventListener('click', () => {
    const id = button.dataset.save;
    saved = saved.includes(id) ? saved.filter(x => x !== id) : [id, ...saved];
    syncSaves();
    try { localStorage.setItem(key, JSON.stringify(saved)); }
    catch { button.title = '浏览器禁止存储，收藏仅在当前页面有效'; }
  });
  // A long article can paint before this module arrives.
  button.disabled = false;
});

const suggestions = ['page:story','question:cleaner_home-front','concept:three-body-problem','character:ye-wenjie','concept:dark-forest','character:luo-ji','concept:droplet','concept:two-dimensional-foil','page:simulation'];
let entries;
let mode = 'all';
let active = -1;
let pending;
const empty = message => {
  const p = document.createElement('p');
  p.className = 'empty';
  p.textContent = message;
  results.replaceChildren(p);
};
function choose(index, scroll = false) {
  const links = results.querySelectorAll('a');
  if (!links.length) return;
  active = (index + links.length) % links.length;
  links.forEach((link,i) => link.classList.toggle('chosen', i === active));
  if (scroll) links[active].scrollIntoView({block:'nearest',behavior:'instant'});
}
function render() {
  if (!entries) return;
  const term = field.value.trim();
  const byKey = (ids) => ids.map(id => entries.find(row => row.id === id)).filter(Boolean);
  const list = searchEntries(mode === 'saved' ? byKey(saved) : term ? entries : byKey(suggestions), term);
  active = -1;
  count.textContent = !term && mode === 'all' ? '推荐探索' : list.length + ' 条';
  if (!list.length) {
    empty(term ? '没有找到匹配内容，换一个短一点的关键词试试。' : '点击文章或词条上的「收藏」，就能在这台设备上重读。');
    return;
  }
  const frag = document.createDocumentFragment();
  list.forEach(row => {
    const a = document.createElement('a');
    a.className = 'found-item';
    const preview = searchPreview(row,term);
    a.href = preview.url;
    a.innerHTML = '<small></small><span><strong></strong><em></em></span><span aria-hidden="true">↗</span>';
    a.querySelector('small').textContent = row.kind;
    a.querySelector('strong').textContent = row.name;
    const snippet = a.querySelector('em');
    if (preview.hit) {
      const [from,to]=preview.hit;
      const mark=document.createElement('mark');
      mark.textContent=preview.detail.slice(from,to);
      snippet.classList.add('excerpt');
      snippet.append(preview.detail.slice(0,from),mark,preview.detail.slice(to));
    } else snippet.textContent = preview.detail;
    if (row.thumb) {
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.src = row.thumb;
      a.querySelector('small').className = 'sr-only';
      a.prepend(image);
      const tag=document.createElement('span');
      tag.textContent=row.kind+'　';
      tag.setAttribute('aria-hidden','true');
      tag.style.color='var(--ice)';
      a.querySelector('em').prepend(tag);
    }
    a.addEventListener('click', () => finder.close());
    frag.append(a);
  });
  results.replaceChildren(frag);
  results.scrollTop = 0;
  if (term) choose(0);
}
function setMode(value) {
  mode = value || 'all';
  modes.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.mode === mode)));
  field.focus();
  render();
}
async function openFinder(value) {
  menu(false);
  field.value = '';
  if (!finder.open) finder.showModal();
  setMode(value);
  if (!entries) {
    empty('正在读取图鉴…');
    try {
      pending ??= fetch(finder.dataset.url).then(r => {
        if (!r.ok) throw Error(String(r.status));
        return r.json();
      });
      entries = await pending;
      render();
    } catch {
      pending = undefined;
      empty('未能读取索引，请检查网络后重新打开搜索。');
    }
  }
}
modes.forEach(el => el.addEventListener('click', () => setMode(el.dataset.mode)));
document.querySelectorAll('[data-search]').forEach(el => el.addEventListener('click', () => openFinder(el.dataset.search)));
finder.querySelector('[data-close]').addEventListener('click', () => finder.close());
finder.addEventListener('click', e => {
  const b = finder.getBoundingClientRect();
  if (e.target === finder && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) finder.close();
});
field.addEventListener('input', render);
field.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (e.key === 'Escape') {
    // 有内容的 search 输入框会先消费 Escape 清空文本。这里和对话框的快捷键提示保持一致。
    e.preventDefault();
    finder.close();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    choose(e.key === 'ArrowDown' ? active + 1 : active < 0 ? -1 : active - 1, true);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    (results.querySelector('.chosen') || results.querySelector('a'))?.click();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mast.classList.contains('open')) {
    menu(false); hamburger.focus();
  }
  if (e.isComposing || e.target.closest('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return;
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault(); openFinder();
  }
});
const refreshSaved = () => {
  saved = loadSaved();
  syncSaves();
  if (finder.open) render();
};
window.addEventListener('pageshow', refreshSaved);
window.addEventListener('storage', refreshSaved);
setupReceiver(document.querySelector('#sound'));
