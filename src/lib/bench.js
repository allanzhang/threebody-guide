import {demoMonths,sunAt,echo,game,domain,rounds,moves,simulate,riddles,quorum,members,fronts} from './lab.mjs';
import {radio,blackDomain,sphere} from './lab-motion.js';
import {replaceAddress} from './address.js';

const $=id=>document.getElementById(id);
const all=q=>[...document.querySelectorAll(q)];
const tabs=all('.lab-reel button');
const reel=document.querySelector('.lab-reel');
const signal=radio(),edge=blackDomain();
const slice=sphere(()=>update($('lab-slice')));
const stop=()=>{signal.stop();edge.stop();slice.stop()};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const arrows=all('[data-pan]');
function edges(){
  arrows[0].hidden=reel.scrollLeft<2;
  arrows[1].hidden=reel.scrollLeft+reel.clientWidth>=reel.scrollWidth-2;
}
arrows.forEach(button=>button.onclick=()=>{
  reel.scrollBy({left:reel.clientWidth*.72*Number(button.dataset.pan),behavior:motion.matches?'instant':'smooth'});
});
reel.addEventListener('scroll',edges,{passive:true});
new ResizeObserver(edges).observe(reel);
function show(id,manual=false){
  const active=tabs.find(b=>b.id===id)||tabs[0];
  stop();
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
  all('[data-test],[data-extra]').forEach(el=>el.hidden=(el.dataset.test||el.dataset.extra)!==active.id);
  const label=active.textContent.trim();
  document.title=label+' · 宇宙实验室 · 三体宇宙';
  const dx=active.getBoundingClientRect().left+active.offsetWidth/2-reel.getBoundingClientRect().left-reel.clientWidth/2;
  reel.scrollBy({left:dx,behavior:manual&&!motion.matches?'smooth':'instant'});
  if(manual){
    replaceAddress('#'+active.id);
    window.scrollTo({top:0,behavior:'instant'});
  }
}
tabs.forEach((b,i)=>{
 b.onclick=()=>show(b.id,true);
 b.onkeydown=e=>{
   const index={ArrowLeft:(i-1+tabs.length)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
   if(index===undefined)return;
   e.preventDefault();
   const dest=tabs[index];dest.focus({preventScroll:true});show(dest.id,true);
 };
});
// 在画面上左右扫动换幕。将滑块、对话框、浏览器边缘返回手势留给系统。
for(const stage of all('.lab-stage')){
  let touch;
  stage.addEventListener('touchstart',e=>{
    const first=e.touches[0];
    const ignore=e.touches.length!==1||first.clientX<26||first.clientX>innerWidth-26||
      e.target.closest('button,a,input,select,summary,dialog,label');
    touch=ignore?null:first;
  },{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*2)return;
    const i=tabs.findIndex(t=>t.id===stage.dataset.test);
    const next=tabs[i+(dx<0?1:-1)];
    if(next)show(next.id,true);
  },{passive:true});
}
show(location.hash.slice(1));
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
window.addEventListener('pagehide',stop);
const decisions=all('[data-choice]');
let scores,minimum;
const options=['沉默','回应','清理'];
function decide(n){
  const value=scores[n];
  const outcome=['你熄灭灯火，等待陌生人走远。','你举起灯，发出了问候。','你先一步消除了陌生人的威胁。'][n];
  const result=value<0?'收益 '+(-value):'损失 '+value;
  $('decision').replaceChildren(outcome,document.createElement('br'),result+' 点。按当前假设，'+minimum+'最有利。');
  decisions.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(n===i));
    b.querySelector('small').hidden=false;
  });
}
decisions.forEach((btn,i)=>btn.onclick=()=>decide(i));
$('start-rounds').onclick=()=>{
  const target=$('forecast');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
};
function update(el){
 const [a,b,c,d]=[...el.querySelectorAll('.calibrate input')].map(x=>{
   const v=Number(x.value);
   x.style.setProperty('--fraction',100*(v-x.min)/(x.max-x.min)+'%');
   x.parentElement.querySelector('output').textContent=v;
   return v;
 });
 switch(el.dataset.test){
  case 'signal':{
    const dates=echo(a,b);
    signal.set(dates);
    el.querySelector('.preview').textContent=dates[3]+' 年收到回信，往返共 '+(dates[3]-dates[0])+' 年。';
    break;
  }
  case 'choice':{
    scores=game(a,b,c);scores[1]-=d;
    scores=scores.map(s=>Number(s.toFixed(1)));
    minimum=options.filter((_,i)=>scores[i]===Math.min(...scores)).join('、');
    decisions.forEach((btn,i)=>btn.querySelector('small').textContent=(scores[i]<0?'收益 ':'损失 ')+Math.abs(scores[i])+' 点');
    const selected=decisions.findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
    if(selected>=0)decide(selected);
    el.querySelector('.preview').textContent='按这组假设，'+minimum+'最有利。';
    break;
  }
  case 'domain':edge.set(domain(a,b),a,b);break;
  case 'slice':slice.set(a,b);break;
 }
}
for(const el of all('[data-test]')){
 const controls=el.querySelector('.calibrate');
 if(!controls)continue;
 const dialog=el.querySelector('.lab-settings');
 if(dialog){
   el.querySelector('.tune').onclick=()=>{stop();dialog.showModal()};
   dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 }
 function change(){
   if(el.id==='lab-slice')slice.reset();
   update(el);
   if(el.id==='lab-choice')run();
 }
 el.querySelector('.reset').onclick=()=>{
   for(const x of controls.querySelectorAll('input'))x.value=x.defaultValue;
   change();
 };
 controls.oninput=change;
 update(el);
}

