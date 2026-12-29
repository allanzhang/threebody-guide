import {replaceAddress} from './address.js';
import {localStamp} from './signals.mjs';
import {scenePath} from './cues.mjs';
import {remember} from './journal.js';
import {createSky} from './space/atlas-render.js';
import {journeys,sceneFor,logFor,fleetRoute} from './chronology.mjs';
import {ruler,depths,parseItinerary,routeKeys,stateAt,toRail,fromRail,nearestLayer,storyLens,logMin,logMax} from './atlas.mjs';
import {tracks,dateRatio,ratioYear,nearestDate,readingsFor} from './clocks.mjs';

const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const {base,events,links,archives}=JSON.parse($('skydata').textContent);
const index=new Map(events.map((ev,i)=>[ev.id,i]));
const qs=new URLSearchParams(location.search);
const range=$('time'),eye=$('eye'),route=$('route'),dial=$('dial'),auto=$('auto');
const parse=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
const saved=['event','via','route','clock','eye','log','depth'].some(k=>qs.has(k))?{}:parse('cosmic-state',{});
const int=(s,max,d=0)=>s!=null&&Number.isInteger(+s)&&s>=0&&s<=max?+s:d;
const customSlot=journeys.length;
let initialized=false,follow=qs.has('follow')?qs.get('follow')==='1':qs.has('depth')||qs.has('log')?false:saved.follow??true;
let custom=parseItinerary(qs.get('via')||saved.via||parse('cosmic-path',''),events);
let draft=[],trail=[],playing=false,elapsed=0,dates=[],steps=[];
eye.selectedIndex=int(qs.get('eye')??saved.eye,eye.length-1);
route.selectedIndex=qs.has('via')&&custom.length?customSlot:int(qs.get('route')??saved.route,custom.length?customSlot:customSlot-1);
dial.selectedIndex=int(qs.get('clock')??saved.clock,tracks.length-1);
let level=int(qs.get('depth')??saved.depth,5,1);
const anchorLog=level=>ruler[depths.find(d=>d[0]===level)[2]].log;
const logParam=qs.get('log')??saved.log;
let physical=logParam!=null&&Number.isFinite(+logParam);
let log=physical?Math.min(logMax,Math.max(logMin,+logParam)):anchorLog(level);
let i=index.get(qs.get('event')||saved.event)??(route.selectedIndex||dial.selectedIndex?null:index.get('solar-amplifier-launch'));
const eraBtns=all('[data-era]'),lensBtns=all('[data-level]');
const sky=createSky(base,dt=>{
 if(playing&&!document.querySelector('dialog[open]')&&(elapsed+=dt*1000)>+$('pace').value)shift(1);
},dir=>{
 if(physical){
   const here=ruler.findIndex(r=>r.log>=log-.002);
   const target=dir>0?here-1:here+(Math.abs(log-ruler[here]?.log)<.002?1:0);
   setLength(ruler[Math.max(0,Math.min(ruler.length-1,target))].log,true);
 }else{
   const depth=depths[depths.findIndex(d=>d[0]===level)+dir];
   if(depth)focus(depth[0]);
 }
},n=>focus(n));
function sequence(reset=false){
 let keys=routeKeys(events,route.selectedIndex,dial.selectedIndex,eye.selectedIndex,custom);
 if(!keys.length){
   dial.selectedIndex=0;route.selectedIndex=0;
   keys=routeKeys(events,0,0,eye.selectedIndex);
 }
 // 没有交集的路线保留名称，但不把用户送到无记录的空白表。
 for(const [n,option] of [...route.options].entries()){
   option.disabled=n!==customSlot&&!routeKeys(events,n,0,eye.selectedIndex,custom).length;
 }
 for(const [n,option] of [...dial.options].entries())option.disabled=n>0&&!routeKeys(events,0,n,eye.selectedIndex).length;
 trail=keys.map(key=>index.get(key));
 const era=dial.selectedIndex===1;
 dates=era?tracks[1].filter(row=>keys.includes(row[0])):[];
 steps=era?dates.map(row=>Math.round(dateRatio(row[1])*1e6)):trail.map((_,n)=>n);
 range.min=steps[0];range.max=steps.at(-1);range.disabled=trail.length===1;
 auto.disabled=trail.length===1;
 $('ticks').replaceChildren(...steps.filter((v,n)=>era||!n||events[trail[n-1]].eraId!==events[trail[n]].eraId).map(v=>{
   const tick=document.createElement('i');tick.style.left=fraction(v);return tick;
 }));
 if(reset||i==null)i=trail[0];
}
const fraction=v=>((v-steps[0])/Math.max(1,steps.at(-1)-steps[0])*100)+'%';
function persist(){
 const state={event:events[i].id,follow:+follow,eye:eye.selectedIndex,route:route.selectedIndex,depth:level,clock:dial.selectedIndex};
 if(physical)state.log=+log.toFixed(4);
 if(route.selectedIndex===customSlot)state.via=custom.join(',');
 save('cosmic-state',state);
 const params=new URLSearchParams(state);
 replaceAddress('?'+params);
}
function play(on){
 playing=on;elapsed=0;
 auto.textContent=on?'Ⅱ':'▶';auto.setAttribute('aria-pressed',String(on));auto.setAttribute('aria-label',on?'暂停播放':'自动播放');
 sky.run(on);
}
function cursor(){
 const exact=trail.indexOf(i);
 if(exact>=0)return exact;
 return trail.findLastIndex(n=>n<i);
}
function shift(dir){
 const here=cursor(),n=dir<0&&trail[here]!==i?here:here+dir;
 if(n>=0&&n<trail.length){i=trail[n];show()}else play(false);
}
function jump(id,unmask=false){
 i=index.get(id);play(false);
 if(unmask)eye.selectedIndex=0;
 if(!trail.includes(i)||unmask){route.selectedIndex=0;dial.selectedIndex=0;sequence()}
 show();
}
function setLength(next,smooth=false){
 follow=false;log=next;level=nearestLayer(log);physical=true;refresh(smooth);
}
function focus(n){
 follow=false;level=n;log=anchorLog(n);physical=false;
 sky.orient();refresh(true);
}
function refresh(smooth=false){
 const s=stateAt(events,i,eye.selectedIndex);
 $('match-event').setAttribute('aria-pressed',String(!!follow));
 $('match-event').title=follow?'跟随事件切换尺度，点击固定当前尺度':'跟随事件切换尺度';
 $('match-event').setAttribute('aria-label',$('match-event').title);
 document.querySelector('[data-sky]').dataset.eye=s.eye;
 document.dispatchEvent(new CustomEvent('scene',{detail:[0,1,2,3,4,2][level]}));
 document.dispatchEvent(new CustomEvent('observer',{detail:s.eye}));
 $('length').value=toRail(log);
 $('length').setAttribute('aria-valuetext','10 的 '+log.toFixed(2)+' 次方米');
 $('metric').textContent=physical?'返回航线':'距离比例';
 $('metric').setAttribute('aria-pressed',String(physical));
 $('map-hint').textContent=physical?'下方横尺按距离等比 · 上方点云为各尺度形态示意 · 拖动标尺连续缩放':
    eye.selectedIndex?'仅显示此端的观测 · 星标显示观测来源 · 切回全知可打开档案':
    '拖动旋转 · 点击星标进入档案 · 方位与航迹为情节示意';
 lensBtns.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===level)));
 document.querySelector('[data-sky]').dataset.lens=level;
 sky.update(s,level,physical,log,smooth);
 persist();
}
function addTrace(label,id){
 const button=document.createElement('button');button.textContent=label;
 button.onclick=()=>jump(id);$('traces').append(button);
}
function show(){
 const ev=events[i],pos=cursor(),exact=trail[pos]===i;
 const who=eye.selectedIndex,s=stateAt(events,i,who),logbook=s.record;
 $('stamp').textContent=localStamp(ev,who,logbook.seen);
 $('moment').textContent=logbook.title;
 $('dispatch').textContent=logbook.text;
 $('signal').hidden=!who;
 $('signal').textContent=who?[logbook.via,logbook.asset,logbook.task].join('  ·  '):'';
 if(who&&!logbook.seen&&s.i>=0)$('signal').textContent='沿用上一份记录 · '+logFor(who).get(s.sourceId).title+'  /  '+logbook.asset;
 const cut=sceneFor(ev.id);
 const visual=$('map-visual');
 visual.hidden=!!who;
 visual.replaceChildren();
 for(const key of ['zoom','heading','info','note'])delete visual.dataset[key];
 if(!who){
   const img=new Image();img.src=ev.picture.thumb;img.alt=ev.title;
   visual.append(img);
   Object.assign(visual.dataset,{zoom:ev.picture.src,heading:ev.title,info:ev.yearLabel+' · '+ev.picture.where,note:ev.picture.caption});
 }
 $('map-story').hidden=$('read').hidden=$('guide').hidden=!!who;
 $('map-story').textContent=who?'':'故事主线 · '+ev.topic+' ↗';
 $('reveal').hidden=!who;
 $('replay').hidden=!!who||!cut;
 for(const node of [$('read'),$('guide'),$('replay'),$('map-story')])node.removeAttribute('href');
 if(!who){
   remember("event:"+ev.id);
   $('map-story').href=base+'story/#'+ev.story;
   $('read').href=base+'timeline/#'+ev.id;
   $('guide').href=base+'reader/?part='+ev.part;
   if(cut)$('replay').href=base+scenePath(cut[0],ev.id).slice(1);
 }
 const values=readingsFor(ev,dial.selectedIndex);
 $('timing').textContent=who?(who===4?'67 年检索旧通信 · 不代表当年同步收到':exact?'本端可得信息 · 不含其他文明的现场实况':'未收入本端航线 · 前后键可查相邻记录'):
   !dial.selectedIndex&&s.fleet?'危机纪元 '+s.fleet.year+' 年 · 第一舰队距太阳系 '+s.fleet.remaining.toFixed(2)+' 光年':
   values?values.join('  ·  '):'按叙事节点前进 · 相邻事件的真实间隔不同';
 const step=steps[Math.max(0,pos)];
 range.value=step;range.style.setProperty('--fraction',fraction(step));
 range.setAttribute('aria-valuetext',$('stamp').textContent+' '+logbook.title);
 $('counter').textContent=(exact?pos+1:'—')+' / '+trail.length;
 $('prev').disabled=pos<0||pos===0&&exact;$('next').disabled=pos===trail.length-1;
 for(const b of eraBtns){
   const first=events.find(e=>e.eraId===b.dataset.era&&(!who||logFor(who).has(e.id)));
   b.disabled=!first;b.dataset.to=first?.id||'';
   if(b.dataset.era===ev.eraId)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 $('traces').replaceChildren();
 if(who){
   const previous=trail.slice(0,exact?pos:pos+1).at(-1);
   if(previous!=null)addTrace('上一份记录 · '+logFor(who).get(events[previous].id).title,events[previous].id);
 }else{
   const related=links.filter(([a,b])=>a===ev.id||b===ev.id);
   const rank=([a,b,kind])=>kind==='parallel'?0:kind==='echo'?1:2;
   const score=link=>rank(link)*1e4+Math.abs(index.get(link[0])-index.get(link[1]));
   const unique=new Map();
   for(const edge of related.sort((x,y)=>score(x)-score(y))){
     const [a,b,kind]=edge;
     const label=kind==='parallel'?'对照纪年':kind==='echo'?'呼应':b===ev.id?'前情':'后续';
     if(!unique.has(label))unique.set(label,a===ev.id?b:a);
   }
   for(const [label,key] of [...unique].slice(0,3))addTrace(label+' · '+events[index.get(key)].title,key);
   const archive=archives.filter(a=>a.events.includes(ev.id)).sort((x,y)=>x.events.length-y.events.length)[0];
   if(archive){
     const a=document.createElement('a');a.href=base+'archives/'+archive.id+'/';a.textContent=archive.name+' ↗';$('traces').append(a);
   }
 }
 const old=level;
 if(follow&&!physical){
   level=route.selectedIndex===fleetRoute&&!who&&!dial.selectedIndex?1:storyLens(s);
   log=anchorLog(level);
 }
 elapsed=0;refresh(initialized&&old!==level);
 initialized=true;
}
range.oninput=()=>{
 play(false);
 const at=dial.selectedIndex===1?dates.indexOf(nearestDate(ratioYear(+range.value/1e6),dates)):+range.value;
 i=trail[at];show();
};
range.onkeydown=e=>{
 if(dial.selectedIndex!==1||!e.key.startsWith('Arrow'))return;
 e.preventDefault();play(false);shift(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1);
};
$('length').oninput=e=>setLength(fromRail(Number(e.currentTarget.value)));
$('metric').onclick=()=>physical?focus(level):setLength(log);
$('reset').onclick=()=>sky.orient();
$('match-event').onclick=()=>{follow=!follow;if(follow)physical=false;show()};
const scope=document.querySelector('.telescope'),expand=$('expand-sky');
function expanded(){
 const active=document.fullscreenElement===scope||scope.classList.contains('windowed');
 expand.title=active?'退出全屏星图':'全屏星图';
 expand.setAttribute('aria-label',expand.title);
 expand.setAttribute('aria-pressed',String(active));expand.textContent=active?'×':'⛶';
 if(!active&&scope.classList.contains('quiet'))$('veil').click()
}
expand.onclick=async()=>{
 if(document.fullscreenElement===scope){await document.exitFullscreen();return}
 if(scope.requestFullscreen&&!scope.classList.contains('windowed')){
   try{await scope.requestFullscreen();return}catch{}
 }
 scope.classList.toggle('windowed');expanded();
};
$('veil').onclick=()=>{
 const quiet=scope.classList.toggle('quiet');
 $('veil').setAttribute('aria-pressed',String(quiet));
 $('veil').title=$('veil').textContent=quiet?'显示界面':'净画面';
};
document.addEventListener('fullscreenchange',expanded);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(scope.classList.contains('quiet'))$('veil').click();
   else if(scope.classList.contains('windowed')){scope.classList.remove('windowed');expanded()}
 }
 if(expand.getAttribute('aria-pressed')==='true'&&!e.target.closest('input,button,a,select')){
   if(e.code==='Space'){e.preventDefault();auto.click()}
   if(['PageUp','PageDown'].includes(e.key)){e.preventDefault();play(false);shift(e.key==='PageUp'?-1:1)}
 }
});
$('prev').onclick=()=>{play(false);shift(-1)};
$('next').onclick=()=>{play(false);shift(1)};
auto.onclick=()=>{if(!playing&&i===trail.at(-1)){i=trail[0];show()}play(!playing)};
$('reveal').onclick=()=>jump(events[i].id,true);
lensBtns.forEach(b=>b.onclick=()=>focus(+b.dataset.level));
eraBtns.forEach(b=>b.onclick=()=>{if(b.dataset.to)jump(b.dataset.to)});
$('compare').onclick=()=>{play(false);$('calendar').showModal()};
all('[data-jump]').forEach(b=>b.onclick=()=>{$('calendar').close();jump(b.dataset.jump,true)});
all('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
route.onchange=()=>{
 play(false);
 if(route.selectedIndex===customSlot&&!custom.length){
   route.selectedIndex=0;openPlan();return;
 }
 dial.selectedIndex=0;follow=true;physical=false;
 if(route.selectedIndex===customSlot)eye.selectedIndex=0;
 sequence(true);show();
};
dial.onchange=()=>{play(false);follow=true;physical=false;route.selectedIndex=0;sequence(true);show()};
eye.onchange=()=>{
 play(false);sequence();show();
 sky.orient([0,-.28,.33,.15,-.4,.28][eye.selectedIndex],eye.selectedIndex===4?.55:0);
};
function edit(){
 $('stops').replaceChildren(...draft.map((id,j)=>{
   const li=document.createElement('li'),name=document.createElement('span');
   name.textContent=(j+1)+'　'+events[index.get(id)].title;li.append(name);
   for(const [dir,text,label] of [[-1,'↑','上移'],[1,'↓','下移'],[0,'×','移除']]){
     const b=document.createElement('button');b.textContent=text;
     b.setAttribute('aria-label',label+name.textContent);b.disabled=!!dir&&!draft[j+dir];
     b.onclick=()=>{if(!dir)draft.splice(j,1);else [draft[j],draft[j+dir]]=[draft[j+dir],draft[j]];edit()};
     li.append(b);
   }
   return li;
 }));
 $('take-route').disabled=!draft.length;
 $('copy-route').disabled=!draft.length;
 $('add-stop').disabled=draft.includes($('stop').value)||draft.length>=36;
 $('manual-link').hidden=true;
 $('saved-route').textContent=draft.length+' / 36 个时刻 · '+(draft.length?'上移、下移可以改变播放顺序':'选择一个时刻开始编排');
}
function openPlan(){
 play(false);draft=[...custom];$('stop').value=events[i].id;edit();$('itinerary').showModal();
}
$('plan').onclick=openPlan;
$('stop').onchange=edit;
$('add-stop').onclick=()=>{if(draft.length<36&&!draft.includes($('stop').value))draft.push($('stop').value);edit()};
$('clear-route').onclick=()=>{draft=[];edit()};
$('take-route').onclick=()=>{
 custom=[...draft];save('cosmic-path',custom.join(','));route.selectedIndex=customSlot;
 follow=true;physical=false;eye.selectedIndex=dial.selectedIndex=0;$('itinerary').close();sequence(true);show();
};
$('copy-route').onclick=async()=>{
 const url=new URL(location.pathname,location.origin);
 url.search=new URLSearchParams({via:draft.join(','),event:draft[0],follow:1});
 try{await navigator.clipboard.writeText(url.href);$('saved-route').textContent='已复制航线链接'}
 catch{const manual=$('manual-link');manual.value=url.href;manual.hidden=false;manual.select();$('saved-route').textContent='选择下方链接复制'}
};
sequence();show();

let hideDelay;
function wakeTools(){
 if(!scope.classList.contains('quiet'))return;
 scope.classList.add('awake');clearTimeout(hideDelay);
 hideDelay=setTimeout(()=>scope.classList.remove('awake'),1700);
}
scope.addEventListener('pointermove',wakeTools,{passive:true});
scope.addEventListener('pointerdown',wakeTools,{passive:true});
$('veil').addEventListener('click',()=>{
 wakeTools();
 document.getElementById('optic').focus({preventScroll:true});
});
