// 对时只对照端点。已知读数和叙事切口分开，避免从影片进度反算书中不存在的中间时刻。
const year=365.25*86400,day=86400;
export const intervals=[
 {id:'echo',name:'红岸回声',scene:'echo',art:'red-coast',title:'八年，才听见一句回答',event:'trisolaran-reply',eye:1,
  pair:[['发射到监听','约 4','年',4*year],['发射到红岸收信','约 8','年',8*year]],
  lead:'1971 年，那束电波离开太阳。它穿过四光年的黑暗时，没有人知道另一端已经有人值夜。',
  verdict:'地球收到警告时，听见的是约四年前的选择。',
  note:'两只钟都从第一次发射起算。约四年是一段光程，约八年是警告抵达红岸的累计等待。下一次地球回信仍要再走一程。',
  cuts:[[0,'发射'],[.49,'监听'],[1,'收信']]},
 {id:'sleep',name:'冬眠苏醒',scene:'city',art:'treecity',title:'再睁眼，城市生在地下',event:'future-city',eye:1,
  pair:[['罗辑的主观感受','一瞬','',null],['地球社会','近 2','个世纪',null]],
  lead:'他闭眼时，人类还在为末日动员。醒来后，地表成了荒漠，地下长出了枝繁叶茂的城市。',
  verdict:'失去的是一代又一代人亲身经历的历史。',
  note:'冬眠者的“一瞬”是主观叙述，身体与地球仍在同一段历史里。大低谷、政策转向和地下城市都发生在这段空白中。',
  cuts:[[0,'地表'],[.51,'下潜'],[.98,'苏醒']]},
 {id:'handover',name:'两地十分钟',scene:'handover',art:'handover',title:'同一秒，两片战场',event:'deterrence-failure',eye:3,
  pair:[['地球 · 威慑中心','624','秒',624],['深空 · 两舰','624','秒',624]],
  lead:'16:17:34 到 16:27:58。地面的人看着警报接连响起，另一组人却在寻找一条穿过封闭空间的路。',
  verdict:'相同的标题给了读者两次机会，当事人只有一次。',
  note:'同一段叙事时间被写了两次，两地没有共享全部情报。表决、引力波发射和地球收到消息另有先后。',
  cuts:[[0,'16:17:34'],[.56,'编队逼近'],[.86,'接连失联'],[1,'16:27:58']]},
 {id:'voyage',name:'星环远航',scene:'wake',art:'lightsail',title:'两昼夜，跨过近三个世纪',event:'star-voyage',eye:5,
  pair:[['星环号 · 星际段','52','小时',52*3600],['航程外部','约 287','年',287*year]],
  lead:'冥王星在背后化为平面。星环号前方是许多年前，云天明送给程心的那颗星。',
  verdict:'抵达目标恒星附近，离登陆仍有一段路。',
  note:'目标距太阳约 286 至 287 光年，外部历时用近光速估算。52 小时仅指星际段。星系内另有约 60 天文单位的进近，用了 8 天。这里借曲率航迹示意航行，不把黑域闭合视作这趟飞行的结果。',
  cuts:[[.02,'离开'],[.205,'航迹'],[.414,'星际段']]},
 {id:'blue',name:'重返蓝星',scene:'miss',art:'blue',title:'十六天，错过一生',event:'stone',eye:5,
  pair:[['亨特号 · 船钟','16','天',16*day],['蓝星 · 岩样测年','18,903,729','年',18903729*year]],
  lead:'海还是淡黄色的。白雪消失了，蓝色的大陆变成紫色。等飞船降落，树林向两边让开。',
  verdict:'把地面的一千八百多万年缩成一天，船上十六天只占约 0.2 毫秒。',
  note:'神经元计算机恢复后先读到船钟。十份岩样测年平均值的误差约 0.4%。2687 年加上这段历时，得到年表里 647 号宇宙的起点。图中比例只对照两个端点。',
  cuts:[[.063,'蓝色陆地'],[.432,'死线扩散'],[.633,'雪线消失'],[.811,'紫树让路'],[1,'地下残刻']]},
 {id:'pocket',name:'时间之外',scene:'end',art:'ecosphere',title:'田里的日子，门外的亿年',event:'two-clocks',eye:5,
  pair:[['647 号宇宙','按季','耕种',null],['门外 · 智子后来的估计','上百亿','年',null]],
  lead:'沿田埂走，能走回刚才的地方。田里有下一季，门外的世界还有没有下一个宇宙？',
  verdict:'这里没有可用来校准大宇宙的时钟。',
  note:'前一章题头约 170 亿年是当时大宇宙的年龄。这里的“上百亿年”是智子对后来外界历时的估计。书中没有写出固定倍速，也没有确认宇宙是否重启。',
  cuts:[[0,'大宇宙'],[.54,'田园'],[.72,'归还'],[1,'生态球']]}
];
export function compareDurations(pair,logarithmic=true){
 const [a,b]=pair.map(row=>row[3]);
 if(!(a>0&&b>0))return null;
 const ratio=b/a;
 const f=x=>logarithmic?Math.log10(1+x):x;
 return {ratio,fraction:f(a)/f(b)};
}
export const lanes=[
 ['地球社会',1,[
  ['红岸','太阳放大','solar-amplifier-launch'],['危机','争取发展时间','face-wall-plan-launch'],['大低谷后','迁入地下','future-city'],['威慑','墓碑前停战','luo-ji-deterrence'],['交接','失去发射站','deterrence-failure'],['广播','收到信号','message-arrives'],['掩体','太空城','asia-one'],['太阳系终局','家园二维化','folded-home']]],
 ['三体世界',2,[
  ['监听','仅知方向','listener-warning'],['远征','修正航向','trisolaran-fleet-launch'],['技术封锁','智子抵达','sophon-blockade'],['对峙','水滴穿阵','droplet-massacre'],['威慑','文化交流','cultural-mirror'],['交接','夺取发射权','deterrence-failure'],['广播','舰队转向','message-arrives'],['母星终局','舰队仍在','light-hit']]],
 ['星舰人类',3,[
  ['离开','自然选择号','zhang-beihai-escape'],['内战','两条航线','two-survivors'],['追捕','万有引力号','chase'],['危机','四维入口','four-d-fragment'],['广播','两舰共同体','broadcast-of-coordinates'],['遗址','水洼消退','puddle'],['银河','四个世界','four-worlds'],['远征','灰星调查','gray-planet']]],
 ['清理岗位',4,[
  ['历史回溯','寻找早期波形','solar-amplifier-launch'],['旧信号','交叉比对','trisolaran-reply'],['远程观测','核对广播','broadcast-of-coordinates'],['已知结果','恒星失去光照','trisolaris-destroyed'],['掩体 67 年','评估遮挡','cleaner'],['母世界','另一场战争','home-front']]],
 ['远航幸存者',5,[
  ['冥王星','登上星环号','cheng-xin-escape'],['星际','曲率推进','star-voyage'],['蓝星','跨支系相遇','galaxy-era-meeting'],['灰星','发现死线','gray-planet'],['亨特号','控制恢复','sixteen-days'],['千万年后','读到留言','stone'],['647 号','独立时间','mini-universe'],['广播','回应归还','returner-return']]]
];