let plan=[];
const signed=n=>n>0?'+'+n:String(n);
function run(){
 const [risk,cost,exposure,reward]=all('[data-test="choice"] .calibrate input').map(e=>+e.value);
 const distance=+$('apart').value;
 const state=simulate(plan,{distance,risk,cost,exposure,reward,response:+$('reply-type').value,growth:+$('growth').value});
 const {time,turn,balance,tech,visible,inbox,pending,finished,cleared,oldTech,contact}=state;
 plan=plan.slice(0,turn);
 $('turn-title').textContent=(finished?'推演结束':'第 '+(turn+1)+' / '+rounds+' 轮')+' · 第 '+time+' 年';
 $('signal-delay').textContent='往返 '+distance*2+' 年';
 all('.ticks i').forEach((e,i)=>e.classList.toggle('done',turn>i));
 const stats=[balance,tech.toFixed(2),contact?oldTech.toFixed(2):'未抵达',visible];
 stats.forEach((v,i)=>$('metric-'+i).textContent=v);
 const incoming=pending.filter(e=>e.kind===3).length;
 const messages=inbox.slice();
 if(!finished&&!messages.length)messages.push(turn?'信道静默。没有新消息。':'尚未收到来自对方的光。可以先观察，也可以改变局势。');
 if(pending.length){
   const remain=pending[0].turn*2-time;
   messages.push('在途 '+pending.length+' 项，最近的结果还需 '+remain+' 年。');
 }
 if(finished)messages.push((cleared?'双方联系终止。':'观察期已满。')+'本局净变化 '+signed(balance-100)+' 点。');
 $('news').textContent=messages.join(' ');
 $('trajectories').replaceChildren(...pending.map(w=>{
    const icon=document.createElement('i');
    const left=(1-(w.turn-turn)/distance)*2;
    const kind=w.kind===3?'清理':'问候';
    icon.className=(left>=1?'back ':'')+(w.kind===3?'impact':'');
    icon.style.left=(left<=1?left:2-left)*100+'%';
    icon.title=kind+' · '+(left>=1?'等待结果':'去程');
    return icon;
 }));
 all('[data-move]').forEach((b,i)=>{
    b.disabled=finished||(incoming>0&&[1,3].includes(i));
    b.textContent=moves[i];
 });
 $('undo-turn').disabled=turn===0;
 $('journal').replaceChildren(...state.history.slice().reverse().map(item=>{
    const li=document.createElement('li');
    const stamp=document.createElement('time'),desc=document.createElement('span'),delta=document.createElement('b');
    stamp.textContent='第 '+item.time+' 年';
    desc.textContent=moves[item.action]+(item.inbox.length?' · '+item.inbox.join(' '):'');
    delta.textContent=signed(item.change)+' 点';
    li.append(stamp,desc,delta);return li;
 }));
}
all('#forecast select').forEach(el=>el.onchange=run);
all('[data-move]').forEach((el,i)=>el.onclick=()=>{plan.push(i);run()});
$('undo-turn').onclick=()=>{plan.pop();run()};
$('fresh').onclick=()=>{plan=[];run()};run();

