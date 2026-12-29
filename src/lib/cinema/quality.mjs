// 按正在播放的连续帧计时。暂停、切幕和后台恢复造成的长间隔不能算作 GPU 卡顿。
export function resolution() {
  let previous, slow = 0, fast = 0, level = 0;
  return (id, {width, height, pixelRatio, dpr, running, dt, ultra}, limit) => {
    if (!running || previous !== id || ultra) {
      slow = fast = level = 0;
    } else {
      slow = dt > .042 ? slow + 1 : Math.max(0, slow - 2);
      fast = dt < .024 ? fast + 1 : 0;
      if (slow >= 18 && level < 2) { level++; slow = 0; }
      if (fast >= 120 && level > 0) { level--; fast = 0; }
    }
    previous = id;
    const native = pixelRatio || dpr || 1;
    const pixels = ultra ? 8294400 : running ? [3600000,2520000,1760000][level] : 5100000;
    const scale = ultra ? Math.max(1.6, Math.min(3,native)) :
      running ? Math.max(.92,Math.min(2,native)*[1,.86,.73][level]) : Math.min(2.6,Math.max(1.25,native));
    const density = Math.min(scale,Math.sqrt(pixels/(width*height)),limit/Math.max(width,height));
    return [Math.max(1,Math.round(width*density)),Math.max(1,Math.round(height*density))];
  };
}
