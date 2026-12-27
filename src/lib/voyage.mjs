// 航程均以光在真空中走完这段距离所需的秒数保存。1 儒略年 = 365.25 天。
export const C = 299792.458;
export const YEAR = 365.25 * 86400;
const au = 149597870.7/C;
export const destinations = [
  {id:'moon',name:'月球',distance:384400/C,label:'38.44 万千米',type:'地月之间',concept:'light-speed',
    story:'地球和月球还算近邻。一声问候以光速跨过这段距离，等对方答复时，最顺利也要过去两秒多。把目的地换到三体世界，你会看见这点迟疑如何变成一段人生。',source:'https://science.nasa.gov/moon/by-the-numbers/'},
  {id:'sun',name:'太阳',distance:au,label:'1 天文单位',type:'太阳系',concept:'solar-amplifier',
    story:'你现在看见的阳光，大约八分多钟前已经离开太阳。叶文洁让第一束电波沿着相反的方向飞去。借太阳的力量发声，是红岸故事里的物理想象。',source:'https://science.nasa.gov/exoplanets/what-is-a-light-year/'},
  {id:'neptune',name:'海王星',distance:30.06*au,label:'约 30 天文单位',type:'太阳系外缘',concept:'shelter-plan',
    story:'海王星是掩体计划看中的巨行星之一。这里用它的轨道半长轴近似地球到海王星的距离，忽略两颗行星随公转发生的位置变化。连光走到这里也要几个小时。',source:'https://science.nasa.gov/asset/hubble/neptune-natural-color-with-satellites/'},
  {id:'trisolaris',name:'三体星系',distance:4*YEAR,label:'约 4 光年',type:'小说设定',concept:'trisolaran-fleet',
    story:'三体第一舰队从这里驶向地球。把航速设为光速的百分之一，沿同样的距离反向飞行，你会看见四百年的倒计时。八年的通信往返，已经足够让一个人的决定改变两个世界。'},
  {id:'proxima',name:'比邻星',distance:4.25*YEAR,label:'约 4.25 光年',type:'半人马座 α',concept:'alpha-centauri',
    story:'这颗红矮星是太阳最近的恒星邻居。它与另外两颗靠得更近的恒星组成一套有层次的三星系统。现实世界中的这段距离与小说里的四光年很接近，运行方式却有明显差异。',source:'https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system/'},
  {id:'milky-way',name:'银河中心',distance:26000*YEAR,label:'约 2.6 万光年',type:'银河系',concept:'black-hole',
    story:'从太阳所在的旋臂附近望向银河中心，眼前的光已经走过约两万六千年。把速度推近光速，船舱中可以少过许多年月，出发地的人却仍然需要经历那段漫长的等待。',source:'https://science.nasa.gov/resource/milky-way-in-multiple-wavelengths/'},
  {id:'andromeda',name:'仙女座星系',distance:2500000*YEAR,label:'约 250 万光年',type:'本星系群',concept:'light-cone',
    story:'仰望仙女座星系，你接收的是约两百五十万年前发出的光。若那里有人此刻向银河系看，收到的地球消息也同样古老。星系越远，两端共享的现在就越难想象。',source:'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/'},
];
export const speeds = [0.01,0.1,0.5,0.9,0.99,0.9999,0.999999];
export const percentage=beta=>String(Number((100*beta).toFixed(4)))+'%';

export function clocks(distance,beta) {
  if (!(distance>=0 && Number.isFinite(distance) && beta>0 && beta<1)) throw new RangeError('航程或速度超出范围');
  const earth=distance/beta;
  const ship=earth*Math.sqrt((1-beta)*(1+beta));
  return {earth,ship,signal:distance,answer:distance*2};
}

export function elapsed(seconds) {
  for (const [unit,name] of [[1e8*YEAR,'亿年'],[1e4*YEAR,'万年'],[YEAR,'年'],[86400,'天'],[3600,'小时'],[60,'分'],[1,'秒'],[.001,'毫秒']]) {
    if (seconds>=unit || unit===.001 || !seconds) {
      if (!seconds) return ['0','秒'];
      const n=seconds/unit;
      return [String(+n.toFixed(n>=1000?1:n>=10?2:3)),name];
    }
  }
}
