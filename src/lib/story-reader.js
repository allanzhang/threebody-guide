// 按行讲解。两地并排的节点一起点亮，保留各自通往完整事件的链接。
export function setupDiagram(section, onChange) {
  const figure = section.querySelector('.story-diagram');
  const rows = [...figure.querySelectorAll('li')];
  const notes = [...figure.querySelectorAll('.note')];
  const caption = figure.querySelector('.caption');
  const panel = figure.querySelector('.walkthrough');
  const prev = panel.querySelector('[data-prev]');
  const next = panel.querySelector('[data-next]');
  const begin = caption.querySelector('.walk');
  let current = -1;
  let trigger = begin;

  function reveal() {
    if (!panel.hidden) panel.scrollIntoView({block:'nearest'});
  }

  function select(index, point, initial = false) {
    const open = index >= 0;
    current = index;
    rows.forEach((row,i) => {
      row.classList.toggle('chosen',i === index);
      for (const a of row.querySelectorAll('a')) a.setAttribute('aria-expanded',String(i === index));
      notes[i].hidden = i !== index;
    });
    caption.hidden = open;
    panel.hidden = !open;
    if (open) {
      prev.disabled = index === 0;
      next.disabled = index === rows.length-1;
      panel.querySelector('.counter').textContent = (index+1)+' / '+rows.length;
      section.dataset.focusEvent = (point || rows[index].querySelector('a')).dataset.moment;
    } else {
      delete section.dataset.focusEvent;
      trigger.focus({preventScroll:true});
    }
    if (!initial) {
      onChange();
      reveal();
    }
  }

  for (const [index,row] of rows.entries()) {
    for (const a of row.querySelectorAll('a')) {
      a.setAttribute('role','button');
      a.setAttribute('aria-expanded','false');
      a.addEventListener('click', event => {
        // 保留新标签打开时间线的原生操作。
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        trigger = a;
        select(section.dataset.focusEvent === a.dataset.moment ? -1 : index, a);
      });
      a.addEventListener('keydown', event => {
        if (event.key === ' ') {
          event.preventDefault();
          a.click();
        }
      });
    }
  }
  begin.onclick = () => {
    trigger = begin;
    select(0);
    next.focus({preventScroll:true});
  };
  begin.disabled = false;
  prev.onclick = () => select(current-1);
  next.onclick = () => select(current+1);
  panel.querySelector('[data-dismiss]').onclick = () => select(-1);
  figure.addEventListener('keydown', e => {
    if (e.key === 'Escape' && current >= 0) select(-1);
  });
  return {
    reveal,
    open(id) {
      const point = [...figure.querySelectorAll('[data-moment]')].find(a=>a.dataset.moment === id);
      if (!point) return;
      trigger = point;
      select(rows.indexOf(point.closest('li')),point,true);
    }
  };
}
