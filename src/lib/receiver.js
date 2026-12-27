// 由当前观察场景调谐的宽带环境噪声。只有在访客主动打开时才创建音频上下文。
export function setupReceiver(button) {
  if (!window.AudioContext) { button.hidden = true; return; }
  let context, volume, filter, suspendTimer, space, air, echo;
  let channel=0,noise,current=Number(document.querySelector('[data-sky],[data-almanac]')?.dataset.eye)||0;
  // 地面电台、三体监听网、舰舱、清理岗位、田园的带宽、混响与气流节奏。
  const environments=[
    null,[206,1280,.039,.23,.105,36,1.4],[382,2540,.027,.47,.29,99,2.7],
    [107,645,.045,.09,.061,28,1.08],[144,2240,.018,.56,.034,67,3.6],[232,1730,.034,.36,.131,45,.76]
  ];
  let swell,depth;
  // 两层独立滤波的气流声。只处理噪声，不加载网络音频。
  function tune(){
    if(!context)return;
    const t=context.currentTime;
    const [low,high,level,delay,speed=.075,span=65,width=1.4]=environments[current]||[[130,680,.012,.23],[265,1600,.026,.37],[105,870,.035,.11],[310,2100,.017,.31],[185,930,.022,.49]][channel]||[170,720,.012,.23];
    const mod=.94+channel*.035;
    filter.frequency.setTargetAtTime(low*mod,t,.65);
    air.Q.setTargetAtTime(width,t,.55);
    swell.frequency.setTargetAtTime(speed,t,.74);
    depth.gain.setTargetAtTime(span,t,.6);
    air.frequency.setTargetAtTime(high,t,.3);
    space.gain.setTargetAtTime(level,t,.28);
    echo.delayTime.setTargetAtTime(delay,t,.38);
  }
  let on = false;
  let frequency = 170;
  const start = () => {
    context = new AudioContext();
    volume = context.createGain();
    volume.gain.value = 0;
    volume.connect(context.destination);
    noise = context.createBuffer(2, context.sampleRate * 8, context.sampleRate);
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
    air=context.createBiquadFilter();
    air.type='bandpass';
    air.Q.value=1.4;
    space=context.createGain();space.gain.value=.01;
    echo=context.createDelay(.6);
    source.connect(air).connect(echo).connect(space).connect(volume);
    swell = context.createOscillator();
    swell.frequency.value = .075;
    depth = context.createGain();
    depth.gain.value = 65;
    swell.connect(depth).connect(filter.frequency);
    tune();source.start();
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
  // One spatial sweep per passage. Filtered noise only, stopped and released after the transient.
  document.addEventListener('passage', ({detail})=>{
    if(!context||!on||document.hidden||context.state!=='running')return;
    const t=context.currentTime,sample=context.createBufferSource(),sweep=context.createBiquadFilter();
    const span=[2.05,.81,1.68,1.39,2.61][detail.channel]||1;
    const peak=[440,1840,1050,2420,760][detail.channel]||960;
    const gain=context.createGain();
    const pan=context.createStereoPanner?.()||context.createGain();
    sample.buffer=noise;sweep.type='lowpass';sweep.Q.value=1.7;
    sweep.frequency.setValueAtTime(94,t);
    sweep.frequency.exponentialRampToValueAtTime(peak,t+span*.18);
    sweep.frequency.exponentialRampToValueAtTime(87,t+span);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(detail.channel===2?.52:.19,t+span*.15);
    gain.gain.exponentialRampToValueAtTime(.0001,t+span);
    const direction=detail.step%2?1:-1;
    pan.pan?.setValueAtTime(direction*-.76,t);
    pan.pan?.linearRampToValueAtTime(direction*.76,t+span);
    sample.connect(sweep).connect(gain).connect(pan).connect(volume);
    sample.onended=()=>[sample,sweep,gain,pan].forEach(n=>n.disconnect());
    sample.start(t,detail.step*.51,span);
  });
  document.addEventListener('visibilitychange', update);
  document.addEventListener('scene',e=>{ if(channel!==e.detail){channel=e.detail;tune()} });
  document.addEventListener('observer',e=>{
    if(current===e.detail)return;
    current=e.detail;tune();
    if(current>0)document.dispatchEvent(new CustomEvent('passage',{detail:{channel:(current-1)%5,step:current}}));
  });
}
