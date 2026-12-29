// 按读者能辨认的线索组织航线。每一个场景都显式列出对应的事件，找不到时不借用相邻场景。
import {milestones} from './clocks.mjs';
export const journeys = [
  ['全程 · 八个纪元',''],
  ['初读 · 两个世界','solar-amplifier-launch listener-warning trisolaran-reply first-departure trisolaran-fleet-launch sophon-blockade three-body-game gu-zheng-operation ruins'],
  ['重读 · 威慑的代价','luo-ji-ye-wenjie ice-lake curse-broadcast curse-light dark-forest-confirmed snow-engineering oil life-switch luo-ji-deterrence handover-clock deterrence-failure broadcast-of-coordinates message-arrives'],
  ['远航 · 人类新家园','engine-choice zhang-beihai-escape cygnus dark-battle vacuum bronze-trial schneider-warning chase four-d-fragment ballot broadcast-of-coordinates galaxy-era-meeting four-worlds third-world death-lines stone'],
  ['推演 · 宇宙的边界','magic-in-constantinople sophon-eye yang-last four-d-fragment ring-graveyard puddle outer-paper singer-two-dimensional flat-earth folded-home cosmic-wars zero-path mini-universe returner-return universe-restart'],
  ['时间 · 两个十分钟','cabin handover-clock deterrence-failure hunter four-d-fragment lost-world ballot broadcast-of-coordinates australia blindness message-arrives'],
  ['解谜 · 天明的故事','hu-gift yun-tianming-chengxin seed-bag reunion lamps fairy-tales painting sailor deep-prince decode three-paths wake-ban flat-earth third-world'],
  ['游戏 · 三颗太阳','three-body-game calendar-fire mozi-model triple-sun human-computer eto-gathering great-tear game-expedition'],
  ['选择 · 谁能离开','fake-fund escape-law zhang-beihai-escape dark-battle bronze-trial shelter-era-begins star-ring-city surrender hidden-engine cheng-xin-escape four-worlds'],
  ['归途 · 四只钟','yun-tianming-chengxin ladder-plan reunion cheng-xin-escape star-voyage galaxy-era-meeting gray-planet coming-home death-lines sixteen-days stone mini-universe two-clocks bottle universe-restart'],
  ['抉择 · 章北海','tang-yard space-command-born father-hospital defeat-report zhang-beihai-future engine-choice reinforcements command-transfer zhang-beihai-escape cygnus stellar-vote dark-battle ultimate vacuum two-survivors four-worlds'],
  ['远征 · 三体文明','listener-room listener-warning listener-judgment first-departure trisolaran-fleet-launch sophon-thread sophon-eye sophon-workshop sophon-pairs sophon-blockade transparent-mind solar-jam luo-ji-deterrence old-listener cultural-mirror deterrence-failure second-armada message-arrives light-hit tea'],
  ['宇宙 · 从质子到生态球','sophon-thread sophon-eye sophon-workshop sophon-pairs sophon-blockade billiard droplet-massacre four-d-fragment ring-graveyard light-hit singer-two-dimensional flat-earth folded-home star-voyage four-worlds cosmic-wars zero-path death-lines stone mini-universe two-clocks returner-return universe-restart'],
  ['信使 · 智子工程','sophon-thread sophon-eye sophon-workshop sophon-pairs sophon-blockade negative-control wang-miao-countdown universe-flicker proton-news gu-zheng-operation insects-message'],
  ['距离 · 第一舰队',milestones.map(m=>m.id).join(' ')],
];
export const fleetRoute=journeys.length-1;
// id · 标题 · 主事件 · 海报 · 导语 · 三个可跳转镜头
export const scenes = [
  ['echo','红岸回声','solar-amplifier-launch','red-coast','发出的信号穿过四光年。只有一名监听员抢在所有人之前回答。','发射 · 1971','警告 · 约 1975','回声 · 1979'],
  ['suns','三日凌空','triple-sun','trisolaris','汪淼在地球戴上游戏头盔。两颗飞星越来越近，干涸的河床上同时出现了三个影子。','辨认飞星','第三个日出','大地炽白'],
  ['cycles','恒纪元与乱纪元','calendar-fire','observatory','沿一座孤城的天际线，看见一部比王朝更长的历法。','复苏','长夜','下一次黎明'],
  ['computer','人列计算机','human-computer','observatory','一列旗帜只有两种状态。当指令穿过所有方阵，整片平原才是一台机器。','编队','信号逐行传递','三日连珠'],
  ['rend','大撕裂与巨月','great-tear','voyage-moon','三颗飞星相继靠近。地核裂开，两块大地之间出现一条越过真空的岩浆河。','飞星不动','岩浆河','九千万年后'],
  ['departure','向未知出发','first-departure','fleet','第一舰队已经出发，来自地球的回答还在途中。','离港','驶离三日','收到距离'],
  ['sophon','智子工程','sophon-workshop','sophon','一颗质子展开成环抱行星的薄膜，电路依次在天穹上亮起。','微观尺度','薄膜覆盖天空','折回质子'],
  ['canal','古筝行动','gu-zheng-operation','canal','从运河上空跟随审判日号，注意甲板上逐渐错开的水平线。','进入河道','越过纤维','船体错位'],
  ['stair','阶梯计划','ladder-plan','lightsail','一张辐射帆沿预设航道接力加速。帆突然卷曲，探测器偏航。','展开帆面','接力加速','偏离航路'],
  ['forest','黑暗森林','curse-broadcast','ice','从广播到发光体熄灭，中间隔着多条未知的航路。没有人看清猎人的位置。','静默','坐标暴露','迟到的星光'],
  ['city','大低谷之后','tree-city','treecity','越过地表，进入巨树般的地下城市。两百年的变化，对冬眠者只有一次睁眼。','荒漠','地下天际线','树冠灯火'],
  ['fleet','末日战役','droplet-massacre','droplet','穿过密集阵列，沿水滴的折线路径回望已经失去机动空间的舰队。','联合列阵','水滴穿阵','主阵列瓦解'],
  ['battle','黑暗战役','dark-battle','fleet','五艘船在同一航线上减速。另一侧，逃出主阵列的两艘船也面临相似的计算。','两条航线','五舰交火','各余一舰'],
  ['grave','墓碑前的威慑','luo-ji-deterrence','ice','从墓碑旁升向日地空间。若维持信号中断，散布的装置将重写太阳的亮度。','心跳','装置就位','维持信号仍在'],
  ['handover','最后十分钟','deterrence-failure','handover','六个目标先后进入警戒区。交接结束后，留给地面威慑的时间迅速消失。','16:17:34','编队逼近','16:27:58'],
  ['four','四维墓地','ring-graveyard','ring','让超立方体沿第四轴旋转。内外翻转的投影旁，一座墓地还在回应。','封闭的壳','沿第四轴旋转','退去的海'],
  ['strike','三体母星的最后一道光','light-hit','voyage-trisolaris','来物撞入一颗恒星。很多年后，地球的望远镜才能看见此刻。','来物','恒星遇袭','母星失去光照秩序'],
  ['fable','无故事王国','fairy-tales','fable','一艘小船把海面分成两种纹理。旋转的伞、漂浮的泡泡和纸页藏着不同的提示。','雪浪纸','饕餮海','驶离王国'],
  ['shelter','木星背后的城市','asia-one','shelter','越过巨行星的晨昏线，沿旋转轴接近太空城。抬头，天空也是街道。','巨行星的阴影','圆筒入口','头顶的城市'],
  ['cleaner','歌者的工作台','cleaner','web','从微弱信号挑出一对曾经相互呼叫的恒星。这次申请与太阳系来物分别标年。','旧通信','行星遮挡','申请工具 · 67 年'],
  ['foil','太阳系二维化','singer-two-dimensional','foil','从侧面看一颗颗行星失去厚度，再从正面辨认曾被外壳包住的内部。','来物 · 66 年','地球展开','星系落入平面'],
  ['wake','曲率航迹与黑域','wake-ban','lightsail','沿飞船留下的弯曲光路观察低光速区如何闭合。这是对两种技术的对照演示。','加速','慢雾','闭合边界'],
  ['layers','宇宙的维度史','cosmic-wars','web','沿关一帆的叙述，观察不同维度怎样失去可供生命居住的空间。','高维投影','三维水洼','平面扩张'],
  ['miss','错过一千八百九十万年','sixteen-days','blue','同一个星系里，蓝星度过地质年代，亨特号上的人只经历十六天。','蓝星的消息','死线扩散','石上的约定'],
  ['end','宇宙尽头','universe-restart','ecosphere','把目光从逐渐暗下去的星系，移回水草之间。大宇宙的最终结局仍然未知。','群星','归还质量','余下的生命'],
];
const cuts = {
  echo:'listener-room listener-warning trisolaran-reply',
  cycles:'three-body-game mozi-model', departure:'game-expedition trisolaran-fleet-launch',
  sophon:'sophon-thread sophon-eye sophon-pairs sophon-blockade',canal:'canal-choice',stair:'sail-route seed-bag',
  forest:'curse-light dark-forest-confirmed',city:'great-ravine future-city surface',fleet:'droplet-arrival capture two-flee',
  battle:'stellar-vote ultimate vacuum bronze-quantum two-survivors',grave:'snow-engineering oil life-switch',
  handover:'handover-clock', four:'cabin four-d-fragment puddle',strike:'trisolaris-destroyed',
  fable:'painting sailor deep-prince decode', shelter:'shelter-era-begins',
  cleaner:'home-front',foil:'outer-paper paper-test flat-earth split-sky folded-home',
  wake:'star-voyage third-world',layers:'zero-path',miss:'galaxy-era-meeting gray-planet coming-home death-lines stone',
  end:'mini-universe pocket-farm two-clocks returner-return languages bottle'
};
export const sceneEvents = ([id,,key]) => [key,...(cuts[id]?.split(' ')||[])];
const shotByEvent = new Map(scenes.flatMap(shot=>sceneEvents(shot).map(key=>[key,shot])));
export const sceneFor = id=>shotByEvent.get(id);
export { observers, dossier, watch, epochs, logFor } from './signals.mjs';
