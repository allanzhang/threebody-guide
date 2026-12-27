import {scales,lightYear} from './scale.mjs';
import {journeys,logFor,dossier} from './chronology.mjs';
import {tracks,invasionAt,milestones} from './clocks.mjs';

export const depths=[
 [4,'宇宙','horizon'],[0,'银河','galaxy'],[1,'恒星际','trisolaris'],[2,'太阳系','au'],[3,'地球','earth'],[5,'质子','proton']
].map(([id,name,ref])=>[id,name,scales.findIndex(s=>s.id===ref)]);
export const ruler=scales.map(s=>({...s,log:Math.log10(s.metres)}));
export const logMin=ruler[0].log, logMax=ruler.at(-1).log;
export const nearestScale=log=>ruler.reduce((best,item)=>Math.abs(log-best.log)<Math.abs(log-item.log)?best:item);
export const nearestLayer=log=>depths.reduce((a,b)=>Math.abs(log-ruler[a[2]].log)<Math.abs(log-ruler[b[2]].log)?a:b)[0];
// 六个操作锚点等距，相邻两点之间的屏幕距离线性映射 log10 米。
const stops=depths.map(([,name,step])=>ruler[step].log);
export function fromRail(value){
 const t=Math.max(0,Math.min(stops.length-1,value));
 const i=Math.min(Math.floor(t),stops.length-2);
 return stops[i]+(t-i)*(stops[i+1]-stops[i]);
}
export function toRail(log){
 const i=stops.findIndex(v=>v<=log);
 if(i<1)return i<0?stops.length-1:0;
 return i-1+(log-stops[i-1])/(stops[i]-stops[i-1]);
}
// 连续的物理标尺与各自归一化的点云分开计算。点云过渡只作定位，标尺始终按同一长度比例。
export function metric(log,pixels){
 const metres=10**log;
 const lengths=[4*lightYear,287*lightYear,1e5*lightYear].map(m=>pixels*m/metres);
 const index=ruler.findIndex(s=>s.log>=log);
 const hi=ruler[index<0?ruler.length-1:index],lo=ruler[Math.max(0,(index<0?ruler.length-1:index)-1)];
 const mix=hi===lo?1:Math.max(0,Math.min(1,(log-lo.log)/(hi.log-lo.log)));
 return {metres,pair:lengths[0],dx:lengths[1],disk:lengths[2],lo,hi,mix};
}
export function formatLength(log){
 const m=10**log;
 const [div,unit]=[[1e8*lightYear,'亿光年'],[1e4*lightYear,'万光年'],[lightYear*.2,'光年'],[1.495978707e11,'天文单位'],[1e3,'千米'],[1,'米'],[.01,'厘米'],[1e-3,'毫米'],[1e-6,'微米'],[1e-9,'纳米'],[1e-12,'皮米'],[1e-15,'飞米']].find(([size])=>m>=size*.999999)||[1e-15,'飞米'];
 return Number((m/(unit==='光年'?lightYear:div)).toPrecision(3)).toLocaleString('zh-CN',{maximumSignificantDigits:3})+' '+unit;
}
export function parseItinerary(value,events){
 const valid=new Set(events.map(e=>e.id));
 return [...new Set(String(value||'').split(',').filter(id=>valid.has(id)))].slice(0,36);
}
export function routeKeys(events,route,clock,eye,custom=[]){
 const keys=clock?tracks[clock].map(r=>r[0]):route===journeys.length?custom:route?journeys[route][1].split(' '):events.map(e=>e.id);
 return eye?keys.filter(id=>logFor(eye).has(id)):keys;
}
const indexCache=new WeakMap();
export function stateAt(events,index,eye=0){
 let lookup=indexCache.get(events);
 if(!lookup){lookup=new Map(events.map((e,i)=>[e.id,i]));indexCache.set(events,lookup)}
 const record=dossier(events,index,eye);
 const i=record.at;
 const has=id=>i>=lookup.get(id);
 const until=(from,end)=>has(from)&&!has(end);
 const blind=!!eye&&i<0;
 const listening=eye===4;
 const remote=has('galaxy-era-meeting')||eye===5&&has('star-voyage');
 const flat=has('folded-home')&&!listening;
 const flatEarth=has('flat-earth')&&!listening;
 const dead=has(eye===1||eye===4?'trisolaris-destroyed':'light-hit');
 const late=has('mini-universe')&&!listening;
 const final=late&&has('bottle');
 const noCoordinates=eye===2&&until('listener-warning','trisolaran-fleet-launch')||
  eye===1&&until('trisolaran-reply','gu-zheng-operation')||eye===4&&until('listener-warning','trisolaran-reply');
 const signal=eye===1&&until('listener-warning','trisolaran-reply')?'outbound':
   eye===2&&until('trisolaran-reply','trisolaran-fleet-launch')?'warning':
   until('solar-amplifier-launch','listener-warning')?'outbound':
   until('listener-warning','trisolaran-reply')?'warning':until('trisolaran-reply','trisolaran-fleet-launch')?'answer':
   until('broadcast-of-coordinates','message-arrives')&&!([1,2].includes(eye))?'broadcast':
   until('luo-ji-deterrence','deterrence-failure')?'deterrence':until('cheng-xin-escape','galaxy-era-meeting')?'escape':'';
 const exiles=has('zhang-beihai-escape')&&(!eye||eye===3||eye===1||eye===5&&remote);
 const fleet=!eye&&invasionAt(events[i]);
 const flags={
   i,record,sourceId:events[i]?.id,eye,blind,final,dead,flat,flatEarth,remote,late,listening,exiles,noCoordinates,
   signal:blind||eye===2&&i<lookup.get('listener-warning')?'':signal,
   earthKnown:!blind&&(![2,4].includes(eye)||has(eye===4?'solar-amplifier-launch':'listener-warning')),
   triKnown:!blind&&(eye!==1||has('trisolaran-reply'))&&(eye!==4||has('listener-warning')),
   // 碑记 1968—1987。至智子出发的年代，地面基地已经退役。
   coast:until('red-coast-foundation','sophon-pairs'),oldCoast:has('sophon-pairs'),
   battle:until('droplet-arrival','droplet-massacre'),
   departing:until('first-departure','luo-ji-deterrence')&&!listening&&(!eye||eye===2||eye===1&&has('gu-zheng-operation')),
   fleet,
   advance:fleet?1-fleet.remaining/milestones[0].remaining:has('future-city')?.5:has('great-ravine')?.24:.006,
   has,until
 };
 flags.pairKnown=!eye||flags.earthKnown&&flags.triKnown&&!noCoordinates;
 flags.dxKnown=!eye||eye===1&&has('star-market')||eye===3&&has('galaxy-era-meeting')||eye===5&&has('cheng-xin-escape');
 return flags;
}
// 地面镜头从当前的可见史料选出主标。概念、组织与虚构场所不附会真实经纬度。
const surface=new Map();
const locate=(id,label,keys,point=[.17,.28,.81])=>{
 for(const key of keys.split(' '))surface.set(key,{id,label,point});
};
locate('terra','大兴安岭 · 林场','silent-spring sister-file');
locate('terra','批斗现场','shao-stage ye-zhetai');
locate('concept:cosmic-letter','地球自述','earth-portrait');
locate('concept:solar-noise','太阳射电干扰','sun-noise');
locate('concept:village','齐家屯','village-blood');
locate('terra','绍琳的新家','family-return');
locate('terra','旧日相识','no-remorse');
locate('terra','叶文洁的家','family-visit');
locate('terra','章父的病房','father-hospital');
locate('terra','车祸现场','luo-ji-car-crash');
locate('concept:pan-species','物种与人类','evans-forest species-line');
locate('judgment','海上红岸','second-red-coast');
locate('concept:cosmic-evolution','地球演化模型','life-option yang-last');
locate('frontiers','科学边界','scientists-deaths wei-calculation shen-death');
locate('grave','杨冬的墓碑','ant luo-ji-ye-wenjie',[.38,.36,.7]);
locate('command','作战中心','war-room police-hypothesis');
locate('concept:ghost-countdown','倒计时','wang-miao-countdown');
locate('concept:nanomaterials','纳米实验室','temporary-stop');
locate('game','游戏 · 浸泡复苏','three-body-game');
locate('game','游戏 · 漫漫长夜','calendar-fire');
locate('game','游戏 · 机械天球','mozi-model');
locate('game','游戏 · 三日凌空','triple-sun');
locate('game','游戏 · 三日连珠','human-computer');
locate('game','游戏 · 大撕裂','great-tear');
locate('game','游戏 · 舰队启航','game-expedition');
locate('concept:three-body-problem','寺院里的三个球','temple');
locate('eto','地球三体组织','eto-gathering three-branches eto-judgment eto-fall radioactive');
locate('concept:sophon','来自远方的质子','proton-news');
locate('terra','田野里的蝗虫','locusts');
locate('pdc','行星防御理事会','crisis-era-begins face-wall-plan-launch pdc-limits luo-ji-facewall shot abolish');
locate('pia','战略情报局','pia oath');
locate('tang','唐号 · 造船厂','tang-yard space-command-born');
locate('army','太空军','defeat-report zhang-beihai-future');
locate('concept:quantum-fleet','球状闪电','ball-plan');
locate('concept:escape-fund','逃亡基金','fake-fund');
locate('concept:exodus-thought','逃亡主义','escape-law');
locate('concept:imaginary-person','小说家的练习','novelist');
locate('concept:wall-breaker','破壁人的任务','wall-breakers tyler-secret');
locate('lake','湖畔别墅','luo-ji-idyll tyler-lake family-sleep ice-lake',[-.33,.5,.61]);
locate('concept:hibernation','冬眠','shi-sleep');
locate('concept:life-choice','病房','hospital hu-gift interruption');
locate('concept:gene-missile','流感','flu');
locate('concept:reinforcement-future','增援未来','reinforcements');
locate('concept:thought-stamp','思想钢印','poison-water thought-stamp faith-office hines-sign');
locate('concept:cradle','摇篮系统','cradle');
locate('concept:great-ravine','大低谷','great-ravine');
locate('terra','冬眠者的地表聚落','surface');
locate('grave','墓碑前的维持信号','life-switch luo-ji-deterrence',[.38,.36,.7]);
locate('concept:deterrence','威慑纪元','deterrence-era-peace');
locate('concept:fleet-law','归航审判','bronze-trial');
locate('concept:cultural-mirror','文化交流','cultural-mirror');
locate('concept:sword-holder','执剑人候选','wade-shot candidates sword-election');
locate('concept:deterrence-game','威慑失效','lost-world');
locate('australia','弗雷斯与程心','sight',[.49,-.37,.66]);
locate('concept:safety-notice','安全声明','safe-message');
locate('committee','受监视的通话','reunion lamps');
locate('fable','童话 · 无故事王国','fairy-tales');
locate('fable','童话 · 雪浪纸','painting');
locate('fable','童话 · 饕餮海','sailor');
locate('fable','童话 · 深水王子','deep-prince');
locate('concept:soap-boat','水盆中的小船','decode');
export const insetFor=s=>s.eye>1?'':surface.get(s.sourceId)?.id;

