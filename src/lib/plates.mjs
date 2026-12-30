// 一张图只描述一种对象。* 为档案专图，! 为宽幅剧照，~ 为已有场景，其余为百科图。
import { archives, chapters, events, pictureCaptions, pageUrl, pictureUrl, readings, books, eras, characters } from './data.mjs';
import { artwork, cinemaPicture } from './editorial.mjs';
import { stills } from './cinema/stills.mjs';
import { throughlines } from './throughlines.mjs';
import { days } from './trisolaris.mjs';
import { scales } from './scale.mjs';
import { story } from './story.mjs';

const records = new Map(archives.map(a=>[a.id,a]));
// 位置写的是对象所在的故事空间；比喻、游戏和推想不能当成星图坐标。
export const recordsById = {
  earth:['~red-coast','地球 · 太阳系','雷达峰上的天线把一颗行星的选择传到了另一个世界。'],
  trisolaris:['trisolaran-civilization','三体星系 · 母星'],
  exiles:['star-fleet-civilization','两条外逃航线'],
  galactic:['*depart','银河系 · 新家园','星舰人类的后代在行星上建起城市，太空成了连接不同家园的通道。'],
  tomb:['dark-ring','四维碎块内 · 遗迹'],
  cleaners:['singer','歌者的记述 · 位置不详'],
  zero:['returner','宇宙尺度 · 关一帆转述的设想'],
  return:['return-movement','大宇宙与小宇宙之间'],
  coast:['!echo','地球 · 中国大兴安岭'],
  three:['~trisolaris','太阳系以外 · 约四光年','三颗恒星的运动让母星难以维持稳定的季节。'],
  field:['*field','太阳系 · 天王星轨道以外','把一艘战舰看成一个点。整齐的行列缩短了水滴从一个目标飞向下一个目标的距离。'],
  cloud:['*cloud','太阳系外围 · 奥尔特云外','回望太阳只剩一个光点。两艘船已经离开地球能够及时干预的范围。'],
  'light-two':['*light-two','太阳系 · 黑洞实验太空城','光线在实验中心附近弯曲。人们试图用一颗微型黑洞研究低光速。'],
  pluto:['civilization-museum','太阳系 · 冥王星'],
  dx:['*dx','距太阳约 287 光年 · 小说星系','蓝星和灰星绕同一颗恒星运行。程心收到的礼物是这颗恒星的所有权。'],
  blue:['blue-planet','DX3906 星系 · 宜居行星'],
  gray:['*gray','DX3906 星系 · 蓝星的邻星','留意灰色地平线上方的黑线。它们悬在空间里，并非地表的沟壑。'],
  pocket:['mini-universe','独立时空 · 入口在蓝星'],
  judgment:['judgment-day','地球海域 · 驶入巴拿马运河'],
  invasion:['trisolaran-fleet','三体星系 → 太阳系'],
  selection:['natural-selection','太阳系 → 天鹅座方向'],
  bronze:['bronze-age','另一支幸存舰队 → 返回地球'],
  space:['blue-space','天鹅座方向 → 银河深处'],
  gravity:['universal-gravity','太阳系 → 奥尔特云外'],
  ring:['star-ring-ship','冥王星附近 → DX3906'],
  edge:['fringe-world','歌者的记述 · 方位未给出'],
  micro:['micro-cosmos','三体星系 · 质子的低维展开'],
  bunker:['*bunker','太阳系 · 巨行星阴影内','从居民区望出去，巨行星挡住了太阳。这里的街道建在转动的城市内壁上。'],
  sealed:['light-tomb','银河人类 · 三号世界'],
  unknown:['*unknown','DX3906 星系 · 灰星','图中把留下的痕迹想象成废墟。考察者看见的是死线，来访者是谁仍然未知。'],
  frontiers:['scientific-boundary','地球 · 学术交流圈'],
  command:['joint-command','地球 · 作战中心'],
  eto:['eto','地球 · 秘密聚会'],
  pdc:['pdc','地球 · 联合国框架下'],
  pia:['pia','行星防御理事会下属机构'],
  army:['space-command','地球 · 中国'],
  international:['fleet-international','太阳系 · 舰队辖区'],
  committee:['*committee','太阳系 · 童话解读现场','纸船、黑伞与画像放在一起，解读者要在不同故事里找出同一个物理规律。'],
  halo:['star-program','地球 → 星环城'],
  resistance:['resistance','地球 · 澳大利亚迁徙区外'],
  byzantium:['~byzantium','地球 · 1453 年','城墙能保护一座城市，却挡不住从另一个维度伸进来的手。'],
  terra:['*terra','太阳系 · 第三颗行星','从太空看，发射信号的红岸、监听宇宙的密云和人类的城市都在这颗蓝色星球上。'],
  sun:['~voyage-sun','太阳系 · 中心恒星','红岸利用太阳放大无线电波，后来水滴封锁的也是这条通信途径。'],
  solar:['*solar','银河系 · 猎户臂附近','由内向外看，地球比巨行星更靠近太阳。行星大小与间隔经过压缩。'],
  flat:['solar-system-2d','降维之后 · 原太阳系'],
  'flat-earth':['*earth-rings','二维太阳系 · 地球','海洋、岩层和地核铺成同一平面。原来被地表遮住的内部也能直接看到。'],
  ruins:['*ruins','地球 · 红岸旧址','天线已被拆走，山顶的基座和夕阳对应叶文洁最后一次回望。'],
  station:['*miyun','地球 · 北京密云','射电望远镜接收微弱的背景辐射，汪淼在这里等待一次预告过的闪烁。'],
  canal:['!canal','地球 · 连接大西洋和太平洋'],
  game:['three-body-game','游戏内 · 历史人物扮演异星文明'],
  post:['listening-post','三体星系 · 接收地球来信'],
  'three-ruins':['*three-ruins','三体星系 · 恒星遇袭后','碎岩和强光表现冲击后的母星。地球要等光走完约四光年才看见这场灾变。'],
  lake:['*lake','地球 · 面壁期间的住所','山间湖畔的房子把罗辑和外界隔开，湖水结冰后成了他推演文明关系的地方。'],
  grave:['*grave','地球 · 杨冬的墓前','蚂蚁只能摸到刻痕，人却能读懂墓碑。两个尺度的观察者共享同一块地面。'],
  mercury:['*mercury','太阳系 · 最靠近太阳的行星','画面中的岩石行星贴近太阳，雷迪亚兹的威胁正是从改变它的轨道开始。'],
  curse:['*curse','距地球约 50 光年 · 试验目标','恒星的亮光携带了过去的消息。看见它的变化时，袭击早已发生。'],
  treecity:['!city','地球 · 地表以下'],
  nh:['*nh','天鹅座方向 · 远航补给目标','章北海看中的是恒星附近的两颗巨行星。燃料决定了五艘船能飞多远。'],
  cabin:['*cabin','万有引力号内部 · 深空航线','沿舱壁布置的诊室与通道形成封闭空间，异常的来访让人开始怀疑舱壁的意义。'],
  sword:['~handover','地球 · 地下控制中心','两任执剑人在这里交接。地球和深空还有不同的广播装置。'],
  australia:['*australia','地球 · 澳大利亚','红色荒原上不断延伸的临时居所，让人看见把全球人口集中到一处意味着什么。'],
  'ring-grave':['!four','奥尔特云外 · 四维空间的残留'],
  fable:['!fable','云天明的童话 · 虚构王国'],
  hub:['*hub','太阳与地球之间 · 引力平衡区域','把视线从地球移向太阳，太空站停在两者之间。图中大小与距离不按比例。'],
  jupiter:['!shelter','太阳系 · 木星背向太阳的一侧'],
  asia:['rotating-city','巨行星背后 · 圆筒城市内部'],
  'light-one':['light-city','太阳系 · 光速研究基地'],
  'star-ring-city':['star-ring-city','太阳系 · 星环集团的太空城'],
  neptune:['*neptune','太阳系 · 海王星轨道附近','蓝色行星边缘的城市群是考察者的出发地。继续向外才是来物所在的深空。'],
  worlds:['*worlds','银河系 · 星舰人类定居地','四颗行星代表四处家园。画面把它们放在一起比较，真实距离和方向未知。'],
  third:['*third','银河人类 · 四个世界之一','一层无法向外传光的边界围住行星，表现主动建立黑域的代价。'],
  'black-dx':['*black-dx','DX3906 星系 · 死线扩散以后','黑色边界包围了蓝星和灰星。这里的光速发生了变化，已经无法按原计划离开。'],
  milky:['~voyage-milky-way','本星系群 · 太阳系与三体星系的共同家园','从整条旋臂看，两颗相距约四光年的恒星几乎重叠在一起。'],
  web:['*horizon','所有星系与小宇宙的共同背景','明亮的丝状结构连接众多星系团，暗处是更空旷的区域。'],
  tang:['*tang','地球 · 造船厂','龙门吊下是尚未下水的航空母舰。吴岳和章北海在这里告别了海军时代。'],
  ladder:['radiation-sail','从地球出发 · 第一舰队来向'],
  mantis:['*mantis','天王星轨道外 · 联合舰队前方','机械臂将水滴收进捕获舱，整艘无人船和这枚小小的探测器形成对照。'],
  ultimate:['*ultimate','天鹅座航线 · 五舰之一','沿船首望去，前后都是一起远航的同伴。率先攻击的是这艘船。'],
  enterprise:['*enterprise','天鹅座航线 · 追击舰','并列的船体用来辨认企业号。它原先奉命追回自然选择号。'],
  explorer:['*explorer','天鹅座航线 · 追击舰','细长的舰身和天线是美术想象。探空号和另外三艘追击舰共享了一个目的地。'],
  quantum:['*quantum','另一条逃生航线 · 与青铜时代号同行','两艘船从阵列中冲出。离开战场后，彼此成了唯一的补给来源。'],
  drops:['*drops','从三体星系分批抵达 · 多处战场','外形相同的探测器可以分开行动。出现在地球和深空的水滴分属不同任务。'],
  second:['second-fleet','从三体方向出发 · 光速航迹'],
  revelation:['*revelation','海王星外侧 · 联合调查','观察窗外是外太阳系。启示号与阿拉斯加号接近了薄片状来物。'],
  alaska:['*alaska','海王星外侧 · 联合调查','探照灯前的薄片小到几乎看不见，两艘调查船要弄清它为何能够穿过物体。'],
  seed:['*seed','银河系 · 歌者的工作地点','种子是载着歌者航行的载体。外形为想象，故事只让我们看到了内部的工作分工。'],
  hunter:['*hunter','DX3906 星系 · 蓝星与灰星之间','关一帆驾驶这艘小船往返两颗行星。他用一位前辈的名字为它命名。'],
  shuttle:['*shuttle','蓝星地面与轨道之间','短程穿梭机连接地表和轨道，远处的蓝色陆地与黄色海洋是辨认蓝星的线索。']
};

