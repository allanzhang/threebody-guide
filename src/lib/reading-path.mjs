import {eventById,links,pageUrl,events} from './data.mjs';
import {storyFor,story} from './story.mjs';

// 这批科学词条是解释工具，不把它们写成小说中发生过的事。
const background = {
 'perihelion-aphelion':['calendar-fire','先想清一颗行星如何时近时远，再看三颗太阳为什么让历法失效。'],
 'gravity-assist':['cygnus','对比利用行星改变航向和从行星取得燃料，理解远航者为何要选择途经的恒星。'],
 'cosmic-velocity':['three-paths','离开一颗行星需要多快？理解逃逸条件，就能读懂降低光速为什么会困住飞船。'],
 'doppler-effect':['wake','速度会改变接收到的频率。对照尘埃航迹，看看天文学家还能怎样发现运动中的舰队。'],
 'redshift-blueshift':['wake','光谱的变化和尘埃中的刷痕，都是从远处判断运动的线索。'],
 spectroscopy:['curse-light','从星光读出恒星状态，还要问这束光在路上走了多久。'],
 supernova:['light-hit','比较恒星自身的演化与小说中的光粒袭击，两者都可能造成突然增亮，原因不同。'],
 'white-dwarf-neutron-star':['capture','从致密天体的物质想到水滴外壳，留意小说在哪一步引入了虚构技术。'],
 pulsar:['listener-warning','对照红岸的监听记录，想想一个来自太空的信号，除了规律还需要什么，才算一封回信？'],
 singularity:['light-two','光速二号的事故发生在黑洞附近，远方的人究竟能看见什么？'],
 'dark-matter-energy':['returner-return','宇宙如何演化还涉及暗能量。把现实里的未知和广播提出的假设分开读。'],
 'mass-energy':['engine-choice','同样的质量能提供多少能量？这关系到远航飞船选择哪种推进方式。'],
 'wave-particle-duality':['sophon-blockade','先认识单个粒子可以产生的干涉现象，再看智子怎样让实验难以重复。'],
 'uncertainty-principle':['billiard','对比桌球和微观粒子，区分量子不确定性与物理规律本身失效。'],
 neutrino:['broadcast-of-coordinates','对比能穿透物质的不同信使。两艘飞船最后依靠的是引力波。'],
 'red-giant':['shelter-era-begins','恒星自然老去和突然遇袭的时间尺度不同。掩体计划是为哪一种准备的？'],
 'vacuum-decay':['zero-path','把真空衰变假说和小说里的降维设想分别理解，不要把二者等同。']
};
// 多个事件都出现过某人或某件器物时，优先选直接解释该条目的场面。
const highlights={
 'three-body-problem':'three-body-game','human-column-computer':'human-computer',eto:'eto-gathering',
 'shelter-plan':'shelter-era-begins','curvature-drive':'decode','exodus-thought':'escape-law',
 transit:'triple-sun','tidal-force':'great-tear',cmb:'universe-flicker','light-speed':'cheng-xin-escape',
 'time-dilation':'star-voyage','trisolaran-fleet':'first-departure','stellar-hydrogen-bomb':'mercury',
 'gene-missile':'flu','shooter-hypothesis':'billiard','do-not-answer':'listener-warning',
 'ghost-countdown':'wang-miao-countdown','arrival-faction':'three-branches','salvation-faction':'three-branches',
 'survivor-faction':'three-branches','space-elevator':'elevator','human-fleet':'droplet-arrival',
 'infrasound-h-bomb':'ultimate','slow-mist':'wake-ban','black-domain-plan':'three-paths',
 'sophon-gap':'cabin','fixed-prince':'deep-prince','memory-bottle':'bottle','ship-vote':'ballot',
 'rey-diaz':'mercury','ai-aa':'stone','guan-yifan':'galaxy-era-meeting','chu-yan':'vacuum',
 'yamamoto-keiko':'hines-sign','zhi-zi':'lost-world','sha-ruishan':'station-check','cao-bin':'asia-one',
 'gao-way':'light-two',cleaners:'home-front',pluto:'roji-final-stand',invasion:'first-departure',
 bunker:'shelter-era-begins',sealed:'third-world',unknown:'gray-planet',solar:'outer-paper',treecity:'tree-city',
 nh:'cygnus',sword:'handover-clock',hub:'lagrange-farewell',shuttle:'coming-home',
 'two-dimensional-foil':'outer-paper',droplet:'capture',sophon:'sophon-workshop','dark-forest':'ice-lake',
 'dark-forest-strike':'light-hit','singer':'cleaner','gravity-broadcast':'broadcast-of-coordinates',
 'sword-holder':'handover-clock','dimensional-reduction':'singer-two-dimensional','trisolaran-civilization':'listener-room',
 'cheng-xin':'deterrence-failure','luo-ji':'luo-ji-deterrence','ye-wenjie':'trisolaran-reply','zhang-beihai':'zhang-beihai-escape',
 gravity:'broadcast-of-coordinates',dx:'galaxy-era-meeting',ring:'cheng-xin-escape',post:'listener-warning',three:'triple-sun',lake:'ice-lake'
};
export const storyHref=(id)=>{
 const step=storyFor(id);
 const matched=step.rows.some(row=>row.left?.[0]===id||row.right?.[0]===id);
 return pageUrl('/story/'+(matched?'?event='+id:'')+'#'+step.id);
};
const order=new Map(events.map((e,i)=>[e.id,i]));
// 只沿显式故事边寻找前情和后续。时间并列与跨卷呼应另列，不能拿相邻年份当因果。
export function connections(id){
 const near=[];
 for(const [a,b,kind] of links){
  if(a!==id&&b!==id)continue;
  const key=a===id?b:a;
  const label=kind==='parallel'?'两地对读':kind==='echo'?'跨卷呼应':a===id?'后续':'前情';
  near.push({label,event:eventById.get(key),distance:Math.abs(order.get(key)-order.get(id))});
 }
 return near.sort((a,b)=>a.distance-b.distance);
}
export function readingPath(item){
 const ids=item.events;
 const clue=!ids.length&&background[item.id];
 const focus=clue?.[0]||[highlights[item.id],item.id].find(id=>ids.includes(id))
  ||ids.find(id=>eventById.get(id).title.includes(item.name||item.title))
  ||ids.find(id=>eventById.get(id).isMajorEvent)||ids[0];
 const event=eventById.get(focus);
 if(!event)throw Error('缺少阅读路径 '+item.id);
 const step=storyFor(focus);
 const near=connections(focus);
 const related=['前情','后续','两地对读','跨卷呼应'].map(label=>near.find(x=>x.label===label)).filter(Boolean).slice(0,3);
 return {event,step,index:story.indexOf(step),related,background:clue?.[1]};
}
