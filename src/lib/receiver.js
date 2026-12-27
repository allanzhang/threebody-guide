// 由当前观察场景调谐的宽带环境噪声。只有在访客主动打开时才创建音频上下文。
export function setupReceiver(button) {
  if (!window.AudioContext) { button.hidden = true; return; }
  let context, volume, filter, suspendTimer;
  let on = false;
  let frequency = 170;
  const start = () => {
    context = new AudioContext();
    volume = context.createGain();
    volume.gain.value = 0;
    volume.connect(context.destination);
    const noise = context.createBuffer(2, context.sampleRate * 8, context.sampleRate);
    for (let i = 0; i < 2; i++) {
      const channel = noise.getChannelData(i);
      for (let j = 0; j < channel.length; j++) channel[j] = Math.random() * 2 - 1;
    }
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    filter.Q.value = 4;
    source.connect(filter).connect(volume);
    const swell = context.createOscillator();
    swell.frequency.value = .075;
    const depth = context.createGain();
    depth.gain.value = 65;
    swell.connect(depth).connect(filter.frequency);
    source.start();
    swell.start();
  };
  const update = async () => {
    if (!context) return;
    clearTimeout(suspendTimer);
    if (on && !document.hidden) {
      await context.resume();
      if (on && !document.hidden) volume.gain.setTargetAtTime(.49, context.currentTime, .48);
    } else {
      volume.gain.setTargetAtTime(0, context.currentTime, .065);
      suspendTimer = setTimeout(() => context.suspend(), 450);
    }
  };
  button.addEventListener('click', async () => {
    try {
      if (!context) start();
      on = !on;
      await update();
      button.setAttribute('aria-pressed', String(on));
      button.title = on ? '关闭环境音' : '开启环境音';
      button.setAttribute('aria-label', button.title);
    } catch {
      on = false;
      button.setAttribute('aria-pressed','false');
      button.title = '浏览器暂时无法播放环境音';
    }
  });
  document.addEventListener('visibilitychange', update);
  document.addEventListener('scene', e => {
    frequency = [170,265,130,340,210][e.detail] ?? 170;
    if (filter) filter.frequency.setTargetAtTime(frequency, context.currentTime, .65);
  });
}