// 逐事件指定读者需要看到的线索和场所，不根据章节首图或纪元背景猜测。
// @ 直接复用同一对象的档案图；! 为某一幕的剧照。
const shots = `
magic-in-constantinople @byzantium 君士坦丁堡
shao-stage *stage 批斗会
ye-zhetai scientific-integrity 批斗会
silent-spring *forest 大兴安岭林场
sister-file *file 林场
red-coast-foundation @coast 雷达峰
earth-portrait cosmic-letter 红岸基地
ye-wenjie-redcoast red-coast 大兴安岭
sun-noise solar-noise 红岸接收系统
red-coast-secret *coast-desk 红岸监听室
jovian-echo solar-amplifier 木星与太阳
solar-amplifier-launch !echo 红岸到太阳
listener-room @post 三体星系
listener-warning do-not-answer 三体监听站
listener-judgment trisolaran-civilization 三体世界
trisolaran-reply *reply-switch 红岸监听室
second-log cosmic-letter 红岸记录
red-coast-cliff *cliff 雷达峰
village-blood village 齐家屯
first-departure !departure 三体星系外
family-return *home 地球
no-remorse *file 地球
evans-forest *birds 伊文斯的林地
trisolaran-fleet-launch @invasion 三体到太阳系
species-line pan-species 伊文斯的林地
second-red-coast @judgment 地球海域
sophon-thread *unfold 三体母星上空
sophon-eye *sky-eye 三体母星上空
sophon-workshop !sophon 三体母星上空
sophon-pairs quantum-entanglement 地球与三体
sophon-blockade sophon 地球实验室
transparent-mind *wolf 地球与三体的通信
life-option cosmic-evolution 地球模拟实验
yang-last @terra 模型中的地球
scientists-deaths scientific-boundary 地球
ant @grave 杨冬墓前
luo-ji-ye-wenjie cosmic-sociology 杨冬墓前
war-room *briefing 作战中心
billiard *billiard 丁仪家
negative-control *negative 汪淼的暗房
wang-miao-countdown ghost-countdown 汪淼的视野
temporary-stop nanomaterials 纳米实验室
three-body-game @game 三体游戏
calendar-fire !cycles 三体游戏
family-visit *home 叶文洁家
station-check @station 北京密云
universe-flicker universe-flicker 地球观测端
police-hypothesis *police 地球
mozi-model *model 三体游戏
triple-sun !suns 三体游戏
temple *temple 寺院
wei-calculation three-body-problem 魏成的研究
shen-death salvation-faction 魏成家
human-computer !computer 三体游戏
eto-gathering @eto 地球
great-tear !rend 三体游戏
game-expedition !departure 三体游戏
three-branches arrival-faction 地球三体组织
eto-judgment *hall 组织会场
eto-fall *assembly 组织会场
radioactive *hall 组织会场
proton-news proton-nucleus 地球实验室
canal-choice gu-zheng-operation 作战中心
gu-zheng-operation @canal 巴拿马运河
insects-message sophon-link 地球与三体
locusts *locusts 地球麦田
ruins @ruins 雷达峰
crisis-era-begins @terra 地球
pia @pia 战略情报局
star-market star-program 地球
tang-yard @tang 地球造船厂
space-command-born @army 地球
father-hospital *hospital 医院
defeat-report defeatism 太空军
fake-fund escape-fund 地球
escape-law exodus-thought 地球
luo-ji-car-crash *crash 街头
novelist imaginary-person 罗辑的想象
face-wall-plan-launch face-wall-plan 联合国
pdc-limits pdc 联合国
luo-ji-facewall face-wall-plan 联合国
shot wall-breaker 会场外
wall-breakers wall-breaker 地球三体组织
ball-plan quantum-fleet 泰勒的计划
luo-ji-idyll @lake 湖边
shi-sleep hibernation 冬眠中心
wake hubble-dust 星际尘埃带
hospital life-choice 医院
hu-gift *hospital 医院
yun-tianming-chengxin @dx 地球望向DX3906
sail-route ladder-plan 星际航线
brain-cargo *seeds-case 阶梯探测器
interruption life-choice 医院
oath *oath 战略情报局
seed-bag seeds 探测器内
ladder-plan !stair 深空
zhang-beihai-future reinforcement-future 太空军
tyler-secret quantum-fleet 泰勒的计划
tyler-lake @lake 湖边
family-sleep *cabins 冬眠中心
ice-lake ~ice 冰湖
curse-broadcast *coordinates 地球到187J3X1
flu gene-missile 地球
elevator space-elevator 地球轨道
engine-choice *orbit 地球轨道
reinforcements *cabins 冬眠中心
poison-water *water 信念中心
thought-stamp thought-stamp 信念中心
faith-office defeatism 信念中心
mercury @mercury 太阳系内侧
cradle cradle 雷迪亚兹的计划
great-ravine great-ravine 地球
curse-light light-cone 地球观测端
future-city !city 地球地下
tree-city underground-city 地球地下
abolish fleet-international 地球与太空
hines-sign thought-stamp 地球
reunion-shi ~treecity 地球地下
killer killer-code 地球地下
surface *ground 地球地表
command-transfer @selection 自然选择号
zhang-beihai-escape natural-selection 太阳系外逃航线
cygnus @nh 天鹅座方向
droplet-arrival droplet 天王星轨道外
capture capture 螳螂号
droplet-massacre !fleet 联合舰队阵列
two-flee deep-sea-state 联合舰队
stellar-vote *council 天鹅座航线
dark-battle dark-battle 两条外逃航线
ultimate @ultimate 天鹅座航线
vacuum !battle 天鹅座航线 · 战后
bronze-quantum @quantum 另一条航线
two-survivors *intercept 两条外逃航线
solar-jam ~voyage-sun 太阳附近
dark-forest-confirmed @curse 地球观测端
snow-engineering snow-project 日地空间
oil dust-code 日地空间
life-switch *switch 地球
luo-ji-deterrence !grave 杨冬墓前
deterrence-era-peace *peace 地球与三体
old-listener *after-peace 地球与三体
deterrence-grid gravity-broadcast 太阳系
bronze-home @bronze 返航途中
bronze-trial fleet-law 地球
schneider-warning *warning 地球向深空
chase *intercept 奥尔特云外
cultural-mirror *echoes 地球
cheng-xin-awake hibernation 地球
wade-shot sword-holder 地球
candidates deterrence-game 地球
sword-election sword-holder 地球
cabin @cabin 万有引力号
handover-clock @sword 威慑控制中心
deterrence-failure !handover 地球
hunter anti-sword 万有引力号
four-d-fragment four-d-fragment 奥尔特云外
lost-world deterrence-game 地球
ballot *ballot 两舰之间
broadcast-of-coordinates @gravity 奥尔特云外
ring-graveyard !four 四维碎块
puddle *blue-water 四维墓地
second-armada *pursuit 星际航线
australia @australia 地球
fraisse *fraisse 澳大利亚
resistance @resistance 迁徙区外
blindness *blind 澳大利亚
message-arrives *cheers 地球接收端
light-hit !strike 三体星系
trisolaris-destroyed trisolaris-destroyed 地球观测端
sight *dawn 澳大利亚
tea *tea 地球
safe-message safety-notice 太阳系
reunion *lamps 受监视的通信
lamps coded-tales 受监视的通信
fairy-tales !fable 云天明的童话
painting snow-paper 无故事王国
sailor soap-boat 饕餮海
deep-prince fixed-prince 无故事王国
decode @committee 童话解读委员会
three-paths black-domain-plan 太阳系
warning-post sentinel 太阳系外围
wake-ban !wake 太阳系外
lagrange-farewell @hub 地日之间
shelter-era-begins shelter-plan 巨行星背后
light-one @light-one 光速一号
asia-one @asia 亚洲一号
light-two @light-two 光速二号
collider solar-accelerator 太阳附近
star-ring-city @star-ring-city 星环城
surrender antimatter-annihilation 星环城
hidden-engine @ring 星环集团
outer-paper outer-paper 太阳系外围
paper-test foil-field 启示号与阿拉斯加号
singer-two-dimensional dimensional-reduction 太阳系外围
cleaner !cleaner 歌者的种子
home-front fringe-world 歌者的记述
wake-ring sentinel 太阳系预警系统
roji-final-stand @pluto 冥王星
flat-earth @flat-earth 从外太阳系回望
split-sky world-layers 星环号
cheng-xin-escape star-ring-ship 冥王星附近
folded-home *flat-earth 太阳系
star-voyage time-dilation 星环号
galaxy-era-meeting @blue 蓝星
four-worlds @worlds 银河系
third-world @third 银河系
cosmic-wars !layers 关一帆的回顾
zero-path return-to-zero 归零者的设想
gray-planet @gray 灰星
coming-home *glimpse 灰星附近
death-lines death-line 亨特号返航途中
sixteen-days !miss 亨特号与蓝星
stone *stone 蓝星
mini-universe mini-universe 647号小宇宙
pocket-farm pocket-geometry 647号小宇宙
two-clocks *hourglasses 小宇宙内外
returner-return return-movement 大宇宙向小宇宙
languages return-movement 广播接收端
bottle memory-bottle 647号小宇宙
universe-restart !end 647号小宇宙
`.trim().split('\n').map(row=>row.split(' '));

