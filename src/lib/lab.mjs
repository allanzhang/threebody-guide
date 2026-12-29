// 黑暗森林的成本由读者给定，不代表真实文明分布或攻击概率。
export function game(risk,cost,exposure) {
 const silence=risk*.4, answer=risk+exposure, strike=cost+exposure*.6;
 return [silence,answer,strike];
}
export function echo(distance,wait){return [1971,1971+distance,1971+distance+wait,1971+distance*2+wait]}
export function domain(speed,escape){return {trapped:speed<=escape,seconds:149597870.7/speed}}
export const experiments=[
 {id:'signal',name:'光速通信',kind:'物理模型',art:'red-coast',params:[['单程距离','光年',1,100,4],['对方等多久才回信','年',0,50,0]],question:'红岸的回声',explanation:'回信要走多久？',body:'假定两地相对静止，普通电波在真空中每年走一光年。在接收方停留的时间只加一次。四个节点按故事顺序排列，实际间隔看年份。太阳放大和智子属于小说设定，此处只计算光程。',url:'scenes/?scene=echo',link:'跟随第一束信号'},
 {id:'choice',name:'黑暗森林博弈',kind:'思想实验',art:'forest',params:[['对方敌对时的预期损失','点',0,100,40],['发起清理的代价','点',0,100,20],['暴露坐标的损失','点',0,100,28]],question:'黑暗中的来客',explanation:'怎么算一次选择的得失？',body:'本站自拟的单轮损失模型，分数越低越有利。沉默承担四成敌意风险，回应承担全部风险和暴露损失，但可获得合作收益。清理承担直接代价和六成暴露损失。系数是可质疑的假设，不能证明黑暗森林必然成立。',url:'readings/forest-conditions/',link:'重读黑暗森林的前提'},
 {id:'domain',name:'曲率航迹与黑域',kind:'小说设定',art:'wake',params:[['航迹内的局部光速','千米/秒',1,100,18],['边界逃逸速度','千米/秒',1,100,42]],question:'困住一束光',explanation:'为什么黑域能成为承诺？',body:'假设曲率飞船留下连续的低光速区。按照书中的黑域类比，当局部极限速度不高于边界的逃逸速度，内部文明就无法离开。这里仅比较两种速度，并用恒定局部速度估算一段距离的光行时间。实际的引力场与曲率驱动不在模型之内。',url:'concepts/black-domain/',link:'阅读黑域设定'},
 {id:'slice',name:'高维切片',kind:'几何模型',art:'layers',params:[['切面位置','',-100,100,34],['四维球半径','',20,100,88]],question:'切开四维球',explanation:'切片的半径从哪来？',body:'四维实心球满足 x² + y² + z² + w² ≤ R²。固定第四个坐标 w，三维截面半径就是 √(R² − w²)。将切片从一侧推到另一侧，球体会从一个点出现，又缩回一个点。外圈标出最大截面，里面的发光球是当前的三维截面。',url:'scenes/?scene=four',link:'旋转四维超立方体'}
];
experiments[1].params.push(['合作收益','点',0,120,30]);

