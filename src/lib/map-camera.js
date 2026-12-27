// 以鼠标或双指中点为焦点。几何变换只作用于 SVG 世界层，不移动面板。
export function mapCamera(root, onChange, onPick) {
  const svg = root.querySelector('.kg-svg');
  const world = root.querySelector('.kg-world');
  const reset = root.querySelector('#kg-reset');
  const pointers = new Map();
  let x=0, y=0, zoom=1, base=1, width=0, height=0;
  let start, hit, moved=false;
  function apply() {
    world.setAttribute('transform','translate('+x+' '+y+') scale('+(base*zoom)+')');
    reset.textContent=Math.round(zoom*100)+'%';
    onChange(base*zoom);
  }
  function frame(w=width,h=height) {
    width=w; height=h;
    base=Math.min(svg.clientWidth/w,svg.clientHeight/h);
    x=(svg.clientWidth-w*base)/2;
    y=(svg.clientHeight-h*base)/2;
    zoom=1;
    apply();
  }
  function scale(factor, cx=svg.clientWidth/2, cy=svg.clientHeight/2, dx=0,dy=0) {
    const next=Math.min(15,Math.max(.46,zoom*factor));
    x=cx-(cx-x)*next/zoom+dx;
    y=cy-(cy-y)*next/zoom+dy;
    zoom=next;
    apply();
  }
  function local(e) {
    const box=svg.getBoundingClientRect();
    return [e.clientX-box.left,e.clientY-box.top];
  }
  const distance = ([a,b],[c,d]) => Math.hypot(a-c,b-d);
  svg.addEventListener('pointerdown',e=>{
    if (e.button!==0 || pointers.size>=2) return;
    if (!pointers.size) {
      start=local(e);
      hit=e.target.closest('[data-id]')?.dataset.id;
      moved=false;
    } else moved=true;
    pointers.set(e.pointerId,local(e));
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('dragging');
  });
  svg.addEventListener('pointermove',e=>{
    const old=pointers.get(e.pointerId);
    if (!old) return;
    const point=local(e);
    if (!moved && distance(start,point)<5) return;
    moved=true;
    pointers.set(e.pointerId,point);
    const dx=point[0]-old[0], dy=point[1]-old[1];
    if (pointers.size===2) {
      const other=[...pointers.values()].find(p=>p!==point);
      scale(distance(point,other)/Math.max(1,distance(old,other)),
        (old[0]+other[0])/2,(old[1]+other[1])/2,dx/2,dy/2);
    } else {
      x+=dx; y+=dy;
      apply();
    }
  });
  function release(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (!pointers.size) {
      svg.classList.remove('dragging');
      if (e.type==='pointerup' && !moved) onPick(hit);
    }
  }
  for (const event of ['pointercancel','pointerup','lostpointercapture']) svg.addEventListener(event,release);
  svg.addEventListener('wheel',e=>{
    e.preventDefault();
    if (e.shiftKey) {
      x-=e.deltaX||e.deltaY;
      apply();
    } else scale(Math.exp(-e.deltaY*.002),...local(e));
  },{passive:false});
  svg.addEventListener('keydown',e=>{
    if (e.key==='+' || e.key==='=') scale(1.35);
    else if (e.key==='-') scale(1/1.35);
    else if (e.key==='0') frame();
    else if (e.key==='Enter'||e.key===' ') onPick(e.target.closest('[data-id]')?.dataset.id,true);
    else return;
    e.preventDefault();
  });
  root.querySelector('#kg-in').onclick=()=>scale(1.35);
  root.querySelector('#kg-out').onclick=()=>scale(1/1.35);
  reset.onclick=()=>frame();
  return {frame,center(node) {
    zoom=Math.min(15,Math.max(1,1/base));
    x=svg.clientWidth/2-node.x*base*zoom;
    y=svg.clientHeight/2-node.y*base*zoom;
    apply();
  }};
}

export function fullscreen(root) {
  const button=root.querySelector('#kg-fullscreen');
  function reflect() {
    const full=document.fullscreenElement===root || root.classList.contains('maximized');
    root.classList.toggle('is-full',full);
    button.title=full?'退出全屏':'全屏';
    button.setAttribute('aria-label',button.title);
  }
  document.addEventListener('fullscreenchange', reflect);
  document.addEventListener('keydown', e=>{
    if (e.key==='Escape' && root.classList.contains('maximized')) {
      root.classList.remove('maximized');
      reflect();
    }
  });
  button.onclick=async()=>{
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (root.classList.contains('maximized')) root.classList.remove('maximized');
    else {
      try { await root.requestFullscreen(); }
      catch { root.classList.add('maximized'); }
    }
    reflect();
  };
}
