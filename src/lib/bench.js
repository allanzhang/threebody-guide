import {demoMonths,sunAt,echo,game,domain,rounds,moves,simulate,riddles,quorum,members} from './lab.mjs';
const tabs=[...document.querySelectorAll('.tabs button')],panels=[...document.querySelectorAll('[data-test]')];
function show(id){
 const active=tabs.find(b=>b.id===id)||tabs[0];
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
 panels.forEach(el=>el.hidden=el.dataset.test!==active.id);
}
for(const b of tabs)b.onclick=()=>{show(b.id);history.replaceState(null,'','#'+b.id)};
show(location.hash.slice(1));
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
for(const el of panels){
 const inputs=[...el.querySelectorAll('.calibrate input')],chart=el.querySelector('.chart');
 if(!chart)continue;
 const row=(name,value,pct)=>{
   const div=document.createElement('div'),b=document.createElement('b');
   b.textContent=value;div.append(name,b);div.style.setProperty('--value',Math.min(100,Math.max(0,pct))+'%');chart.append(div);
 };
 function update(){
   chart.replaceChildren();
   const [a,b,c,d]=inputs.map(x=>{
     const v=+x.value;
     x.style.setProperty('--fraction',100*(v-x.min)/(x.max-x.min)+'%');x.parentElement.querySelector('output').textContent=v;
     return v;
   });
   switch(el.dataset.test){
    case 'signal':{
      const dates=echo(a,b);
      dates.forEach((y,i)=>row(['地球发射','对方收到','对方回复','地球收到'][i],y+' 年',100*(y-1971)/(dates[3]-1971)));
      chart.append('从发出到收到答复，共 '+(dates[3]-1971)+' 年。');break;
    }
    case 'choice':{
      const points=game(a,b,c);points[1]-=d;
      const options=['沉默','回应','清理'];
      points.forEach((s,i)=>row(options[i],Number(s.toFixed(1))+' 点',Math.abs(s)/2));
      chart.append('此组假设下，损失最低的选择为'+options.filter((_,i)=>points[i]===Math.min(...points)).join('、')+'。负数表示净收益。');break;
    }
    case 'domain':{
      const {seconds,trapped}=domain(a,b);
      row('局部光速',a+' km/s',a);row('逃逸速度',b+' km/s',b);
      row('跨越 1 天文单位',(seconds/86400).toFixed(1)+' 天',0);
      chart.append(trapped?'达到小说中的封闭条件，外界无法再收到离境信号。':'尚未达到封闭条件。尝试进一步降低局部光速。');break;
    }
    case 'slice':{
      const r=Math.sqrt(Math.max(0,b*b-a*a)),disc=document.createElement('i');
      disc.style.setProperty('--diameter',Math.abs(a)>b?'0px':Math.max(2,r*1.55)+'px');
      chart.append(disc);row('三维截面半径',Math.abs(a)>b?'不相交':r.toFixed(2),r);break;
    }
   }
 }
 el.querySelector('.reset').onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);update();if(el.dataset.test==='choice')run()};
 el.querySelector('.calibrate').oninput=()=>{update();if(el.dataset.test==='choice')run()};update();
}

const $=id=>document.getElementById(id);
const all=q=>[...document.querySelectorAll(q)];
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
}
all('[data-phase]').forEach((el,i)=>el.onclick=()=>phase(i));
const ballot=$('ballot');
function tally(value){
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