export const rounds=8;
export const moves=['保持沉默','发送问候','投入研究','发起清理'];
export const replies=['交换知识','不予回应','追查来信'];
// 新局和撤回都从同一份决策记录推导。先收信，再决定这一轮怎么做。
export function simulate(plan,{distance=4,response=0,growth=10,reward=30,risk=40,cost=20,exposure=28}={}){
 const waits=[],history=[];
 let tech=1,balance=100,visible=0,cleared=false,learning=0;
 const future=(turn,kind)=>waits.push({turn:turn+distance,kind});
 let trace;
 for(let turn=0;turn<=Math.min(plan.length,rounds);turn++){
   const incoming=waits.filter(w=>w.turn===turn);
   const inbox=[];
   const past=balance;
   const time=turn*2;
   for(const {kind} of incoming){
     if(kind===3){
       cleared=true;inbox.push('清理的结果返回。通信中断，已发出的信息依旧在途中。');
     }else if(response===0){
       const gain=learning++?Math.round(reward/3):reward;
       balance+=gain;tech+=.2;
       inbox.push('收到知识包。储备 +'+gain+'，技术 +0.2。');
     }else if(response===1){
       inbox.push('一轮往返期已过，仍然没有回信。沉默的原因无法判定。');
     }else{
       const loss=Math.round(risk*(1+(time-distance)*growth/100)/tech);
       balance-=loss;
       inbox.push('对方追查到了信号。损失 '+loss+' 点，回应依据 '+distance+' 年前的技术水平。');
     }
   }
   trace={time,turn,tech,balance,visible,inbox,history,cleared,finished:cleared||turn===rounds,
     pending:waits.filter(w=>w.turn>turn),oldTech:1+Math.max(0,time-distance)*growth/100,contact:time>=distance};
   if(trace.finished||turn===plan.length)break;
   const action=plan[turn];
   if(!Number.isInteger(action)||action<0||action>=moves.length)throw RangeError('action');
   if(action===1){
     visible+=exposure;
     balance-=exposure;future(turn,1);
   }else if(action===2){
     balance-=8;tech+=.35;
   }else if(action===3){
     const signal=Math.round(exposure*.6);
     visible+=signal;balance-=signal+cost;future(turn,3);
   }
   history.push({action,time,turn,inbox,change:balance-past,balance,tech});
 }
 return trace;
}