const solved=new Set(),puzzles=all('[data-puzzle]'),steps=all('[data-riddle]');
const finale=document.querySelector('.all-solved');
function unlock(index){
 puzzles.forEach((el,i)=>{
   el.hidden=index!==i;
   steps[i].setAttribute('aria-pressed',String(index===i));
   steps[i].classList.toggle('solved',solved.has(i));
 });
 finale.hidden=index!==riddles.length;
 $('riddle-count').textContent='已解开 '+solved.size+' / '+riddles.length;
}
steps.forEach((el,i)=>el.onclick=()=>unlock(i));
puzzles.forEach((el,i)=>{
 const options=[...el.querySelectorAll('[data-answer]')],{answer}=riddles[i];
 const next=el.querySelector('[data-advance]');
 options.forEach((b,j)=>b.onclick=()=>{
   const right=answer===j;
   const status=el.querySelector('.explain');
   b.setAttribute('aria-pressed','true');b.className=right?'right':'wrong';
   if(right){
     solved.add(i);
     options.forEach(item=>item.disabled=true);
     el.querySelector('.riddle-detail').hidden=false;
     status.textContent='这一条有故事中的旁证。';
     unlock(i);
     all('[data-advance]').forEach(node=>node.textContent=solved.size===riddles.length?'合并线索 →':'下一条 →');
   }else{
     status.textContent=['哪种性质在处理纸张前后发生了改变？','把吊坠和伞面看成一套相互作用的装置。','船尾和船头的水面一样吗？','区分眼睛看到的大小和实际身高。','当时的研究者确实提出过两种解释。','想想被困住的人能否离开这片海。','请站在第一次听到故事的人的位置思考。'][i];
   }
 });
 next.onclick=()=>{
   let n=i+1;
   while(n<riddles.length&&solved.has(n))n++;
   if(n===riddles.length&&solved.size<riddles.length)n=riddles.findIndex((_,j)=>!solved.has(j));
   unlock(n);
   $('riddle-text').scrollIntoView({block:'start'});
   (puzzles[n]?.querySelector('[data-answer]')||$('solve-again')).focus({preventScroll:true});
 };
});
$('solve-again').onclick=()=>{
 solved.clear();
 for(const el of puzzles){
   el.querySelector('.riddle-detail').hidden=true;el.querySelector('.explain').textContent='';
   el.querySelector('details').open=false;
   el.querySelectorAll('[data-answer]').forEach(b=>{b.className='';b.disabled=false;b.removeAttribute('aria-pressed')});
 }
 unlock(0);steps[0].focus();
};
unlock(0);