// 星图中的地名、舰船与标记绑定档案主键，图像与标签共用生命周期。所有方位为情节示意。
export function markersFor(s,level){
 const marks=[];
 const add=(id,p,label,focus=false)=>{
   if(!marks.some(m=>m.id===id))marks.push({id,p,label,focus});
 };
 const here=(...ids)=>ids.includes(s.sourceId);
 const {has,until,flat,flatEarth,dead,eye,remote,late,listening,noCoordinates}=s;
 if(s.blind)return marks;
 if(level===4){
   add('web',[.48,.42,-.24],'大宇宙',eye===4);
   add('milky',[-.38,-.09,.27],'银河系');
   if(late)add('pocket',[.37,-.57,.18],'647 号宇宙',true);
   if((!eye||eye===3||eye===5)&&has('zero-path')&&!late)add('zero',[-.4,.56,.08],'归零者 · 推测',true);
   if(here('cosmic-wars'))add('concept:world-layers',[-.4,.56,.08],'维度战争 · 推测',true);
   if(has('returner-return')&&late)add('return',[-.48,.55,.16],'回归运动',true);
   return marks;
 }
 if(level===5){
   if(!eye||eye===2&&has('sophon-thread')||eye===1&&has('gu-zheng-operation')){
     if(here('sophon-pairs'))add('concept:sophon-link',[-.4,.58,.08],'成对的智子',true);
     if(here('sophon-blockade'))add('concept:sophon',[.33,.62,.15],'智子 · 抵达地球',true);
     if(here('billiard'))add('concept:particle-collider',[-.4,.58,.08],'粒子实验',true);
     if(here('negative-control'))add('concept:ghost-countdown',[-.4,.58,.08],'相机对照',true);
     if(until('sophon-thread','sophon-eye'))add('concept:dimensional-unfolding',[.53,.29,0],'第一次展开',true);
     if(has('sophon-eye'))add('micro',[.48,.28,.3],'微观世界');
     if(has('sophon-workshop'))add('concept:sophon-project',[-.34,-.34,.47],'智子工程');
   }
   add('concept:proton-nucleus',[0,.03,.08],'质子');
   return marks;
 }
 const primary=eye===1||eye===5, secondary=eye===2||eye===4;
 const tri=dead?'three-ruins':'three',sun=flat?'flat':'solar';
 if(level===1&&s.final){
   add('concept:ecosphere',[.37,.25,.32],'五公斤的生态球',true);
   add('concept:memory-bottle',[-.73,-.56,.12],'漂流瓶');
   return marks;
 }
 if(level===1&&late){
   add('pocket',[0,0,0],'647 号宇宙',true);
   add('web',[-.62,.45,.1],'大宇宙');
   if(has('returner-return'))add('return',[.58,-.36,.22],'回归运动');
   return marks;
 }
 if(level===0){
   // 四光年的间距在银河恒星盘上不到一个屏幕像素。近邻共用地点，放大后再分开。
   if(s.earthKnown||s.triKnown){
     const label=late?'故乡所在的旋臂':noCoordinates?'来波所在区域':s.earthKnown&&s.triKnown?
       (flat?'故乡遗迹 · 放大':dead?'太阳与三体遗迹 · 放大':'太阳与三体 · 放大'):s.earthKnown?'太阳所在的旋臂':'母星所在的旋臂';
     add('zoom:1',[.5,.21,.14],label,true);
   }
   if((!eye||listening)&&has('cleaner')&&!remote)add('seed',[-.47,.54,-.4],'种子 · 观测岗位',true);
   if(!listening&&remote&&has('third-world')&&!late)add('third',[-.65,.39,.3],'三号世界 · 光墓',true);
   if(!listening&&remote&&has('four-worlds')&&!late)add('worlds',[-.38,-.55,-.15],'银河人类 · 散居',eye===3);
   if(late)add('pocket',[-.3,.6,.38],'647 号 · 独立时空');
   return marks;
 }
 if(level===1){
   if(s.earthKnown)add(sun,[-.81,-.31,0],flat?'二维太阳系':noCoordinates&&eye===2?'来波方向':'太阳系',primary);
   if(s.triKnown)add(tri,[.8,.34,-.12],dead?'三体遗迹':noCoordinates&&eye!==2?'远方发信者':'三体星系',secondary);
   if((!eye||eye===2)&&here('listener-room','listener-warning','listener-judgment','old-listener'))add('post',[.51,.72,-.08],'1379 号监听员',true);
   if((!eye||eye===2)&&here('first-departure','trisolaran-fleet-launch','wake'))add('invasion',[.15,.56,.08],'第一舰队',true);
   if(s.fleet){
     const f=s.advance;
     add('invasion',[.8-1.61*f,.34-.65*f,-.12*(1-f)],'第一舰队 · 余 '+s.fleet.remaining.toFixed(2)+' 光年',true);
   }
   if(here('transparent-mind'))add('judgment',[-.38,.48,.23],'伊文斯与三体的通话',true);
   if(here('droplet-massacre')&&eye!==3)add('drops',[-.43,.14,.09],'水滴 · 已抵达',true);
   if(here('solar-jam'))add('drops',[-.6,.25,.1],'水滴 · 干扰太阳',true);
   if(here('luo-ji-deterrence'))add('concept:dust-code',[-.54,.37,.24],'日光编码',true);
   if(here('tea'))add('concept:safety-notice',[-.56,.48,.18],'茶会 · 安全声明',true);
   if(here('two-flee','dark-battle'))add('quantum',[-.28,.46,.08],'量子号',true);
   if(here('ultimate'))add('ultimate',[-.22,-.58,.11],'终极规律号',true);
   if(here('bronze-quantum'))add('quantum',[-.28,.46,.08],'量子号 · 遇袭',true);
   if(here('puddle'))add('concept:dark-ring',[.42,-.43,.19],'魔戒 · 退去的海',true);
   if(here('second-armada'))add('second',[.08,.72,.1],'第二舰队 · 航迹',true);
   if((!eye||eye===1)&&here('curse-broadcast','curse-light','dark-forest-confirmed'))add('curse',[.04,.74,.1],here('dark-forest-confirmed')?'187J3X1 · 已毁':'187J3X1',true);
   if(here('wake-ban'))add('concept:curvature-drive',[.04,.74,.1],'可见的航迹',true);
   if(here('cabin','hunter'))add('cabin',[.21,-.54,.1],'追击舰内舱',true);
   if(here('ballot','broadcast-of-coordinates')&&(!eye||eye===3))add('space',[.5,-.49,.16],'蓝色空间号',true);
   if(here('schneider-warning'))add('bronze',[.32,.73,-.2],'青铜时代号',true);
   if(here('death-lines','sixteen-days'))add('hunter',[-.25,-.73,.13],'亨特号',true);
   if(remote&&!listening){
       add(has('death-lines')?'black-dx':'blue',[.27,-.53,.16],has('death-lines')?'蓝星 · 黑域':'蓝星',eye===5);
       if(has('gray-planet'))add('gray',[.86,-.24,.16],'灰星');
       if(here('third-world'))add('third',[-.32,.46,.3],'三号世界 · 光墓');
   }else if(s.exiles&&!listening){
     if(has('message-arrives')){
       add('exiles',[-.19,-.6,.35],'星舰人类',eye===3);
     }else if(has('chase')){
       add('gravity',[-.19,-.6,.35],'万有引力号',eye===3);
       if(until('four-d-fragment','puddle')&&(!eye||eye===3))add('ring-grave',[.35,-.34,.18],'四维碎块');
     }else if(has('vacuum'))add('space',[-.19,-.6,.28],'蓝色空间号',eye===3);
     else if(!has('ultimate'))add('selection',[-.19,-.6,.24],'自然选择号',eye===3);
     if(until('cygnus','two-survivors')&&(!eye||eye===3))add('nh',[-.96,-.71,-.38],'NH558J2 · 补给目标');
     if(until('two-flee','bronze-home'))add('bronze',[.32,.73,-.2],'青铜时代号');
   }
   if(!eye&&has('cheng-xin-escape')&&!remote)add('dx',[.32,-.7,.1],'DX3906');
   if((!eye||eye===1)&&here('star-market'))add('concept:star-program',[.32,-.68,.1],'群星计划',true);
   if((!eye||eye===1)&&here('yun-tianming-chengxin','cheng-xin-awake'))add('dx',[.32,-.68,.1],here('cheng-xin-awake')?'DX3906 · 发现行星':'DX3906 · 赠星',true);
   if(listening&&has('cleaner'))add('seed',[-.47,.54,-.4],'种子 · 观测岗位',true);
   return marks;
 }
 if(!s.earthKnown||noCoordinates&&eye===2||eye===4&&level===3)return marks;
 if(level===2){
   if(flat){
     add('flat',[0,0,0],'二维太阳系',true);
     add('flat-earth',[.51,.23,.18],'二维地球');
   }else{
     add('sun',[0,0,0],'太阳');
     if(!listening)add(flatEarth?'flat-earth':'terra',[.46,.23,-.02],flatEarth?'二维地球':'地球',primary);
     if(here('sail-route','brain-cargo','seed-bag','ladder-plan'))add('ladder',[.74,-.38,.14],here('ladder-plan')?'阶梯探测器 · 偏航':'阶梯计划 · 设计',true);
     if(here('elevator'))add('concept:space-elevator',[.61,.55,.14],'太空电梯',true);
     if(here('engine-choice'))add('concept:fusion',[.59,-.4,.14],'推进路线',true);
     if(here('command-transfer'))add('selection',[.6,-.35,.14],'自然选择号',true);
     if(here('droplet-arrival','droplet-massacre','deterrence-failure')&&eye!==3)add('drops',[.18,-.47,.25],here('deterrence-failure')?'水滴 · 摧毁广播台':'水滴',true);
     if(here('capture'))add('mantis',[.23,-.5,.22],'螳螂号',true);
     if(here('snow-engineering','oil'))add('concept:snow-project',[-.34,.4,.18],'雪地工程',true);
     if(here('bronze-home'))add('bronze',[.6,-.5,.24],'青铜时代号',true);
     if(here('three-paths','lagrange-farewell'))add('hub',[.28,-.47,.13],'地日拉格朗日点',true);
     if(here('warning-post'))add('concept:sentinel',[.93,-.39,.08],'太空前哨 · 设想',true);
     if(here('light-one'))add('light-one',[.62,-.38,.06],'光速一号',true);
     if(here('light-two'))add('light-two',[.61,-.4,.27],'光速二号',true);
     if(here('asia-one','light-two'))add('asia',[-.52,.64,.26],'亚洲一号',true);
     if(here('collider'))add('concept:solar-accelerator',[.22,-.39,.23],'环日加速器',true);
     if(here('star-ring-city','surrender','hidden-engine'))add('star-ring-city',[-.56,.69,.18],'星环城',true);
     if(here('paper-test')){
       add('revelation',[-.49,-.62,.23],'启示号',true);
       add('alaska',[.48,-.53,.18],'阿拉斯加号');
     }
     if(here('singer-two-dimensional'))add('concept:two-dimensional-foil',[-.58,-.53,.17],'二向箔 · 展开',true);
     if(here('hidden-engine','wake-ring','roji-final-stand','split-sky','cheng-xin-escape'))add('ring',[-.46,-.65,.22],'星环号',true);
     if(s.battle&&!listening)add('field',[.68,-.3,.28],'联合舰队阵列');
     if(has('shelter-era-begins')&&!listening)add('jupiter',[-.78,.3,-.17],'木星掩体');
     if(has('roji-final-stand')&&!listening)add('pluto',[-1,-.41,.14],'冥王星博物馆');
     else if(has('outer-paper')&&!listening)add('neptune',[-1,-.41,.14],'海王星外侧');
     if(until('mercury','great-ravine')&&!listening)add('mercury',[-.28,-.24,.1],'水星');
     if(until('deterrence-grid','deterrence-failure')&&!listening)add('sword',[-.3,.51,.04],'威慑中心');
   }
   return marks;
 }
 if(flatEarth){add('flat-earth',[0,0,0],'二维地球',true);return marks}
 if(!listening&&eye!==2&&eye!==3){
   const site=surface.get(s.sourceId);
   if(site){
     const point=site.id==='game'?[-.74,-.35,.1]:site.id==='fable'?[.53,-.21,.36]:site.point;
     add(site.id,point,site.label,true);
     if(site.id==='game'||site.id==='fable')return marks;
   }
   if(until('magic-in-constantinople','shao-stage'))add('byzantium',[-.68,.57,.18],'君士坦丁堡',true);
   if(s.coast&&(!site||here('earth-portrait','sun-noise')))add('coast',[.31,.68,.5],'红岸基地',true);
   if(s.oldCoast&&!has('crisis-era-begins')&&(!site||here('war-room')))add('ruins',[.31,.68,.5],'雷达峰遗址');
   if(here('station-check','universe-flicker'))add('station',[.21,.46,.64],'密云观测站');
   if(here('canal-choice','gu-zheng-operation','insects-message'))add('canal',[-.57,.03,-.63],'巴拿马运河');
   if(until('future-city','command-transfer')&&!here('surface'))add('treecity',[-.32,.15,.76],'地下树城');
   if(until('australia','message-arrives'))add('australia',[.49,-.37,.66],'澳大利亚移民区',true);
 }
 if(!marks.length)add('terra',[0,.16,.86],'地球',true);
 return marks;
}

