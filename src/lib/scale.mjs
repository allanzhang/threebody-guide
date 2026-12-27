import { C, YEAR, destinations } from './voyage.mjs';

export const lightYear = C * 1000 * YEAR;
const path = id => destinations.find(d => d.id === id);
const routeLength = id => path(id).distance * C * 1000;
const reach = 'https://www.nasa.gov/science-research/astrophysics/how-big-is-space-we-asked-a-nasa-expert-episode-61/';

// 统一使用米。每个数字只对应该站指定的一段长度，不能把电子云或星系当作有硬边界的球体。
export const scales = [
  {
    id:'proton', name:'质子', measure:'电荷均方根半径的两倍', metres:2 * 8.4075e-16, label:'约 1.68 飞米',
    link:'sophon', group:'微观世界', art:'sophon',
    body:'智子工程从一颗质子开始。人们靠散射等实验推知质子中电荷的分布。这里把测得的半径乘二，给这片没有硬边界的分布选一把尺。把质子展开、刻上电路，是小说跨出的那一步。',
    source:['NIST · 质子电荷半径','https://physics.nist.gov/cuu/pdf/JPCRD2022CODATA.pdf#page=20'],
  },
  {
    id:'atom', name:'氢原子', measure:'两个玻尔半径', metres:2 * 5.29177210544e-11, label:'约 0.106 纳米',
    link:'proton-nucleus', group:'微观世界', art:'sophon',
    body:'最简单的氢原子只比质子多了一个电子，特征尺寸却大出好几个数量级。图中的雾点表示电子可能出现的区域。即使知道原子核在哪里，也画不出一条确定的电子轨道。',
    source:['NIST · 玻尔半径','https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf#page=45'],
  },
  {
    id:'fibre', name:'纳米纤维', measure:'示例纤维的直径', metres:1e-8, label:'10 纳米',
    link:'nanofiber', group:'材料尺度', art:'canal',
    body:'选一束直径十纳米的纤维做参照。把这样的材料拉长到足以横跨运河，每一处缺陷都可能成为断点。汪淼要面对的难题，藏在极细和极长之间。这个尺寸只用于比较，书中飞刃另有设定。',
    source:['美国国家纳米技术协调办公室 · 纳米尺度','https://www.nano.gov/about-nanotechnology/'],
  },
  {
    id:'red', name:'可见红光', measure:'选取一束红光的真空波长', metres:7e-7, label:'700 纳米',
    link:'electromagnetic-spectrum', group:'光与物质', art:'sophon',
    body:'把刚才的纤维并排放七十根，才够一个这样的波长。汪淼看着照片上的倒计时，能读出数字，却看不见制造它的东西。眼睛接收的光和事情发生的尺度，中间隔着很远。',
    source:['NASA · 可见光的波段','https://science.nasa.gov/ems/09_visiblelight/'],
  },
  {
    id:'paper', name:'一张纸', measure:'普通纸张的典型厚度', metres:1e-4, label:'约 0.1 毫米',
    link:'two-dimensional-foil', group:'日常尺度', art:'foil',
    body:'把纸竖起来，从侧面看。细边几乎消失，厚度依然能容下上万个纳米。二向箔令人不安的地方，恰好是所有熟悉的薄片都还有第三个方向，小说里的那片平面却连这点余地也没留下。',
    source:['美国国家纳米技术协调办公室 · 纸张厚度','https://www.nano.gov/about-nanotechnology/just-how-small-is-nano/'],
  },
  {
    id:'hydrogen', name:'氢的电波', measure:'中性氢谱线的波长', metres:.21, label:'约 21 厘米',
    link:'spectroscopy', group:'射电天文', art:'red-coast',
    body:'宇宙中常见的氢原子会发出这种电波。星际监听首先得从天空的自然声响里辨认规律。对红岸的人来说，发现有结构的信号只是开始，还要判断那里有没有一个想被听见的世界。',
    source:['NASA · 氢的 21 厘米谱线','https://science.nasa.gov/image-article/apod-2001-january-13-a-sky-full-of-hydrogen/'],
  },
  {
    id:'probe',name:'水滴',measure:'探测器长轴',metres:3.5,label:'3.5 米',link:'droplet',group:'小说设定',art:'droplet',
    body:'三米半的探测器停在丁仪面前，他能用几步走完的距离，足以毁掉太空中的庞大阵列。把镜头向内推回原子尺度，他真正感到恐惧的，是放大之后仍看不见任何起伏的表面。',
    source:['刘慈欣《黑暗森林》 · 捕获探测器','/books/dark-forest/'],
  },
  {
    id:'fast', name:'中国天眼', measure:'FAST 主反射面口径', metres:500, label:'500 米',
    link:'radio-telescope', group:'地面工程', art:'red-coast',
    body:'贵州山谷里的 FAST 用巨大的反射面汇聚来自天外的微弱信号。借它的口径想象一座监听站的规模。红岸还有另一个任务，叶文洁必须设法让地球的声音也能走到远方。',
    source:['中国科学院国家天文台 · FAST 观测手册','https://nao.cas.cn/news/tz/202203/P020220330549333893727.pdf#page=2'],
  },
  {
    id:'earth', name:'地球', measure:'赤道直径', metres:12756000, label:'约 12,756 千米',
    link:'red-coast', group:'太阳系', art:'blue',
    body:'把中国天眼沿赤道直径首尾排开，要排两万五千多个。站在雷达峰上，叶文洁只看见脚下的一小片森林。接收她回信的人，却可以把整颗行星当成一个发信人。',
    source:['NASA · 地球和金星的赤道直径','https://science.nasa.gov/venus/venus-facts/'],
  },
  {
    id:'sun', name:'太阳', measure:'恒星直径', metres:1.4e9, label:'约 140 万千米',
    link:'solar-amplifier', group:'太阳系', art:'trisolaris', voyage:'sun',
    body:'一百多颗地球才能横跨太阳。红岸的天线远不足以承担一次星际呼叫，叶文洁把目光转向了这颗恒星。她想借用的放大作用属于小说设定，太阳的尺度却是真实的。',
    source:['NASA · 太阳的大小','https://science.nasa.gov/sun/facts/'],
  },
  {
    id:'au', name:'日地之间', measure:'一个天文单位', metres:routeLength('sun'), label:'约 1.50 亿千米',
    link:'astronomical-unit', group:'太阳系', art:'lightsail', voyage:'sun',
    body:'太阳的光要走八分多钟才抵达地球。把这段路倒过来，红岸发出的电波也要先经历同样的等待。日地距离随公转改变，天文单位则是已经固定下来的长度。',
    source:['NASA 喷气推进实验室 · 天文单位的定义','https://ssd.jpl.nasa.gov/glossary/au.html'],
  },
  {
    id:'oort',name:'奥尔特云',measure:'取太阳至内缘的一种估计',metres:5000*routeLength('sun'),label:'约 5,000 天文单位',
    link:'sophon-gap',group:'太阳系外围',art:'voyage-neptune',
    body:'内缘可能距离太阳两千至五千个天文单位。图中以五千为参照，远方稀疏的冰质小天体没有整齐的分界。蓝色空间号和万有引力号的故事，还要走到这片云以外。',
    source:['NASA · 奥尔特云内外边界','https://science.nasa.gov/solar-system/oort-cloud/facts/'],
  },
  {
    id:'trisolaris', name:'两个世界', measure:'地球到三体世界的航程', metres:routeLength('trisolaris'), label:'约 4 光年',
    link:'trisolaran-fleet', group:'小说设定', art:'trisolaris', voyage:'trisolaris',
    body:'一封信往返八年，一支按光速百分之一匀速行驶的舰队要走四百年。情报先到，人还在路上。整个面壁计划的时间窗口，就开在两种速度之间。',
    source:['刘慈欣《三体》 · 书中距离','/books/threebody/'],
  },
  {
    id:'dx3906',name:'DX3906',measure:'从太阳系到赠星的航程',metres:287*lightYear,label:'约 287 光年',
    link:'blue-planet',group:'小说设定',art:'blue',
    body:'云天明买下的星，肉眼看不见。程心和艾AA搭乘星环号，船上经过 52 小时便抵达附近。不同段落出现 286 和 287 两个近似读数，此处取后者。星际航程与星系内接近蓝星的一段分开计时。',
    source:['刘慈欣《死神永生》 · 银河纪元','/books/deaths-end/'],
  },
  {
    id:'orion',name:'猎户支臂',measure:'取太阳到银心的距离',metres:26000*lightYear,label:'约 2.6 万光年',
    link:'light-year',group:'银河系内部',art:'galaxy',
    body:'太阳住在银河系的一条支臂上。这里量的是太阳离银心有多远。把红岸和三体星系放回这片恒星的海洋，两者挤在同一个亮点里。歌者检索古老的通信记录时，看到的只是大背景里两处细小的扰动。',
    source:['NASA · 探索银河系','https://science.nasa.gov/wp-content/uploads/2023/10/Exploring_the_Milky_Way.pdf#page=46'],
  },
  {
    id:'galaxy', name:'银河系', measure:'银河系恒星盘直径', metres:1e5 * lightYear, label:'约 10 万光年',
    link:'star-fleet-civilization', group:'星系尺度', art:'galaxy', voyage:'milky-way',
    body:'把地球和三体世界之间的距离连续摆放约两万五千次，才够横穿银河系。在这张星图上，两个文明为之争夺了几个世纪的生存空间，小得连一个光点都占不满。',
    source:['NASA · 银河系有多大','https://science.nasa.gov/universe/stories/quick-reads/how-big-is-our-galaxy-the-milky-way/'],
  },
  {
    id:'andromeda', name:'仙女座星系', measure:'从地球到仙女座星系的距离', metres:routeLength('andromeda'), label:'约 250 万光年',
    link:'light-cone', group:'本星系群', art:'galaxy', voyage:'andromeda',
    body:'这里量的是两个星系间的路程。望远镜接收到的光早在人类建造第一台望远镜之前就已出发。把黑暗森林中的猜疑放到这里，一次核实要付出的代价，可能比文明本身的历史还长。',
    source:['NASA · 仙女座星系 M31',path('andromeda').source],
  },
  {
    id:'virgo',name:'室女座星系团',measure:'地球至星系团成员 M87 的距离',metres:54e6*lightYear,label:'约 5,400 万光年',
    link:'black-hole',group:'星系团',art:'web',
    body:'在室女座星系团中，巨大的椭圆星系 M87 拥有明亮的喷流。此刻我们看见的那些光出发时，地球上的人类还没有出现。哪怕一直对着同一片天空，两个文明也可能始终错过彼此。',
    source:['NASA · 哈勃望远镜观测 M87','https://science.nasa.gov/asset/hubble/radiox-rayoptical-image-of-m87/'],
  },
  {
    id:'filament',name:'宇宙网',measure:'选取一段用于比较的视野宽度',metres:300e6*lightYear,label:'3 亿光年',
    link:'dark-matter-energy',group:'大尺度结构',art:'web',
    body:'星系沿丝状结构成群分布，交汇处形成星系团，中间是广阔的空洞。这里截取三亿光年的示例视野，呈现一段可能的分布。不能用它推断小说里任一文明的具体坐标。',
    source:['NASA · 哈勃眼中的宇宙网','https://science.nasa.gov/wp-content/uploads/2024/04/nasa-hubble-focus-dark-universe-2024-apr-v2.pdf#page=30'],
  },
  {
    id:'horizon', name:'可观测宇宙', measure:'今天可观测范围的估计直径', metres:92e9 * lightYear, label:'约 920 亿光年',
    link:'mini-universe', group:'宇宙视界', art:'ecosphere',
    body:'光赶路的时候，空间也在膨胀，因此今天的距离会超过光行时间乘以光速。这个球面表示从我们这里能看到多远。至于整个宇宙有多大，连这样一把尺也量不到。故事最后，程心却要决定是否留下一颗生态球。',
    source:['NASA · 可观测宇宙和空间膨胀',reach],
  },
];

