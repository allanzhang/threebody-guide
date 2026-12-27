// 对照表中明确的节点才有公元读数。危机开端写为 201X，避免由纪元号倒推出一个确切年份。
// 出现年代与制度年代交叠时保留两个名称，不把“银河纪元 409 年”硬换算为公元年份。
export const calendar=[
 ['magic-in-constantinople',1453,'君士坦丁堡'],
 ['ye-zhetai',1967,'叶文洁的青年时代'],
 ['solar-amplifier-launch',1971,'首次发射'],
 ['listener-warning',1975,'约四年后 · 监听端'],
 ['trisolaran-reply',1979,'约八年后 · 红岸'],
 ['trisolaran-fleet-launch',1983,'约十二年后 · 第二次抵达'],
 ['luo-ji-deterrence',2208,'危机结束 · 威慑开端'],
 ['handover-clock',2270,'威慑终年 · 权限交接'],
 ['message-arrives',2272,'广播纪元开端'],
 ['shelter-era-begins',2333,'掩体纪元开端'],
 ['folded-home',2400,'太阳系的终点'],
 ['death-lines',2687,'DX3906 黑域开端'],
 ['mini-universe',18906416,'647 号宇宙时间线开启'],
];
// 双曲正弦的反函数在近代近似线性，在深时近似对数，公元归一进度可逆。
const origin=calendar[0][1], span=calendar.at(-1)[1]-origin;
const stretch=Math.asinh(span/110);
export const dateRatio=year=>Math.asinh((year-origin)/110)/stretch;
export const ratioYear=t=>origin+110*Math.sinh(Math.max(0,Math.min(1,t))*stretch);
export const nearestDate=(date,anchors=calendar)=>anchors.reduce((a,b)=>Math.abs(date-b[1])<Math.abs(date-a[1])?b:a);
export const pulses=[
 ['solar-amplifier-launch','地球 · 发射','0 年','发射时不能假定有接收者。'],
 ['listener-warning','三体 · 警告','约 4 年','一程光时。地球此刻仍未收到回信。'],
 ['trisolaran-reply','地球 · 回答','约 8 年','从首次发射到回信的等待。'],
 ['trisolaran-fleet-launch','三体 · 定位','约 12 年','飞船已在路上，至此才获得进一步定位。'],
 ['wake','旧光 · 第一舰队','迟到的影像','观测记录是光离开尘埃时的舰队。'],
 ['curse-broadcast','187J3X1 · 发出','约 50 光年','广播、未知打击和回传的光是三段不同旅程。'],
 ['curse-light','187J3X1 · 看见','约 50 年光程','从目标到地球的一段，发起者未知。'],
 ['handover-clock','地面 · 交接','16:00—16:17','最后一次值守与权限移交。'],
 ['deterrence-failure','地面 · 设施','624 秒','16:17:34 至 16:27:58。与深空行动对读。'],
 ['four-d-fragment','深空 · 舱内','同一段 624 秒','重复的标题标出两地同时发生的危机。'],
 ['broadcast-of-coordinates','两舰 · 表决之后','发射端','引力波播出。此刻不能从地球确认。'],
 ['message-arrives','地球 · 收到','接收端','威慑后至广播纪元，信号迟于发射到达。'],
 ['light-hit','三体 · 当地','恒星遭袭','地球仍在接收先前的星光。'],
 ['trisolaris-destroyed','地球 · 天文确认','约 4 年光程','对方母星的最后影像终于到达。'],
 ['outer-paper','外太阳系 · 来物','掩体 66 年','先记录到纸片。没有关联发射者的唯一标识。'],
 ['cleaner','清理岗位 · 申请','掩体 67 年','该次操作比上一条记录晚，不能据此认定来源。']
];
export const voyage=[
 ['cheng-xin-escape','星环号 · 冥王星','起航','选定 DX3906。星际段将使用曲率驱动。'],
 ['star-voyage','星环号 · 星际段','52 小时','跨越二百八十余光年。外部时间约为三个世纪。'],
 ['galaxy-era-meeting','星环号 · 星系内','另加 8 天','约 60 天文单位，改用亚光速接近蓝星。'],
 ['gray-planet','亨特号 · 去程','4 天','换船前往同一星系中的灰星。'],
 ['death-lines','亨特号 · 返程','控制中断','死线扩散。原来的航程估计不再适用。'],
 ['sixteen-days','亨特号 · 船钟','16 天','恢复控制后获知的船内时间。'],
 ['stone','蓝星地面 · 测年','18,903,729 年','十份岩样测年平均，误差约 0.4%。这段历时不能直接套用匀速航行公式。'],
 ['two-clocks','647 号宇宙','独立计时','小宇宙中的日常与大宇宙的演化各有时间尺度。']
];
export const clockModes=['事件顺序','公元纪年','信号光程','船内时间'];
export const tracks=[[],calendar,pulses,voyage];
export function readingsFor(ev,mode=0){
 const id=ev.id, row=tracks[mode]?.find(s=>s[0]===id);
 if(mode===1&&row)return ['年代锚点',row[1].toLocaleString('en-US')+' 年',row[2]];
 if(row)return row.slice(1);
 const other=[...pulses,...voyage].find(s=>s[0]===id);
 if(other)return other.slice(1);
 const year=calendar.find(s=>s[0]===id);
 return year?['公元纪年',year[1].toLocaleString('en-US')+' 年',year[2]]:null;
}
// 两条同时成立的纪年，并不都从地球的某个年份开始。
export const calendars=[
 ['危机纪元','201X — 2208','人类开始为远征做准备。原书没有在对照表中写死开端年份。','crisis-era-begins'],
 ['威慑纪元','2208 — 2270','威慑延续到第 62 年的交接。','handover-clock'],
 ['威慑后','2270 — 2272','地面失去威慑，深空的消息尚在途中。','lost-world'],
 ['广播纪元','2272 — 2332','太阳系评估坐标暴露后的出路。','three-paths'],
 ['银河纪元','2273 — 未知','星舰分支独立计时，与广播、掩体纪元交叠。','four-worlds'],
 ['掩体纪元','2333 — 2400','太阳系人口大规模迁往巨行星背后。','asia-one'],
 ['DX3906 黑域','2687 — 18906416','船钟、地面测年与宇宙年龄分别记录。','death-lines'],
 ['647 号宇宙','18906416 年起','这里有独立的时钟。“约 170 亿年”指大宇宙年龄。','mini-universe']
];

// 《黑暗森林》各段标题的剩余航程。取用标题的精度，未知时段不按匀速插补。
export const milestones=[
  [3,4.21,'tang-yard','唐号尚未下水'],
  [8,4.20,'ice-lake','冰湖上的设想'],
  [12,4.18,'elevator','乘天梯升空'],
  [20,4.15,'mercury','水星与太阳'],
  [205,2.10,'droplet-massacre','水滴已经到达'],
  [208,2.07,'life-switch','墓碑前的信号']
].map(([year,remaining,id,name])=>({year,remaining,id,name}));
export function invasionAt(event){
 const era=event?.yearLabel?.match(/^危机纪元 (\d+) 年$/);
 return era?milestones.find(row=>row.year===+era[1]):null;
}