// 镜头跟随讲述的对象，而非按时间平均分布。指定 depth 或切换至物理比例后仍可自由探索。
const lenses=[
 [5,'sophon-thread sophon-eye sophon-workshop sophon-pairs sophon-blockade billiard negative-control'],
 [4,'cosmic-wars zero-path returner-return languages'],
 [0,'four-worlds third-world home-front cleaner'],
 [1,'solar-amplifier-launch listener-room listener-warning listener-judgment trisolaran-reply first-departure trisolaran-fleet-launch transparent-mind wake curse-broadcast curse-light zhang-beihai-escape cygnus stellar-vote dark-battle ultimate vacuum bronze-quantum two-survivors two-flee solar-jam luo-ji-deterrence old-listener dark-forest-confirmed schneider-warning chase cabin hunter four-d-fragment ballot broadcast-of-coordinates ring-graveyard puddle second-armada message-arrives light-hit trisolaris-destroyed tea star-voyage galaxy-era-meeting gray-planet coming-home death-lines sixteen-days stone star-market yun-tianming-chengxin cheng-xin-awake wake-ban mini-universe pocket-farm two-clocks bottle universe-restart'],
 [2,'jovian-echo sail-route brain-cargo seed-bag ladder-plan elevator mercury engine-choice command-transfer droplet-arrival capture droplet-massacre snow-engineering oil deterrence-grid bronze-home handover-clock deterrence-failure three-paths warning-post lagrange-farewell shelter-era-begins light-one asia-one light-two collider star-ring-city surrender hidden-engine outer-paper paper-test singer-two-dimensional wake-ring roji-final-stand flat-earth split-sky cheng-xin-escape folded-home'],
];
const lensOf=new Map(lenses.flatMap(([n,ids])=>ids.split(' ').map(id=>[id,n])));
export function storyLens(s){
 if(s.blind||s.listening)return 1;
 if(s.eye===2&&s.noCoordinates)return 1;
 if(s.eye===3&&s.sourceId==='deterrence-failure')return 1;
 if(s.eye===2&&!lensOf.has(s.sourceId))return 1;
 if(s.eye===3&&!lensOf.has(s.sourceId))return 1;
 return lensOf.get(s.sourceId)??3;
}
