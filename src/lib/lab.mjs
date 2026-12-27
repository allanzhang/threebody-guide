// 黑暗森林的成本由读者给定，不代表真实文明分布或攻击概率。
export function game(risk,cost,exposure) {
 const silence=risk*.4, answer=risk+exposure, strike=cost+exposure*.6;
 return [silence,answer,strike];
}
export function echo(distance,wait){return [1971,1971+distance,1971+distance+wait,1971+distance*2+wait]}
export function domain(speed,escape){return {trapped:speed<=escape,seconds:149597870.7/speed}}
export const experiments=[
 {id:'signal',name:'光速通信',kind:'物理模型',art:'red-coast',params:[['单程距离','光年',1,100,4],['收到后的等候','年',0,50,0]],question:'为什么红岸要等八年？',body:'假定两地相对静止，普通电波在真空中每年走一光年。在接收方停留的时间只加一次。太阳放大和智子属于小说设定，此处只计算光程。',url:'scenes/?scene=echo',link:'跟随第一束信号'},
 {id:'choice',name:'黑暗森林博弈',kind:'思想实验',art:'ice',params:[['对方敌对时的预期损失','点',0,100,40],['发起清理的代价','点',0,100,20],['暴露坐标的损失','点',0,100,28]],question:'如果广播也能换来合作呢？',body:'本站自拟的单轮损失模型，分数越低越有利。沉默承担四成敌意风险，回应承担全部风险和暴露损失，但可获得合作收益。清理承担直接代价和六成暴露损失。系数是可质疑的假设，不能证明黑暗森林必然成立。',url:'readings/forest-conditions/',link:'重读黑暗森林的前提'},
 {id:'domain',name:'曲率航迹与黑域',kind:'小说设定',art:'blue',params:[['航迹内的局部光速','千米/秒',1,100,18],['示意边界的逃逸速度','千米/秒',1,100,42]],question:'怎样让一个承诺无法反悔？',body:'假设曲率飞船留下连续的低光速区。按照书中的黑域类比，当局部极限速度不高于边界的逃逸速度，内部文明就无法离开。下方仅比较两种速度，并用恒定局部速度估算一段距离的光行时间。这并非现实的引力场或曲率驱动计算。',url:'concepts/black-domain/',link:'阅读黑域设定'},
 {id:'slice',name:'高维切片',kind:'几何模型',art:'ring',params:[['第四维位置','',-100,100,34],['外壳半径','',20,100,88]],question:'一个封闭的空间会怎样消失？',body:'四维实心球满足 x² + y² + z² + w² ≤ R²。固定第四个坐标 w，三维截面半径就是 √(R² − w²)。将切片从一侧推到另一侧，球体会从一个点出现，又缩回一个点。这里用圆盘表示球的投影。',url:'scenes/?scene=four',link:'旋转四维超立方体'}
];
experiments[1].params.push(['合作收益','点',0,120,30]);