function phase(n){
 all('[data-phase]').forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)));
 all('[data-window]').forEach((el,i)=>el.hidden=n!==i);
 $('vote-pane').hidden=n!==3;
 $('minute-stamp').textContent=fronts[n].stamp;
 $('minute-stamp').hidden=n===1;
}
all('[data-phase]').forEach((el,i)=>el.onclick=()=>phase(i));
const ballot=$('ballot');
function tally(value){
 all('[data-vote]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.vote)===value)));
 ballot.value=value;ballot.style.setProperty('--fraction',value*100/members+'%');
 $('vote-count').textContent=value;
 $('vote-result').textContent=value>=quorum?'达到 '+quorum+' 票门槛，按规则可以广播。':'距广播门槛还差 '+(quorum-value)+' 票。';
}
all('[data-vote]').forEach(b=>b.onclick=()=>tally(+b.dataset.vote));
ballot.oninput=()=>tally(+ballot.value);
phase(1);tally(795);

const elapsed=$('sun-elapsed');
let distance=4,interrupted=false;
const sunlight=()=>{
 const duration=12*distance+demoMonths;
 elapsed.max=duration;
 const months=Number(elapsed.value);
 const {delay,state,received}=sunAt(distance,months,interrupted);
 elapsed.style.setProperty('--fraction',100*months/duration+'%');
 const span=m=>[m>=12?Math.floor(m/12)+' 年':'',m%12||!m?m%12+' 个月':''].filter(Boolean).join(' ');
 $('sun-age').textContent=span(months);
 elapsed.setAttribute('aria-valuetext',span(months));
 all('[data-apart]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.apart===distance)));
 all('[data-hold]').forEach(b=>b.setAttribute('aria-pressed',String(interrupted===(b.dataset.hold==='no'))));
 $('sun-badge').textContent=interrupted?'假设 · 维持信号已断':'原著 · 维持信号正常';
 const [title,text]={
  held:['没有人为光变','三体方面回应了罗辑。装置没有引爆。即使等到来自墓地交涉那一天的阳光抵达，远方也读不到这三幅图。'],
  flight:['光还在途中','地球一端的历史已经改变。这台望远镜仍在接收交涉之前的阳光，还有 '+span(Math.max(0,delay-months))+' 才能看出差异。'],
  recording:['观测开始','尘埃遮挡太阳，远方逐渐记录到亮度起伏。此刻只收到开头一段，还不能读出完整的位置。'],
  complete:['假设中的三幅图','从这个方向已经收集到三幅投影。金色圆圈标出同一颗星。罗辑设想远方可能据此找到三体世界，太阳的位置也会暴露。']
 }[state];
 $('sun-state').textContent=title;$('sun-report').textContent=text;
 $('sun-wait').textContent=interrupted&&months>=delay?'已接收 '+Math.round(received*100)+'%':'光程 '+distance+' 年';
 all('[data-elapsed]').forEach((b,i)=>b.setAttribute('aria-pressed',String(months===[0,delay,duration][i])));
 $('lab-sunlight').dataset.state=state;
 const end=480*received;
 let path='M0 14',y=14;
 for(let x=1;x<=end;x++){
   y=14+Math.round(13*Math.sin(x*.37)**6+35*Math.sin(.101*x)**18+4*Math.sin(.78*x)**4);
   path+='L'+x+' '+y;
 }
 $('light-head').setAttribute('cx',end);$('light-head').setAttribute('cy',y);
 $('light-curve').setAttribute('d',path+'L'+end+' 14H480');
 all('.maps svg').forEach((pic,i)=>[...pic.children].forEach((dot,n)=>{
   dot.classList.toggle('received',received*90>=i*30+(n||30));
 }));
};
all('[data-hold]').forEach(btn=>btn.onclick=()=>{interrupted=btn.dataset.hold==='no';sunlight()});
all('[data-apart]').forEach(btn=>btn.onclick=()=>{distance=+btn.dataset.apart;sunlight()});
all('[data-elapsed]').forEach(btn=>btn.onclick=()=>{elapsed.value=[0,12*distance,12*distance+demoMonths][+btn.dataset.elapsed];sunlight()});
elapsed.oninput=sunlight;sunlight();
