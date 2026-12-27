import {stage,ice,gold,tau} from './space/stage.js';
import {cloudRenderer} from './space/cloud.js';
import {journeys,watch,scenes} from './chronology.mjs';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const {base,events,links,archives}=JSON.parse($('skydata').textContent);
const index=new Map(events.map((ev,i)=>[ev.id,i]));
const qs=new URLSearchParams(location.search);
const range=$('time'), eye=$('eye'),route=$('route'), auto=$('auto'),canvas=$('model');
let saved={};
try{saved=JSON.parse(localStorage.getItem('cosmic-state'))||{}}catch{}
const start=qs.get('event')||saved.event;
let i=index.get(start)??index.get('solar-amplifier-launch');
const inRange=(x,max)=>Number.isInteger(+x)&&x>=0&&x<=max?+x:0;
eye.selectedIndex=inRange(qs.get('eye')??saved.eye,4);
route.selectedIndex=inRange(qs.get('route')??(qs.has('event')?0:saved.route),journeys.length-1);
let level=inRange(qs.get('depth')??(qs.has('event')?1:saved.depth),3);
let renderer,trail=[],playing=false,elapsed=0,markers=[],zoom=1;
try{renderer=cloudRenderer(canvas)}catch{canvas.hidden=true}
const has=id=>i>=index.get(id);
const before=id=>!has(id);
function sequence(){
 const ids=journeys[route.selectedIndex][1];
 trail=ids?ids.split(' ').map(id=>index.get(id)):events.map((_,n)=>n);
 range.max=trail.length-1;
 if(!trail.includes(i))i=trail[0];
}
function persist(){
 const state={event:events[i].id,eye:eye.selectedIndex,route:route.selectedIndex,depth:level};
 try{localStorage.setItem('cosmic-state',JSON.stringify(state))}catch{}
 history.replaceState(null,'','?'+new URLSearchParams(state));
}
function play(on){
 playing=on;elapsed=0;
 auto.textContent=on?'Ⅱ':'▶';auto.setAttribute('aria-pressed',String(on));auto.setAttribute('aria-label',on?'暂停播放':'自动播放');
 sky.run(on);
}
function shift(dir){
 const n=trail.indexOf(i)+dir;
 if(n>=0&&n<trail.length){i=trail[n];show()}else play(false);
}
function jump(id){
 i=index.get(id);play(false);
 if(!trail.includes(i)){route.selectedIndex=0;sequence()}
 show();
}
function focus(depth){
 level=Math.max(0,Math.min(depth,3));zoom=matchMedia('(prefers-reduced-motion: reduce)').matches?1:.73;
 sky.orient();show();
}
const arc=(id)=>base+'archives/'+id+'/';
function show(){
 const ev=events[i],pos=trail.indexOf(i);
 $('stamp').textContent=ev.yearLabel;$('moment').textContent=ev.title;
 $('dispatch').textContent=watch(events,i,eye.selectedIndex);
 $('read').href=base+'timeline/#'+ev.id;
 const shot=scenes.find(s=>s[2]===ev.id);
 const nearest=i===0?'four':has('mini-universe')?'end':has('outer-paper')?'foil':has('four-d-fragment')?'four':has('droplet-arrival')?'fleet':has('ice-lake')?'forest':'echo';
 $('replay').href=base+'scenes/?scene='+(shot?.[0]||nearest);
 range.value=pos;range.style.setProperty('--fraction',pos/(trail.length-1)*100+'%');
 range.setAttribute('aria-valuetext',ev.yearLabel+' '+ev.title);
 $('counter').textContent=(pos+1)+' / '+trail.length;
 $('prev').disabled=!pos;$('next').disabled=pos===trail.length-1;
 for(const b of all('[data-era]')){
   if(b.dataset.era===ev.eraId)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 const destroyed=has('folded-home'),ruin=has('trisolaris-destroyed'),remote=has('galaxy-era-meeting'),late=has('mini-universe');
 const sun=destroyed?'二维太阳系':'太阳系', tri=ruin?'三体遗迹':'三体星系';
 const a=[sun,destroyed?'pluto':'earth',[-.66,-.24,.29]],b=[tri,'three',[.63,.29,-.18]];
 let locations=[
   [a,b,...(late?[['647 号入口','pocket',[.24,-.65,.4]]]:remote?[['DX3906','dx',[.26,-.65,.4]]]:has('zhang-beihai-escape')?[['星舰人类','exiles',[.03,-.74,.2]]]:[])],
   [a,b,...(remote?[['蓝星','blue',[.25,-.62,.1]],['灰星','gray',[.81,-.35,.1]]]:has('chase')?[['广播船','gravity',[-.22,-.62,.4]]]:has('dark-battle')?[['蓝色空间号','space',[-.22,-.62,.4]]]:has('zhang-beihai-escape')?[['自然选择号','selection',[-.22,-.62,.4]]]:[])],
   [[destroyed?'二维遗迹':'太阳','earth',[0,0,0]],['地球','coast',[.42,.19,0]],['冥王星','pluto',[-.97,-.43,.1]],...(has('droplet-arrival')?[['舰队阵列','field',[.7,-.29,.3]]]:[])],
   destroyed?[['地球遗迹','pluto',[0,0,0]]]:[['红岸基地','coast',[.19,.64,.62]]]
 ][level];
 if(late&&level===1)locations=[['647 号宇宙','pocket',[0,0]],['大宇宙','return',[-.56,.5]]];
 $('markers').replaceChildren();
 markers=locations.map(([label,id,p])=>{
   const link=document.createElement('a');link.href=arc(id);link.textContent=label;$('markers').append(link);return {link,p};
 });
 $('traces').replaceChildren();
 for(const [a,b] of links.filter(l=>l.includes(ev.id))){
   const past=ev.id===b,other=past?a:b;
   const button=document.createElement('button');button.textContent=(past?'前情 · ':'后续 · ')+events[index.get(other)].title;
   button.onclick=()=>jump(other);$('traces').append(button);
 }
 const matches=archives.filter(a=>a.events.includes(ev.id));
 for(const record of matches.slice(-2)){
   const link=document.createElement('a');link.href=arc(record.id);link.textContent=record.name+' ↗';$('traces').append(link);
 }
 all('[data-level]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===level)));
 document.dispatchEvent(new CustomEvent('scene',{detail:level+1}));
 elapsed=0;persist();sky.request();
}
function paint({width:w,height:h,dpr,unit:r,project:P,star,ring,line,c,time:t,dt,yaw,pitch,static:fixed}){
 if(!w||!h||!markers.length)return;
 if(playing&&!document.querySelector('dialog[open]')&&(elapsed+=dt*1000)>+$('pace').value)shift(1);
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 zoom+=Math.min(1,dt*6)*(1-zoom);
 const flat=has('folded-home'),gone=has('trisolaris-destroyed'),late=has('mini-universe');
 const model=['galaxy',late?'horizon':flat?'relics':gone?'remnants':'trisolaris',flat?'paper':'au',flat?'paper':'earth'][level];
 renderer?.paint({id:model,scale:zoom*(level===0?1.37:level===1?.82:1),yaw,pitch,time:t,opacity:level===1?.45:1,dpr});
 const origin=P([0,0]);
 if(level===0){
   star(origin,r*.59,gold,.52);
   for(let m=0;m<3;m++)ring(origin,r*(.52+.39*m),'#99cdf62a',.42,-.36);
 }
 if(level===2&&!flat){
   for(let k=1;k<9;k++){
     const path=[];
     for(let n=0;n<=100;n++){const u=tau*n/100;path.push(P([Math.cos(u)*k*.14,Math.sin(u)*k*.073,Math.sin(u)*k*.1]))}
     line(path,'#c1e6ff42');
     star(path[(k*29+Math.floor(t*.8))%100],k===5?15:7,k%2?ice:gold);
   }
   star(origin,r*.33,gold);
 }
 if(level===3&&!flat){ring(origin,r*.908,'#8bd9ff66');ring(origin,r*.95,'#8bd9ff24')}
 const projected=markers.map(m=>P(m.p,zoom));
 const active=[-1,0,1,2,1][eye.selectedIndex];
 if(level<2&&!(late&&level===1)){
   const [a,b,d]=projected;
   const lerp=(a,b,f)=>a.map((x,j)=>x+(b[j]-x)*f);
   const path=(from,to,hue,phase)=>{
     c.setLineDash([3,5]);line([from,to],hue+'b0');c.setLineDash([]);
     const point=lerp(from,to,phase);
     line([lerp(from,to,Math.max(0,phase-.12)),point],hue,1.6);
     star(point,13,hue);
     ring(point,5+phase*26,hue+'63');
   };
   const f=fixed?.6:t*.13%1;
   if(has('solar-amplifier-launch')&&before('trisolaran-reply')){
     const back=has('listener-warning');path(back?b:a,back?a:b,back?gold:ice,f);
   }else if(has('trisolaran-reply')&&before('luo-ji-deterrence')){
     if(before('trisolaran-fleet-launch'))path(a,b,ice,f);
   }else if(late||has('galaxy-era-meeting')){if(d)path(a,d,ice,f)}
   else if(has('broadcast-of-coordinates')&&before('message-arrives')&&d){
     for(let n=0;n<3;n++)ring(d,r*((f+n/3)%1)*1.25,'#99e2ff4a');
     path(d,a,ice,f);
   }else if(has('luo-ji-deterrence')&&!gone)line([a,b],'#91dafa75');
   if(has('first-departure')&&before('luo-ji-deterrence')){
     // 按叙事阶段定位远征舰队。探测器先于舰队抵达。
     const front=has('future-city')?.51:has('great-ravine')?.26:has('crisis-era-begins')?.11:.035;
     for(let row=0;row<5;row++)for(let j=0;j<=row;j++){
       const q=lerp(b,a,front+.02*f-.011*row);
       q[1]+=(j-row/2)*r*.017;star(q,4.4,gold);
     }
     if(has('droplet-arrival'))star([a[0]+12,a[1]-7],12,'#ffffff');
   }
   if(gone){
     const pulse=(fixed?.5:(t*.16)%1);
     ring(b,r*(.09+.13*pulse),'#ff995755');
     star(b,22,'#c1957a',.34);c.fillStyle='#02050c';c.beginPath();c.arc(b[0],b[1],7,0,tau);c.fill();
   }
   if(flat){
     for(let k=0;k<7;k++)ring(a,r*(.04+.019*k),'#eeb26c8a',.22,-.46);
   }
   if(!gone){star(b,r*.22,gold);for(const j of [0,1,2])star([b[0]+r*.084*Math.cos(j*2.1+t*.2),b[1]+r*.084*Math.sin(j*2.1+t*.2)],r*.067,j?gold:ice)}
   if(!flat)star(a,r*.21,ice);
 }
 let boxes=[];
 markers.forEach(({link},n)=>{
   const p=projected[n],color=n===1?gold:ice;
   const relic=level<2&&!(late&&level===1)&&((n===0&&flat)||(n===1&&gone));
   if(!relic)star(p,16,color);
   ring(p,n===active?17:9,color+'cc');
   if(n===active)ring(p,24,color+'77');
   let half=link.offsetWidth/2;
   const x=Math.max(half,Math.min(w-half,p[0]+(p[0]<w/2?-30:30)));
   let y=Math.min(h-56,Math.max(40,p[1]-18));
   for(const q of boxes)if(Math.abs(q.x-x)<half+q.half&&Math.abs(q.y-y)<35)y=q.y<82?q.y+36:q.y-36;
   link.style.left=x+'px';link.style.top=y+'px';boxes.push({x,y,half});
   markers[n].point=p;
   line([p,[x,y-2]],color+'78');
 });
}
const sky=stage($('optic'),paint,dir=>focus(level+dir));
$('optic').addEventListener('click',e=>{
 const rect=e.currentTarget.getBoundingClientRect();
 const hit=markers.find(({point:p})=>p&&Math.hypot(e.clientX-rect.left-p[0],e.clientY-rect.top-p[1])<15);
 if(hit&&!sky.moved())hit.link.click();
});
sequence();show();
all('[data-level]').forEach(b=>b.onclick=()=>focus(+b.dataset.level));
$('reset').onclick=()=>sky.orient();
$('prev').onclick=()=>{play(false);shift(-1)};
$('next').onclick=()=>{play(false);shift(1)};
auto.onclick=()=>{if(!playing&&i===trail.at(-1)){i=trail[0];show()}play(!playing)};
range.oninput=()=>{play(false);i=trail[+range.value];show()};
route.onchange=()=>{play(false);sequence();i=trail[0];show()};
eye.onchange=()=>{show();sky.orient([0,-.28,.33,.15,-.4][eye.selectedIndex],eye.selectedIndex===4?.55:0)};
all('[data-era]').forEach(b=>b.onclick=()=>jump(events.find(e=>e.eraId===b.dataset.era).id));
