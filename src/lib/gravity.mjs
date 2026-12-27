// 无量纲平面牛顿引力。每一行存一颗天体的 [x,y,vx,vy]。
// 简单的速度 Verlet 积分，固定时间线采样。靠近时缩短子步，进入碰撞阈值则停止。
export const SAMPLE = 1 / 90;
export const CONTACT = .045;
const MAX_STEP = 1 / 1440;
export function initialState(mode = 'eight') {
  if (mode === 'triangle') {
    const r = .83;
    const omega = Math.sqrt(3 / (Math.sqrt(3) * r) ** 3);
    return [0, 1, 2].map(i => {
      const a = Math.PI / 2 + i * 2 * Math.PI / 3;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      return [x, y, -omega * y, omega * x];
    });
  }
  if (mode === 'binary') {
    // 先按相距 .58 的双星和第三颗星相距 2.24 的圆轨道给出近似速度。
    const r = .29, d = 2.24;
    const outer = Math.sqrt(3 / d) / 3;
    const inner = Math.sqrt(1 / (4 * r));
    return [[-d/3-r,0,0,-outer-inner],[-d/3+r,0,0,inner-outer],[d*2/3,0,0,2*outer]];
  }
  const x = -.97000436, y = .24308753, u = .93240737, v = .86473146;
  return [[x,y,-u/2,-v/2],[-x,-y,-u/2,-v/2],[0,0,u,v]];
}

export const copyState = bodies => bodies.map(b => b.slice());
export function perturb(bodies, offset) {
  const next = copyState(bodies);
  next[0][0] += offset;
  return next;
}
export function distance(a,b) { return Math.hypot(a[0]-b[0],a[1]-b[1]); }
export function separation(a, b) { return Math.max(...a.map((p,i) => distance(p,b[i]))); }

export function energy(s) {
  let e = 0;
  for (let i = 0; i < 3; i++) {
    e += (s[i][2]**2 + s[i][3]**2) / 2;
    for (let j = 0; j < i; j++) e -= 1 / distance(s[i],s[j]);
  }
  return e;
}

function acceleration(bodies, a) {
  let near = Infinity;
  a.fill(0);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < i; j++) {
      const dx = bodies[j][0] - bodies[i][0], dy = bodies[j][1] - bodies[i][1];
      const r2 = dx*dx + dy*dy, r = Math.sqrt(r2);
      near = Math.min(near, r);
      if (r < CONTACT) return 0;
      const s = 1 / (r2*r);
      a[i*2] += dx*s; a[i*2+1] += dy*s;
      a[j*2] -= dx*s; a[j*2+1] -= dy*s;
    }
  }
  return near;
}

/** 原地推进一个采样点。返回 false 时调用者需暂停，不跨过近距离奇点。 */
export function advance(bodies, duration = SAMPLE) {
  const a = new Float64Array(6);
  let near = acceleration(bodies, a);
  while (duration > 1e-13) {
    if (!near) return false;
    const dt = Math.min(duration, MAX_STEP, .006 * near ** 1.5);
    for (let i = 0; i < 3; i++) {
      const b = bodies[i];
      b[2] += dt * a[2*i] / 2;
      b[3] += dt * a[2*i+1] / 2;
      b[0] += dt * b[2];
      b[1] += dt * b[3];
    }
    near = acceleration(bodies, a);
    if (!near) return false;
    for (let i = 0; i < 3; i++) {
      bodies[i][2] += dt * a[2*i] / 2;
      bodies[i][3] += dt * a[2*i+1] / 2;
    }
    duration -= dt;
  }
  return true;
}

// 按同一时钟推进两组状态。任一组过于接近时，丢弃未完成的采样，让原状态保持有效。
export function nextSample(original, compared = null) {
  const a=copyState(original);
  const b=compared && copyState(compared);
  return advance(a) && (!b || advance(b)) ? [a,b] : null;
}

export const LESSON = { mode:'triangle', delta:.01, times:[0,5,10] };
export function lessonMeasurements() {
  let original=initialState(LESSON.mode);
  let compared=perturb(original,LESSON.delta);
  let step=0;
  return LESSON.times.map(time=>{
    while(step<Math.round(time/SAMPLE)) {
      const sample=nextSample(original,compared);
      if(!sample) throw Error('示例轨道未能推进到指定时刻');
      [original,compared]=sample;
      step++;
    }
    return { time, distance:separation(original,compared) };
  });
}