export function scientific(length) {
  const [significand, exponent] = length.toExponential(2).split('e');
  return { significand:String(Number(significand)), exponent:Number(exponent) };
}

export function ratio(length, reference) {
  const n = length / reference;
  const [unit,name] = n >= 1e8 ? [1e8,'亿'] : n >= 1e4 ? [1e4,'万'] : [1,''];
  return Number((n/unit).toPrecision(3)) + name + '倍';
}

// 将参照长度映射为 1 厘米，另一长度按同一比例换算。
export function atOneCentimeter(reference, target) {
  if (!(reference>0 && target>0 && Number.isFinite(reference) && Number.isFinite(target))) {
    throw new RangeError('参照和目标的长度须大于零');
  }
  return target/reference * .01;
}
export function formatLength(metres) {
  const units = [[lightYear,'光年'],[routeLength('sun'),'天文单位'],[1000,'千米'],
    [1,'米'],[1e-2,'厘米'],[1e-3,'毫米'],[1e-6,'微米'],[1e-9,'纳米'],[1e-15,'飞米']];
  const [unit,label] = units.find(([size])=>metres>=size) || [1,'米'];
  const value = metres/unit;
  if(value<.001 || value>=10000) return {...scientific(value), unit:label};
  return {significand:String(Number(value.toPrecision(3))), exponent:0, unit:label};
}

const exponents = scales.map(s => Math.log10(s.metres));
const min = Math.floor(exponents[0]);
const max = Math.ceil(exponents.at(-1));
export const limits = { min, max };
export const logAt = index => exponents[index];
export const logPercent = log => (log-min) / (max-min)*100;
export function nearestIndex(log) {
  let best=0;
  for(let i = 1; i < exponents.length; i++) {
    if (Math.abs(exponents[i]-log) < Math.abs(exponents[best]-log)) best=i;
  }
  return best;
}
