import { books, characterById, characters, concepts, eventById } from './data.mjs';

// The graph groups people by role. For browsing, put each biography where its
// story is easiest to recognise, with its principal participants side by side.
const stories = [
  [1, 'origin', '叶家与红岸基地', '父亲在批斗中死去以后，叶文洁从大学校园辗转来到林区。雷达峰上的天线给了她一个向地球以外说话的机会。',
    'ye-wenjie ye-zhetai shao-lin shao-father education-minister ruan-wen ye-wenxue red-guards tang-hongjing ma-gang bai-mulin director-zhang cheng-lihua yang-weining lei-zhicheng qi-hunters da-feng'],
  [1, 'investigation', '汪淼的倒计时', '几位科学家相继自杀。受邀协助调查的汪淼，随后在自己的底片上发现了一组数字。',
    'wang-miao shi-qiang yang-dong ding-yi lin-yun neighbour-children chang-weisi shen-yufei wei-cheng sha-ruishan xu-bingbing li-yao dou-dou green-glasses professor-zhang temple-elder stanton'],
  [1, 'game', '游戏里的历法', '汪淼穿上感应服，先后用海人和哥白尼的名字进入游戏。每次登录，地上的城池和研究太阳的人都变了。',
    'copernicus king-wen wen-follower fuxi king-zhou game-confucius mozi han-emperor gregory aristotle galileo leonardo bruno burning-rider'],
  [1, 'human-computer', '从旗阵到远征', '算出三颗太阳怎样运动，能不能让人安心过完下一年？秦国的军队和现代的计算机先后接过了这道题。',
    'qin-emperor newton neumann leibniz wiener qin-guards sky-minister imperial-astronomers game-einstein game-secretary game-adviser fleet-witness'],
  [1, 'eto', '谁在等待降临', '游戏结束，玩家们在现实中碰面。他们都盼望外来文明到达，却不肯让彼此知道自己为地球设想的结局。',
    'evans evans-father pan-han raphael bomb-girl'],
  [1, 'trisolarans', '四光年外的来信', '一封来自地球的电报，落在了一个不愿看见战争的监听员手里。很快，他的上级也知道了这件事。',
    'listener listening-consul trisolar-head fleet-commander science-consul military-consul industry-consul agriculture-consul culture-consul'],

  [2, 'face', '罗辑与湖边的家', '一个刚躲过暗杀的大学教师被指定为面壁者。他请人替他找一处住处，打算先好好过自己的日子。',
    'luo-ji zhuang-yan luo-daughter bai-rong imagined-girl luo-therapist hotel-companion kent zhang-xiang'],
  [2, 'wallbreakers', '面壁者与破壁人', '智子看得见几乎一切，唯独读不出人的想法。有人被授权隐瞒计划，有人专门从行动中找出他们不肯说的话。',
    'sai tyler wallbreaker-one inoue-hiroichi rey-diaz wallbreaker-two dr-allen lab-mike william-kozmo hines yamamoto-keiko subject-104 wilson katherine garanin'],
  [2, 'neighbours', '四百年后才到的战争', '三位邻居盘算给子孙买船票。等老街坊的儿孙从冬眠中醒来，地上的房子已经很难找到了。',
    'zhang-yuanchao miao-fuquan yang-jinwen shi-xiaoming shi-family zhang-yan zhang-weiming xiao-hong garnov guo-zhengming xiong-wen ben-jonathan'],
  [2, 'outlook', '寻找来袭的舰队', '从夏延山的值班室到哈勃二号，再到远离太阳的哨站，几代观测者都在辨认星空中的一点变化。',
    'radar-major tracking-jones lin-ge harris fitzroy dr-ken robinson'],
  [2, 'support', '章北海与太空军', '海军的老搭档为一艘尚未下水的航母告别。两个世纪后，关于能否打赢的争论落到一艘飞船的指挥权上。',
    'zhang-beihai wu-yue father-zhang beihai-family space-pioneers asian-fleet-commander dongfang-yanxu levin inoue-akira'],
  [2, 'escape', '水滴与出逃的战舰', '接近水滴的人看到了什么？失去母港的战舰结成一个小社会，才发现前面的路远得出乎意料。',
    'xizi zhao-xin li-wei chu-yan lan-xi enterprise-scott'],

  [3, 'city-walls', '君士坦丁堡的围城', '1453 年，一位女子声称自己能绕开城墙和守卫。几个世纪后，深空里的两艘战舰遇到了相似的怪事。',
    'dion constantine-xi fazalan'],
  [3, 'staircase', '一颗星与阶梯计划', '病房里有人想送出一颗星。办公室里有人想送出一位乘客。程心和云天明的名字出现在两件事上。',
    'cheng-xin yun-tianming wade vadim yu-weimin komalin joanna hu-wen yun-sister yun-father doctor-zhang lao-li dr-he'],
  [3, 'trial', '青铜时代号的审判', '地球请太空中的幸存者回家。舱门一开，等着他们的却是接管军舰的士兵。法官要知道，另一艘船上的人去了哪里。',
    'scott schneider lovinsky carl-joyner fleet-judges'],
  [3, 'handover', '执剑人的交接', '谁能接替罗辑，独自看守广播开关？投票之前人们寄望于候选人的性格，交接以后才知道对手也在打量他们。',
    'ai-aa zhi-zi cao-bin bi-yunfeng antonov hopkins square-mother fraisse'],
  [3, 'chase', '两艘船的追逐', '万有引力号奉命追捕蓝色空间号。一路上有人看见消失的墙，有人遇见了本不可能进入自己舱室的陌生人。',
    'guan-yifan morovitch devin park-ui-jun zhuo-wen west hunter akihara-reiko vera ivan ike liu-xiaoming'],
  [3, 'story', '云天明的三个童话', '云天明在监视下只能给程心讲故事。无故事王国里，公主得逃过一名画师的追杀，渡海去找哥哥。',
    'dew needle long-sail deep-water ice-sand kong-ling aunt-wide story-king story-queen darkwood guangtian'],
  [3, 'refuge', '解读童话与寻找出路', '一座山、一座岛和一块香皂把人们引向不同的避难方案。几十年以后，能不能继续造光速飞船引发了一场对峙。',
    'palermo palermo-partner jason camp-teacher gao-way blair'],
  [3, 'edge', '太阳系边缘的警报', '歌者在星海里比对旧日坐标，太阳系的人追着一张小纸片。两个方向传来的日期，给这次相遇留下了疑问。',
    'ge-zhe elder vasily weiner bai-ice'],
];

