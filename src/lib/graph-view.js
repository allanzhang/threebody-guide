import { graphKinds, connections, orbit, storyline, shortLabel } from './constellation.mjs';
import { mapCamera, fullscreen } from './map-camera.js';
import { normalize } from './search.mjs';

function element(tag,attrs={},text) {
  const item=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for (const [k,v] of Object.entries(attrs)) item.setAttribute(k,v);
  if (text) item.textContent=text;
  return item;
}
const line = (a,b,hot) => {
  const hx=(a.x+b.x)/2, hy=(a.y+b.y)/2;
  const d='M'+a.x+' '+a.y+' Q'+(hx+(a.y-b.y)*.09)+' '+(hy+(b.x-a.x)*.09)+' '+b.x+' '+b.y;
  return element('path',{d,class:hot?'lit':''});
};

function star(n,small) {
  const r=n.r;
  const [kind,color]=graphKinds[n.type];
  const group=element('g',{class:'kg-star'+(n.center?' sun':'')+(n.main?' major':''),
    role:'button',tabindex:0,'aria-label':kind+' · '+n.name,'data-id':n.id,transform:'translate('+n.x+' '+n.y+')',color});
  group.append(element('circle',{r:Math.max(21,r*2.4),fill:'transparent'}));
  group.append(element('circle',{r:r*(n.center?5:3.9),fill:'url(#glow-'+n.type+')','pointer-events':'none'}));
  group.append(element('circle',{r:r+5,class:'kg-ring'}));
  if (n.center) {
    group.append(element('circle',{r:r+14,class:'kg-tick'}));
    group.append(element('path',{class:'kg-flare',d:'M-51 0H51 M0 -37V28'}));
  }
  group.append(element('circle',{r,fill:'currentColor'}),element('circle',{r:r*.62,fill:'#fffcf3'}));
  const text=element('text',{'text-anchor':'middle',y:0});
  shortLabel(n.name,small?6:7).forEach((s,i)=>{
    text.append(element('tspan',{x:0,dy:i?'1.18em':n.center? (small?41:50):r+(small?16:20)},s));
  });
  group.append(text);
  return group;
}