export const riddles=[
 {source:'王国的新画师',key:'snow-paper',name:'雪浪纸',clue:'一张平摊很难的纸。画师得想办法把卷曲的纸熨平。',choices:['把纸当作地图','把卷曲看作空间性质','测算纸的温度'],answer:1,
  first:'纸张本身给出的提示是弯曲。把它与肥皂船放在一起，才有理由从水面转向空间的曲率。',later:'一张纸可以同时承担两个任务。纸面的曲直是一条线索，被画进去的人又有另一种命运。'},
 {source:'王国的新画师',key:'spinning-umbrella',name:'旋转的伞',clue:'保护公主的黑伞必须一直转。挂在伞上的东西，还能调节它的转速。',choices:['寻找稳定转速的机械','从颜色推算温度','把伞当成一张星图'],answer:0,
  first:'复原装置以后，有人认出了离心调速器的思路。维持某种速度是第一层提示，究竟是哪一种速度仍不清楚。',later:'深水王子补上了第二条线索。速度与不变量相遇，研究者才会想到光速。'},
 {source:'饕餮海',key:'soap-boat',name:'香皂与小船',clue:'船尾放入特制的香皂，船不靠划桨也能远航。',choices:['船在消耗水中的氧','船体质量变轻','前后水面条件发生变化'],answer:2,
  first:'肥皂降低局部表面张力，小船因此移动。研究者把这个小实验同卷曲的纸配对，提出曲率驱动的解读。',later:'水面的演示只说明这种类比怎样工作。故事中，光速飞船的航迹还会留下可以被识别的证据。'},
 {source:'深水王子',key:'fixed-prince',name:'王子的身高',clue:'远处的王子看起来像巨人，走到面前却是普通人的身材。画师被这件事难住了。',choices:['远近改变，视大小却没有改变','王子会随海潮长高','两次看见的是两个人'],answer:0,
  first:'故事故意让透视规律失效。把这种反常的恒定同调速器合读，研究者得到光速这个候选答案。',later:'视大小不随距离变化和光速不随惯性参考系变化，分别属于童话和物理。联系它们的那一步属于解谜。'},
 {source:'饕餮海',key:'magic-bubbles',name:'魔泡树',clue:'泡泡在风中飞得太快，捉住它们以后才能制成香皂。',choices:['唯一的指向是能量采集','唯一的指向是压缩距离','收集光能和降低光速都说得通'],answer:2,
  first:'捕获一种高速的东西，既可以取其能量，也可以使它变慢。研究者正在寻找安全声明，于是更重视降低光速的方向。',later:'技术目标影响了他们的阅读。若目标换成获得能源，他们很可能在岔路口做出另一种选择。'},
 {source:'饕餮海',key:'black-domain',name:'赫尔辛根默斯肯',clue:'长长的地名被分成两段。解读者走到真实海峡附近，想到漩涡，又想起困住王国的海。',choices:['找到文明的具体坐标','建立难以逃离的边界','证明国王拥有远航舰队'],answer:1,
  first:'漩涡与封闭的海让人联想到难以逃出的区域。再把低光速放进去，黑域作为安全声明的解释才成形。',later:'在小说的设定里，身处其中的文明同时失去远航的机会。三号世界让这种代价有了具体的承担者。'},
 {source:'贯穿三个故事',key:'dimensional-reduction',name:'针眼的肖像',clue:'肖像完成，人就消失了。只凭当时的线索，能否断定这幅画究竟预告了什么？',choices:['当时还无法锁定','当时就能确认是黑域','当时已经确定是降维武器'],answer:0,
  first:'画师没有得到能让大家信服的解释。有研究者试着把画归进已经解出的那条线，始终无法据此制定另一套防御计划。',later:'二维化发生后重读，平面保留形状、原物从立体世界消失，恰好是太阳系的命运。事后清楚的图案，当初缺少能排除其他解释的证据。'}
];
export const windowSeconds=624;
export const members=1415;
export const quorum=Math.ceil(members*2/3);
export const clockText=seconds=>{
 const time=16*3600+17*60+34+Math.min(windowSeconds,Math.max(0,Math.round(seconds)));
 return [Math.floor(time/3600),Math.floor(time/60)%60,time%60].map(s=>String(s).padStart(2,'0')).join(':');
};
export const fronts=[
 {phase:'交接之前',stamp:'威慑纪元 62 年 · 11 月 28 日',local:'罗辑在控制中心值守。程心已经在选举中胜出，即将接手地面广播的开关。',remote:'万有引力号与两枚水滴追击蓝色空间号。进入智子盲区后，母星无法实时掌握编队内情。',gap:'来自地球的普通信号需要跨越星际距离。两条线从一开始就没有同一份情报。',links:['handover-clock','chase']},
 {phase:'警报',stamp:clockText(0)+' 至 '+clockText(windowSeconds),local:'六枚水滴突然加速。一枚奔向日地拉格朗日点，其余五枚分成三个编队逼近地球。程心必须决定是否广播。',remote:'远在奥尔特星云之外，负责追击的另两枚水滴也开始行动。亨特要防止广播控制单元落入敌手。',gap:'两个小节共用同一段地球纪年。程心没有看到舰上的警报，亨特也无法观察地面控制室。',links:['deterrence-failure','hunter']},
 {phase:'警报解除',stamp:'同一时间窗 · 两个结果',local:'程心放弃广播。北美、欧洲和亚洲的发射台相继失去作用，太阳的电波放大功能同时受到压制。',remote:'攻击两舰的水滴失效。掌握四维通路的舰员可以直接抵达它们的内部。万有引力号的广播能力仍然存在。',gap:'从地面看，威慑已经失败。深空中保存下来的能力需要新的决策者，才能改变结局。',links:['deterrence-failure','four-d-fragment']},
 {phase:'两舰表决',stamp:'警报之后 · 发射端',local:'地球一侧开始面对威慑失效的后果。两舰能否广播、愿不愿意广播，都没有得到地面的实时确认。',remote:'褚岩提议两舰共同表决。投票在蓝色空间号上进行，发射能力属于万有引力号。关一帆走向按钮后，更多人跟了上去。',gap:'表决有自己的过程。这里按照章节顺序展开，不把投票压进那 624 秒。',links:['ballot','broadcast-of-coordinates']},
 {phase:'消息抵达',stamp:'一年多后 · 澳大利亚',local:'迁徙和物资封锁已经发生。广播成功的消息终于传来，继续接管这个世界的战略价值随之改变。',remote:'两舰发出的是三体世界的坐标。旧通信可能暴露太阳系的位置，代价由两个世界一起承受。',gap:'发射时刻和消息抵达可以分别写进两部地方史。它们指向同一条信息，中间却隔着一整段命运。',links:['message-arrives','broadcast-of-coordinates']}
];

// 同一时刻的两地。演示把“一年多”取作 15 个月，遮光图形和时长均不代表原著的精确数据。
export const demoMonths=15;
export function sunAt(distance,elapsed,interrupted){
 const delay=12*distance;
 const received=interrupted?Math.max(0,Math.min(1,(elapsed-delay)/demoMonths)):0;
 const state=!interrupted?'held':elapsed<delay?'flight':received<1?'recording':'complete';
 return {state,delay,received};
}
