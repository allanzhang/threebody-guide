import {replaceAddress} from './address.js';
import {network,settings,policies,duration,defaults} from './network.mjs';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const q=new URLSearchParams(location.search);
let config=settings(Object.fromEntries(q)),t=q.has('t')?Math.min(duration,Math.max(0,+q.get('t')||0)):10;
let sim,selected=null,positions=[],playing=false,last=0,raf,active=-1;
const chart=$('net-chart'),sites=$('net-sites'),timer=$('net-time'),play=$('net-play');
const signals=all('[data-setting]'),choices=all('[data-policy]'),endings=all('[data-ending]');
const press=(node,on)=>node.setAttribute('aria-pressed',String(on));
const palette={public:'#c3def7',reply:'#74ebc0',hello:'#9fd2ff',strike:'#ff804c'};
const policy=i=>Object.assign({},config,{policy:i});
function sync(){
 const params=new URLSearchParams({...config,t:Math.floor(t)});
 replaceAddress('?'+params+location.hash);
}
function viewing(on){
 playing=on;
 press(play,playing);play.textContent=on?'Ⅱ':'▶';play.setAttribute('aria-label',on?'暂停推演':'推进时间');
 cancelAnimationFrame(raf);
 if(on&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}
 else sync();
}
function frame(now){
 if(!playing||document.hidden)return;
 t=Math.min(duration,t+Math.min(now-last,100)/330);
 last=now;draw();
 if(t>=duration)viewing(false);else raf=requestAnimationFrame(frame);
}
function scrub(year){
 t=Math.min(duration,Math.max(0,year));viewing(false);draw();
}
function detail(){
 const site=sim.nodes[selected];
 const messages=sim.news.filter(row=>row.at<=t&&(!site||row.who===selected)).reverse();
 const title=site?site.name:'全知视角';
 $('net-title').textContent=title+'  /  第 '+Math.floor(t)+' 年';
 const lastRecord=sim.heard.findLast(r=>r.at<=t&&r.to===selected);
 const latest=messages[0];
 $('net-reason').textContent=latest?(site?'':sim.nodes[latest.who].name+' · ')+latest.text:'尚无新的来信';
 $('net-reading').textContent=!site?'选择星图中的文明，查看它当时拥有的技术，以及它从哪一年收到消息。':
    (site.offline<=t?'第 '+site.offline+' 年失去信号。':'本地技术 '+sim.tech(selected,Math.floor(t)).toFixed(2)+'。')+
    (lastRecord?' 上一次判断依据'+(lastRecord.leaked?'来自第三方转告，目标的技术未知。':'是第 '+lastRecord.start+' 年发出的读数 '+lastRecord.perceived.toFixed(2)+'，路上走了 '+(lastRecord.at-lastRecord.start)+' 年。'):' 没有可供判断的外部技术读数。');
 $('net-all').hidden=!site;
 const list=$('net-mail'),rows=messages;
 list.replaceChildren(...rows.map(({at,who,text,kind})=>{
   const item=document.createElement('li'),btn=document.createElement('button'),date=document.createElement('span');
   date.textContent=at+' 年 · '+sim.nodes[who].name;
   btn.append(date,document.createTextNode(text));
   btn.dataset.kind=kind;btn.onclick=()=>{selected=who;active=-1;scrub(at)};
   item.append(btn);return item;
 }));
 if(!rows.length){const li=document.createElement('li');li.textContent='没有到达当前观察者的消息。';list.append(li)}
}
function draw(){
 const state=sim.at(t);
 const important=(a,b)=>selected===null||a===selected||b===selected;
 let svg='';
 for(const {a,b} of state.links){
   const [x,y]=positions[a],[u,v]=positions[b];
   svg+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#70e4ce" stroke-opacity="'+(important(a,b)?.5:.077)+'"/>';
 }
 for(const {from,to,start,end,kind} of state.flying){
   const [x,y]=positions[from],[u,v]=positions[to],a=(t-start)/(end-start),b=Math.max(0,a-.2);
   const dx=x+a*(u-x),dy=y+a*(v-y);
   const hue=palette[kind],alpha=important(from,to)?.92:.11;
   svg+='<g opacity="'+alpha+'"><path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+hue+'" stroke-opacity=".45" stroke-dasharray="2 6"/><path d="M'+(x+b*(u-x))+' '+(y+b*(v-y))+'L'+dx+' '+dy+'" stroke="'+hue+'" stroke-width="2.2"/><circle cx="'+dx+'" cy="'+dy+'" r="4" fill="'+hue+'"/></g>';
 }
 chart.innerHTML=svg;
 const n=Math.floor(t);
 if(n===active)return;
 active=n;
 timer.value=n;timer.style.setProperty('--year',n/duration*100+'%');
 $('net-year').textContent='第 '+n+' 年';
 [state.alive,state.isolated,state.links.length,state.intercepted,state.flying.length].forEach((v,k)=>$('net-v-'+k).textContent=v);
 for(const site of sim.nodes){
   const btn=sites.children[site.id];
   const extinct=site.offline<=t,live=state.links.some(p=>p.a===site.id||p.b===site.id);
   btn.dataset.life=extinct?'off':live?'paired':'alone';
   btn.style.setProperty('--size',Math.min(18,9+Math.log(sim.tech(site.id,n))*3)+'px');
   btn.setAttribute('aria-label',site.name+'，'+(extinct?'熄灭':live?'已互联':'孤立'));
   press(btn,selected===site.id);
 }
 $('net-back').disabled=!sim.news.some(row=>row.at<n);
 $('net-forward').disabled=!sim.news.some(row=>row.at>n);
 detail();
}
function compare(){
 const stats=policies.map((_,i)=>(i===config.policy?sim:network(policy(i))).at(duration));
 endings.forEach((b,i)=>{
   const s=stats[i];
   b.querySelector('span').textContent=s.alive+' 个存续 · '+s.links.length+' 对互联';
   b.querySelector('small').textContent=s.isolated+' 个孤立，'+s.lost+' 个熄灭，'+s.flying.length+' 条仍在途中';
   press(b,i===config.policy);
 });
 const [s,a,b]=stats;
 $('net-observation').textContent='把三种选择都推进到第 120 年。'+
   (a.intercepted?'定向问候也被第三方转告了 '+a.intercepted+' 次。':'定向问候没有引起第三方转告。')+
   (b.alive<s.alive?'公开广播之后，共有 '+b.lost+' 个文明熄灭。':'这组条件下，公开广播没有令文明熄灭。')+
   '选择下面任一结果，在星图上回看。';
}
function build(){
 sim=network(config);
 choices.forEach((b,i)=>press(b,config.policy===i));
 signals.forEach(out=>{
   const key=out.dataset.setting,el=$('set-'+key);
   el.value=config[key];out.textContent=el.value+' '+el.dataset.unit;
   el.style.setProperty('--year',(el.value-el.min)/(el.max-el.min)*100+'%');
 });
 const bounds=key=>{
   const v=sim.nodes.map(n=>n[key]);return [Math.min(...v),Math.max(...v)];
 };
 const [x0,x1]=bounds('x'),[y0,y1]=bounds('y');
 const h=matchMedia('(max-width:540px)').matches?866:620;
 chart.setAttribute('viewBox','0 0 1000 '+h);
 const factor=Math.min(825/(x1-x0),(h-165)/(y1-y0));
 positions=sim.nodes.map(n=>[500+factor*(n.x-(x0+x1)/2),h/2-20+factor*(n.y-(y0+y1)/2)]);
 sites.replaceChildren(...sim.nodes.map(({name,id},i)=>{
   const b=document.createElement('button');b.style.left=positions[i][0]/10+'%';b.style.top=positions[i][1]/h*100+'%';
   const span=document.createElement('span');span.textContent=name;b.append(span);
   b.onclick=()=>{viewing(false);selected=selected===id?null:id;active=-1;draw()};
   return b;
 }));
 if(selected>=config.count)selected=null;
 active=-1;draw();compare();viewing(false);
}
signals.forEach(output=>{
 const key=output.dataset.setting,el=$('set-'+key);
 el.oninput=()=>{config[key]=+el.value;build()};
});
choices.forEach((b,i)=>b.onclick=()=>{config.policy=i;build()});
endings.forEach((b,i)=>b.onclick=()=>{
 config.policy=i;t=duration;selected=null;build();
 document.querySelector('.network').scrollIntoView();
});
$('net-all').onclick=()=>{selected=null;active=-1;draw()};
$('net-back').onclick=()=>scrub(sim.news.findLast(m=>m.at<Math.floor(t))?.at??0);
$('net-forward').onclick=()=>scrub(sim.news.find(m=>m.at>Math.floor(t))?.at??duration);
$('net-last').onclick=()=>scrub(duration);
timer.oninput=()=>scrub(+timer.value);
play.onclick=()=>{if(!playing&&t>=duration)scrub(0);viewing(!playing)};
$('net-reset').onclick=()=>{config={...defaults};t=0;selected=null;build()};
document.addEventListener('visibilitychange',()=>{if(playing)viewing(true)});
$('rules').addEventListener('toggle',()=>{if($('rules').open)viewing(false)});
function openRules(){if(location.hash==='#rules')$('rules').open=true}
matchMedia('(max-width:540px)').addEventListener('change',build);
window.addEventListener('hashchange',openRules);openRules();build();