export function createGraph(root,{nodes,edges,W,H,zones}) {
  const $=s=>root.querySelector(s);
  const all=s=>[...root.querySelectorAll(s)];
  const svg=$('.kg-svg'), world=$('.kg-world'), pop=$('#kg-pop');
  const near=connections(nodes,edges);
  const index=new Map(nodes.map(n=>[n.id,n]));
  const first='event:ice-lake';
  const readHash=()=>index.get(location.hash.slice(1))||index.get(first);
  let active=readHash(), layer='focus', page=0, popTimer, screen=new Map();
  const types=new Set(Object.keys(graphKinds));
  const order=Object.keys(graphKinds);
  const neighbors=()=>near.get(active.id).map(id=>index.get(id))
    .sort((a,b)=>order.indexOf(a.type)-order.indexOf(b.type)||Number(b.main)-Number(a.main));
  const hidePop=()=>{clearTimeout(popTimer);pop.hidden=true;};
  const camera=mapCamera(root,scale=>{
    hidePop();
    world.classList.toggle('wide',layer!=='focus' && scale<.61);
    world.classList.toggle('distant',layer!=='focus' && scale<.41);
  },pick);
  fullscreen(root);

  function detail() {
    const [kind,color,link]=graphKinds[active.type];
    const panel=$('#kg-panel');
    panel.style.setProperty('--kind',color);
    $('.kg-origin small').textContent=kind;
    $('.kg-origin span').textContent=active.note;
    $('#kg-panel h2').textContent=active.name;
    const photo=$('#kg-visual');
    photo.href=active.url;
    const view=new Image();
    view.alt=active.name;
    view.src=active.thumb;
    photo.replaceChildren(view);
    panel.scrollTop=0;
    $('.kg-detail').textContent=active.detail;
    $('.kg-links a').href=active.url;
    $('.kg-links span').textContent='查看'+link;
    $('#kg-center').hidden=layer==='focus';
    const related=neighbors();
    $('.kg-near h3').textContent='直接关联 · '+related.length;
    $('.kg-list').replaceChildren(...related.map(n=>{
      const button=document.createElement('button');
      button.innerHTML='<i></i><span></span><small></small>';
      button.querySelector('span').textContent=n.name;
      button.querySelector('small').textContent=graphKinds[n.type][0];
      button.style.setProperty('--kind',graphKinds[n.type][1]);
      button.onclick=()=>select(n);
      return button;
    }));
    panel.scrollTop=0;
    $('.kg-list').scrollTop=0;
  }

  function highlight() {
    const current=screen.has(active.id);
    world.classList.toggle('selected',current && layer!=='focus');
    const ids=near.get(active.id);
    for (const el of world.querySelectorAll('.kg-star')) {
      el.classList.toggle('active',el.dataset.id===active.id);
      el.classList.toggle('related',ids.includes(el.dataset.id));
    }
    for (const el of world.querySelectorAll('.kg-lines path')) {
      el.classList.toggle('lit',el.dataset.a===active.id || el.dataset.b===active.id);
    }
  }

  function draw() {
    const w=svg.clientWidth,h=svg.clientHeight;
    if (!w || !h) return;
    let width=w,height=h,points;
    world.replaceChildren();
    const pager=$('#kg-pager');
    pager.hidden=true;
    $('#kg-no-results').hidden=true;
    const focus=layer==='focus';
    const help=$('#kg-help');
    help.textContent=focus?'点击节点切换焦点，拖动平移，滚轮缩放':'点击节点突出关联，放大查看名称';
    if (focus) {
      const a=orbit(neighbors().filter(n=>types.has(n.type)),active,w,h,page);
      page=a.index;
      points=a.points;
      pager.hidden=a.pages<=1;
      $('#kg-pager span').textContent=(a.index+1)+' / '+a.pages;
      $('#kg-no-results').hidden=points.length>1;
      for (const factor of [.67,1,1.32]) {
        world.append(element('ellipse',{class:'kg-orbit',cx:a.x,cy:a.y,rx:a.rx*factor,ry:a.ry*factor}));
      }
    } else if (layer==='skeleton') {
      ({width,height,points}=storyline(nodes.filter(n=>types.has(n.type) && n.main)));
    } else {
      points=nodes.filter(n=>types.has(n.type));
      width=W; height=H;
      for (const z of zones) world.append(element('text',{x:z.x,y:z.y+15,class:'kg-zone','text-anchor':'middle'},z.label));
    }
    // 只有分页器和操作提示可占用的实际宽度足够时，同时显示两者。
    help.hidden=!pager.hidden && w<690;
    screen=new Map(points.map(n=>[n.id,n]));
    const lines=element('g',{class:'kg-lines'});
    for (const [a,b] of edges) {
      if (!screen.has(a) || !screen.has(b)) continue;
      const edge=line(screen.get(a),screen.get(b),a===active.id||b===active.id);
      edge.dataset.a=a; edge.dataset.b=b;
      lines.append(edge);
    }
    world.append(lines,...points.map(n=>star(n,focus && w<500)));
    world.classList.toggle('focused',focus);
    world.classList.toggle('tiny',focus && w<500);
    root.dataset.layer=layer;
    highlight();
    all('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer===layer)));
    all('[data-type]').forEach(b=>b.setAttribute('aria-pressed',String(types.has(b.dataset.type))));
    camera.frame(width,height);
  }

  function saveAddress() {
    if (location.hash.slice(1)!==active.id) history.pushState(null,'','#'+active.id);
  }
  function select(n,write=true,keyboard=false) {
    active=n;
    if (write) saveAddress();
    layer='focus'; page=0;
    for (const type of order) types.add(type);
    draw(); detail();
    if (keyboard) world.querySelector('.active')?.focus({preventScroll:true});
  }
  function pick(id,keyboard=false) {
    hidePop();
    if (!id) {
      if (layer!=='focus') world.classList.remove('selected');
      return;
    }
    if (layer==='focus') {
      if (id===active.id) location.assign(active.url);
      else select(index.get(id),true,keyboard);
    } else {
      active=index.get(id);
      saveAddress(); highlight(); detail();
    }
  }

  // 浮卡只在支持悬停的设备出现，详情在窄屏也可通过档案栏到达。
  function showPop(star) {
    const n=index.get(star.dataset.id);
    const [kind,color]=graphKinds[n.type];
    hidePop();
    pop.style.setProperty('--kind',color);
    pop.href=n.url;
    pop.querySelector('small').textContent=kind;
    pop.querySelector('b').textContent=n.name;
    pop.querySelector('span').textContent=n.note || n.detail;
    pop.hidden=false;
    const box=star.getBoundingClientRect(), stage=svg.getBoundingClientRect();
    const x=box.x+box.width/2-stage.x, y=box.y+box.height/2-stage.y;
    pop.style.left=Math.max(5,x+pop.offsetWidth+27<stage.width?x+20:x-22-pop.offsetWidth)+'px';
    pop.style.top=Math.max(5,Math.min(stage.height-pop.offsetHeight-5,y-pop.offsetHeight/2))+'px';
  }
  const later=()=>{clearTimeout(popTimer);popTimer=setTimeout(hidePop,270);};
  pop.onpointerenter=()=>clearTimeout(popTimer);
  pop.onpointerleave=later;
  svg.addEventListener('pointerover',e=>{
    const node=e.target.closest('.kg-star');
    if (!node || node.contains(e.relatedTarget) || e.pointerType==='touch' || e.buttons) return;
    clearTimeout(popTimer);
    popTimer=setTimeout(()=>{ if (node.isConnected) showPop(node); },310);
  });
  svg.addEventListener('pointerout',e=>{
    const node=e.target.closest('.kg-star');
    if (node && !node.contains(e.relatedTarget)) later();
  });
  svg.addEventListener('focusin',e=>{
    if (layer!=='focus' && e.target.dataset.id && e.target.matches(':focus-visible')) {
      camera.center(screen.get(e.target.dataset.id));
    }
  });
  svg.addEventListener('pointerdown',hidePop);
  $('#kg-center').onclick=()=>select(active);
  all('[data-layer]').forEach(button=>button.onclick=()=>{
    layer=button.dataset.layer;
    types.add(active.type);
    page=0; draw();detail();
  });
  all('[data-type]').forEach(button=>button.onclick=()=>{
    const key=button.dataset.type;
    if (types.has(key)) {
      if (types.size===1) return;
      types.delete(key);
    } else types.add(key);
    page=0;draw();
  });
  all('[data-page]').forEach(button=>button.onclick=()=>{page+=Number(button.dataset.page);draw();});

  const search=$('#kg-find'), menu=$('#kg-matches');
  function suggest() {
    const term=normalize(search.value);
    const matches=nodes.filter(n=>normalize(n.name).includes(term)).sort((a,b)=>
      Number(normalize(b.name)===term)-Number(normalize(a.name)===term) || Number(b.main)-Number(a.main)).slice(0,10);
    menu.replaceChildren(...matches.map(n=>{
      const button=document.createElement('button');
      const type=document.createElement('small');
      type.textContent=graphKinds[n.type][0];
      type.style.color=graphKinds[n.type][1];
      button.append(type,n.name);
      button.onclick=()=>{
        select(n); search.value=''; menu.hidden=true;
        world.querySelector('.active')?.focus({preventScroll:true});
      };
      return button;
    }));
    if (!matches.length) menu.textContent='没有匹配节点';
    menu.hidden=!term;
  }
  search.oninput=suggest;
  search.onfocus=suggest;
  $('.kg-find').addEventListener('keydown',e=>{
    if (e.isComposing || menu.hidden) return;
    if (e.key==='Enter' && e.target===search) {
      e.preventDefault();
      menu.querySelector('button')?.click();
    } else if (e.key==='ArrowDown'||e.key==='ArrowUp') {
      const items=[search,...menu.querySelectorAll('button')];
      items[(items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
      e.preventDefault();
    }
  });
  document.addEventListener('keydown',e=>{if (e.key==='Escape') {hidePop();menu.hidden=true;}});
  for (const type of ['pointerdown','focusin']) document.addEventListener(type,e=>{
    if (!e.target.closest('.kg-find')) menu.hidden=true;
  });
  window.addEventListener('hashchange',()=>{if(location.hash!=='#main') select(readHash(),false);});
  new ResizeObserver(draw).observe(svg);
  detail();
  draw();
}