const conceptNames = new Map(concepts.map(c => [c.id, c.name]));
const placed = new Set();
export const characterStories = stories.map(([volume, key, title, intro, ids]) => {
  const book = books.find(b => b.order === volume);
  const items = ids.split(' ').map(id => {
    if (!characterById.has(id) || placed.has(id)) throw Error('人物未收录或重复分组 ' + id);
    placed.add(id);
    return characterById.get(id);
  });
  return { book, key, title, intro, items };
});
const missing = characters.filter(c => !placed.has(c.id));
if (missing.length) throw Error('人物未编入故事线 ' + missing.map(c=>c.name).join('、'));

// Find people by names readers use. Ambiguous spellings should return every
// candidate here without turning an ambiguous word into an automatic link.
const otherNames = {
  'wade': ['维德'],
  'ai-aa': ['AA', '艾 AA'],
  'game-secretary': ['游戏秘书长'],
  'game-adviser': ['科学顾问'],
  'elder': ['歌者的长老'],
  'enterprise-scott': ['斯科特'],
  'carl-joyner': ['乔伊娜', '乔依娜', '卡尔·乔依娜'],
  'wallbreaker-one': ['冯·诺依曼'],
  'neighbour-children': ['楠楠', '洋洋', '咪咪'],
  'shi-family': ['史强的妻子','史强的孙女','史晓明的女儿'],
  'beihai-family': ['章北海的妻子', '章北海的女儿'],
  'qi-hunters': ['齐猎头', '齐猎头儿的妻子'],
  'imperial-astronomers': ['开普勒', '赫歇尔'],
  'lab-mike': ['洛斯阿拉莫斯的麦克'],
  'evans': ['麦克·伊文斯'],
  'schneider': ['塞巴斯蒂安·史耐德'],
  'zhang-weiming': ['张为明'],
  'fitzroy': ['菲兹罗'],
  'shao-lin': ['邵琳'],
  'constantine-xi': ['康斯坦丁十一世'],
  'hines': ['比尔·希恩斯'],
  'tyler': ['弗雷德里克·泰勒'],
  'rey-diaz': ['曼努尔·雷迪亚兹'],
  'yamamoto-keiko': ['山衫惠子'],
  'zhi-zi': ['智子小姐', '智子'],
  'listener': ['1379', '三体监听员'],
  'luo-daughter': ['庄颜的女儿'],
  'aunt-wide': ['宽姨妈'],
};

export function characterAliases(person) {
  return [person.alias, ...(otherNames[person.id] || [])].filter(Boolean);
}

export function characterKeywords(person) {
  return [
    person.who,
    ...person.events.map(id => eventById.get(id)?.title),
    ...person.concepts.map(id => conceptNames.get(id)),
  ].filter(Boolean).join(' ');
}