export const eventFocus = new Map(shots.map(([id,ref,where])=>[id,{ref,where}]));

const notes = {
  'flat-earth':'从星环号回望，太阳与行星正相继落入平面。图中压缩了天体间的距离。',
  'earth-rings':'从金色的地核向外看，岩层、陆地和冰晶铺在同一平面。位置和颜色用于说明小说中的展开方式。',
  briefing:'名单上的科学家接连离世。军方和警方希望汪淼查出他们之间的联系。',
  miyun:'密云的射电天线接收来自天空的电波。这一晚，汪淼想看看多处观测记录会不会同时变化。',
  'reply-switch':'八年前发出的信有了回应。叶文洁只需按下开关，就能选择是否再次暴露地球。',
  assembly:'大门打开，警方进入地球三体组织的聚会大厅。一场审讯将把故事带回到红岸。',
  coordinates:'罗辑借太阳向宇宙广播一颗恒星的位置。亮弧表示带有编码的电波，星体的大小和距离是示意。',
  council:'五艘战舰隔空开会。舰队主力已被摧毁，原本追赶自然选择号的四艘船也要为远航做打算。',
  'after-peace':'再一次望向星空，罗辑终于有机会与最初警告地球的那位监听员交谈。',
  cheers:'消息传到澳大利亚的聚居地。人们比发出广播的船员晚了很久，才知道深空中发生了什么。',
  stage:'一个人站在高台上，家人和人群都在台下。叶文洁对人类失去信任，从这里开始。',
  forest:'被砍倒的树林和一本讲环境破坏的书，改变了叶文洁对技术进步的看法。',
  file:'同一份材料，签名的人和被指认的人承担了完全不同的后果。',
  'coast-desk':'接收机、磁带和打印纸保存了星际通话。值班的人先于整个世界看到了信号。',
  cliff:'从崖顶通往山下的绳索，牵系着两条性命。',
  birds:'伊文斯为鸟群栽种树林。人类和其他物种的利益发生冲突时，他选择了后者。',
  wolf:'故事里的狼能用谎话让人开门。这种说一套、想另一套的本领让三体人吃惊。',
  billiard:'把整张球桌搬走再击一杆。只要初始条件一样，物理规律就该给出同样的结果。',
  negative:'底片能留下镜头前的东西。换人按快门，正是为了排除相机本身的毛病。',
  home:'客厅里普通的生活场景，和山上那座监听站隔了几十年。',
  police:'把每一次异常发生的时间放在一起，史强换了个方向查案。',
  model:'把天穹想成一座精密机器，墨子试着从机械运动中找出日出的规律。',
  temple:'三颗小球在想象中互相吸引。魏成用这个画面开始思考三体问题。',
  hall:'聚会把分散的玩家带到同一处，也让组织内部的分歧暴露出来。',
  locusts:'麦穗上的蝗虫看起来很弱小，人类拥有压倒性的技术优势，却始终没能彻底消灭它们。',
  hospital:'病床边的决定，后来改变了遥远太空中的航程。',
  crash:'一场看似普通的车祸，让罗辑成为案件的关键。',
  'sky-eye':'第二次展开时，几何体先组成眼睛，随后才聚成一面把阳光对准地面的镜子。',
  water:'桌上只是一杯水。能否说服自己喝下去，是检验信念能否被改写的办法。',
  switch:'贴在身上的装置把生命体征转成信号。心跳停止，维持现状的命令也会中断。',
  warning:'一条发往深空的警告，改变了另一艘船的航向。',
  peace:'窗外是地球的地下树城，屏幕里是三颗太阳。遥远世界的影像进入了普通人的客厅。',
  tea:'茶席上允许提出问题。对方愿意回答到哪一步，决定了人类能带走多少信息。',
  lamps:'屏幕上方的灯代表监视者。两个人必须在谈话被切断前传递信息。',
  fraisse:'临时搭起的屋檐给远道而来的人提供了一点生活空间。',
  stone:'从剖面看，四行残字埋在地下二三十米。岩层下沉，反而让这些刻痕躲过了风化。',
  'seeds-case':'对照封闭的载荷容器与一小包种子，看看深空探测器能留出多少空间。',
  orbit:'在地球轨道上，一次推进技术的选择会影响几代战舰。',
  cabins:'一排排冬眠舱把这一代人的经验带到未来。外面的时间没有停止。',
  intercept:'前后两船之间有一段距离，从地球发出的命令还要走更远。',
  'blue-water':'一小团装有鱼的水，成了理解四维空间为何正在消失的比喻。',
  pursuit:'在星际尘埃中，第二舰队留下的光速航迹与第一舰队不同。',
  unfold:'第一次低维展开只得到细丝，连一块能铺电路的表面都没有。',
  hourglasses:'两只钟分别代表门内和门外，表盘读数只作示意，两边没有固定换算比例。',
  ground:'地表的荒地和地下的繁华同时存在，幸存者记得城市转入地下的代价。',
  oath:'隔着桌子，候选人被要求作出承诺。送他离开地球，意味着今后很难再约束他。',
  ballot:'关一帆按下悬浮的红色按钮，成了万有引力号上第一个赞成广播的人。',
  blind:'画面渐白，拥挤的人群还留在原地。程心从此只能听见身边的动静。',
  dawn:'从临时住所向外看，微弱的光又有了轮廓。',
  echoes:'地球人从音乐和影像中看到一个亲近的世界，文化也影响了他们对危险的判断。',
  glimpse:'从灰星附近回望蓝星，重逢似乎只隔着一段短途飞行。',
  arrival:'初来时的蓝色植被已换成紫色，雪山上的白色也消失了。淡黄色的海洋依然在。'
};
export function plate(ref) {
  if(ref.startsWith('@'))return archivePlate(ref.slice(1));
  const key=ref.slice(1);
  if(ref.startsWith('!'))return {src:cinemaPicture(key),thumb:cinemaPicture(key,true),caption:stills[key][1]};
  if(ref.startsWith('~'))return {src:artwork(key),thumb:pageUrl('/plates/small/view-'+key+'.webp')};
  if(ref.startsWith('*'))return {src:pageUrl('/plates/'+key+'.webp'),thumb:pageUrl('/plates/small/'+key+'.webp'),caption:notes[key]};
  if(!pictureCaptions[ref])throw Error('未编目插图 '+ref);
  return {src:pictureUrl(ref),thumb:pictureUrl(ref,true),caption:pictureCaptions[ref]};
}
export function archivePlate(id) {
  const [ref,where,description]=recordsById[id];
  const image=plate(ref);
  return {...image,caption:description||image.caption,where,name:records.get(id).name};
}
export function eventPlate(id) {
  const {ref,where}=eventFocus.get(id);
  const image=plate(ref);
  return {...image,where,caption:image.caption||({'~ice':'冰层把罗辑和外界隔开。他开始想象两个互不相识的文明。','~treecity':'罗辑醒来时，城市已搬到地面以下。','~voyage-sun':'水滴守在太阳附近，持续干扰地球向外发送的信号。'})[ref]};
}
// 分卷读者按照书中的揭示顺序看图，不能把跨卷事件的结果提前画出来。
const chapterArt={
  1:'*briefing',3:'*negative',5:'*home',7:'*stage',8:'*forest',9:'@coast',13:'solar-noise',
  16:'!suns',17:'*temple',22:'*hall',23:'solar-amplifier',24:'*reply-switch',25:'*assembly',26:'*cliff',27:'village',28:'*birds',
  31:'proton-nucleus',34:'!sophon',35:'*locusts',38:'@tang',41:'pdc',44:'wall-breaker',45:'~ice',46:'*coordinates',
  47:'space-elevator',51:'thought-stamp',52:'*ground',54:'droplet',55:'!fleet',56:'*council',
  57:'!battle',58:'@curse',60:'!grave',61:'*after-peace',64:'star-program',65:'ladder-plan',66:'radiation-sail',
  69:'sword-holder',70:'@cabin',71:'@sword',72:'!handover',73:'deterrence-game',75:'*fraisse',76:'@gravity',77:'*cheers',
  78:'!four',79:'!strike',80:'*tea',81:'*lamps',82:'!fable',83:'shelter-plan',84:'@hub',85:'@asia',
  86:'@light-two',87:'@star-ring-city',88:'!cleaner',89:'sentinel',90:'two-dimensional-foil',
  91:'@pluto',92:'@flat-earth',93:'@blue',94:'*arrival',95:'ecosphere'
};
export const partPlate=i=>chapterArt[+i+1]?plate(chapterArt[+i+1]):eventPlate(chapters[i].events[0]);
export const thumbFor=(kind,id)=>{
  if(kind==='page'){
    const ref={story:'!echo',timeline:'!handover',trisolaris:'!suns',network:'suspect-chain',epochs:'!miss',log:'memory-bottle',cipher:'!fable',sunlight:'dust-code',minutes:'@sword',cosmos:'@milky',reader:'*billiard',lab:'sophon',archives:'@solar',concepts:'two-dimensional-foil',simulation:'three-body-problem',voyage:'@ring',scale:'scale-bias',graph:'@web'}[id];
    return ref&&plate(ref).thumb;
  }
  if(kind==='question')return eventPlate(throughlines.find(l=>l.key===id).ids[0]).thumb;
  if(kind==='day')return eventPlate(days.find(d=>d.id===id).event).thumb;
  if(kind==='scale')return plate(({proton:'proton-nucleus',earth:'@terra',sun:'@sun',oort:'@cloud',trisolaris:'@three',dx3906:'@dx',orion:'@milky',galaxy:'@milky',andromeda:'~voyage-andromeda',filament:'@web',horizon:'~web'})[id]||scales.find(s=>s.id===id).link).thumb;
  if(kind==='character'){
    const person=characters.find(c=>c.id===id);
    if(person.portrait)return pageUrl(person.portrait);
    return person.emblem?plate('~'+person.emblem).thumb:pageUrl('/plates/portraits/'+id+'.webp');
  }
  if(kind==='concept')return pictureUrl(id,true);
  if(kind==='scene')return cinemaPicture(id,true);
  if(kind==='event')return eventPlate(id).thumb;
  if(kind==='part')return partPlate(id).thumb;
  if(kind==='reading')return plate('~'+readings.find(r=>r.id===id).art).thumb;
  if(kind==='book'||kind==='era')return plate('~'+(kind==='book'?books:eras).find(r=>r.id===id).art).thumb;
  if(kind==='story')return pictureUrl(story.find(s=>s.id===id).picture,true);
  if(['place','civilization','organization','ship'].includes(kind))return archivePlate(id).thumb;
};
