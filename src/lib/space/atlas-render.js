import {stage,ice,gold,tau} from './stage.js';
import {cloudRenderer} from './cloud.js';
import {threeSuns} from './models.mjs';
import {ruler,markersFor,insetFor,metric,nearestScale,formatLength,logMin,logMax} from '../atlas.mjs';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lerp=(a,b,k)=>a+(b-a)*k;
const blend=(a,b,k)=>a.map((x,j)=>lerp(x,b[j],k));
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const small=(n)=>n<.001?n.toExponential(1):String(Number(n.toPrecision(3)));
function cloudId(s,level){
 if(s.blind||s.listening&&level===3)return 'void';
 if(level===1){
   if(s.final)return 'seed';
   if(s.late)return 'pocket';
   if(s.noCoordinates)return s.eye===2?'triple':s.eye===1?'lone':'galaxy';
   if(!s.earthKnown)return s.triKnown?'triple':'galaxy';
   if(!s.triKnown)return 'lone';
   return s.flat?'relics':s.dead?'remnants':s.signal&&!s.noCoordinates?'trisolaris':'adjacent';
 }
 if((level===2||level===3)&&(!s.earthKnown||s.noCoordinates&&s.eye===2))return 'void';
 if(level===2)return s.flat?'plane':'au';
 if(level===3){
   if(s.flatEarth)return 'plane';
   if(insetFor(s)==='game')return s.has('triple-sun')?'game':'night';
   if(insetFor(s)==='fable')return 'fable';
   return 'earth';
 }
 return level===0?'galaxy':level===5?'proton':'horizon';
}
const hueFor=id=>['three','three-ruins','sun','web','seed','flat','coast','micro','pocket','jupiter'].includes(id)?gold:ice;
function projection(visible,project,w,h,unit){
 const points=visible.map(m=>project(m.p));
 const boxes=[];
 for(const [i,{node}] of visible.entries()){
   const p=points[i],half=node.offsetWidth/2+2,leader=clamp(unit*.1,21,36);
   const x=clamp(p[0]+(p[0]<w/2?-leader:leader),half+3,w-half-3);
   const y=clamp(p[1]-13,74,h-13);
   const candidates=[];
   for(const d of [0,1,-1,2,-2,3,-3,4,-4]){
     const ny=clamp(y+d*36,72,h-12);
     const collisions=boxes.filter(box=>Math.abs(box.x-x)<half+box.half&&Math.abs(box.y-ny)<35).length;
     candidates.push({x,y:ny,half,cost:collisions*500+Math.abs(d)*36});
   }
   const label=candidates.sort((a,b)=>a.cost-b.cost)[0];
   boxes.push(label);
 }
 return {points,boxes};
}
// 物理标尺允许自由探索，未知的目的地不在上面提前出现。
function scaleAllowed(id,s){
 if(!s.eye)return true;
 if(id==='trisolaris')return s.pairKnown;
 if(id==='dx3906')return s.dxKnown;
 if(['earth','sun','au','oort','fast'].includes(id))return s.earthKnown&&!s.listening&&!(s.noCoordinates&&s.eye===2);
 if(id==='probe')return s.has('droplet-arrival')&&!s.listening;
 return true;
}
function drawMetric(f,log,renderer,state){
 const {c,width:w,height:h,yaw,pitch,time,dpr,star,line,ring}=f;
 const span=w*.76,left=w*.12,y=h*.77;
 const m=metric(log,span);
 const {lo,hi,mix}=m;
 const t=mix*mix*(3-2*mix);
 const draw=(id,scale,opacity,overlay=false)=>renderer?.paint({id:scaleAllowed(id,state)?id:'void',scale,yaw,pitch,opacity,dpr,time,overlay});
 if(lo===hi||t>.9999)draw(hi.id,.86,.88);
 else{
   draw(lo.id,.86*Math.pow(2.8,-mix),.88*(1-t));
   if(t>.0001)draw(hi.id,.86*Math.pow(3,1-mix),.88*t,true);
 }
 // 上方是局部归一化点云，下方横尺可直接量取投影距离。小于一像素时合并标签。
 const scale=nearestScale(log);
 const meter=log<14?ruler.filter(r=>r.log<14&&scaleAllowed(r.id,state)).map(r=>[r.name,r.metres]):
   [['日地',1.495978707e11],['三体',null,m.pair],['DX3906',null,m.dx],['银河直径',null,m.disk]]
    .filter((_,i)=>scaleAllowed(['au','trisolaris','dx3906','galaxy'][i],state));
 const entries=meter.map(([label,metres,n])=>[label,n??metres*span/m.metres]).filter(([,x])=>x<=span*1.001&&x>=1);
 const haze=c.createLinearGradient(0,y-36,0,h);haze.addColorStop(0,'#04091500');haze.addColorStop(.49,'#040915bf');haze.addColorStop(1,'#04091580');c.fillStyle=haze;c.fillRect(0,y-36,w,h-y+36);
 c.save();c.font=(w<520?'11px':'13px')+' system-ui';c.textAlign='center';
 line([[left,y],[left+span,y]],'#bbd6e782');
 for(let i=0;i<=10;i++){
   const x=left+i*span*.1;line([[x,y-3],[x,y+4]],'#d1e7ff7a');
 }
 star([left,y],14,gold);ring([left,y],5,'#ffa449aa');
 c.fillStyle='#c5d5e4';c.fillText('0',left,y+19);
 let last=-100;
 for(const [label,d] of entries){
   if(last>0&&d-last<52)continue;
   const x=left+d;
   star([x,y],11,ice);line([[x,y-12],[x,y+7]],'#cbeaff');
   c.fillText(label,clamp(x,42,w-42),y-16);last=d;
 }
 c.textAlign='right';c.fillText(formatLength(log),left+span,y+19);
 c.restore();
 const note=!scaleAllowed(scale.id,state)?'本端没有对应的定位记录':state.pairKnown&&m.pair<=span*1.01&&log>15?
  '两星相距 '+small(m.pair)+' 像素'+(m.pair<1?' · 合并为一个光点':' · 约 4 光年'):
  scale.name+' · '+scale.measure+' '+scale.label;
 if($('scale-note').textContent!==note)$('scale-note').textContent=note;
}
function drawTraces(f,s,places,points){
 const {unit:r,c,star,ring,line,time:t,static:fixed}=f;
 const get=(...ids)=>points[places.findIndex(p=>ids.includes(p.id))];
 const a=get('solar','flat'),b=get('three','three-ruins'),d=get('gravity'),x=get('dx','blue');
 const phase=fixed?.62:(t*.138)%1;
 const send=(from,to,hue)=>{
   if(!from||!to)return;
   c.setLineDash([3,6]);line([from,to],hue+'b5');c.setLineDash([]);
   const p=blend(from,to,phase);
   line([blend(from,to,Math.max(0,phase-.14)),p],hue,1.8);
   star(p,19,hue);
   ring(p,6+phase*27,hue+'85');
 };
 if(s.signal==='warning')send(b,a,gold);
 if(['answer','outbound'].includes(s.signal))send(a,b,ice);
 if(s.signal==='escape')send(a,x,gold);
 const vessel=get('selection','space','gravity','exiles'),nh=get('nh');
 if(vessel&&a&&!s.flat&&!s.listening){
   const route=[a,vessel,...(nh?[nh]:[])];
   c.setLineDash([5,5]);line(route,'#8fd4ff76');c.setLineDash([]);
   if(nh)send(vessel,nh,gold);
   if(!nh&&get('selection'))send(a,vessel,ice);
 }
 if(s.until('second-armada','message-arrives')&&a&&b&&(s.eye===1||s.eye===2||!s.eye)){
   for(let j=0;j<5;j++){
      const trace=blend(b,a,.33+phase*.19+j*.045);
      const end=blend(b,a,.25+phase*.19+j*.045);
      trace[1]+=14+j*4;end[1]+=14+j*4;
      line([trace,end],'#e8ececbc');star(trace,8,ice);
   }
 }
 if(s.signal==='broadcast'&&d){
   for(let k=0;k<3;k++)ring(d,r*((phase+k/3)%1)*1.4,'#99e2ff60');
   send(d,a,ice);
 }
 if(s.signal==='deterrence'&&a&&b)line([a,b],'#96ddfc95');
 if(s.departing&&a&&b){
   for(let row=0;row<6;row++)for(let j=0;j<=row;j++){
     const q=blend(b,a,s.advance+(s.fleet?0:.02*phase)-.011*row);
     q[1]+=(j-row/2)*r*.021;star(q,4.8,gold);
   }
   if(s.has('droplet-arrival'))star([a[0]+14,a[1]-8],14,'#ffffff');
 }
 if(s.dead&&b){
   ring(b,r*(.09+.13*phase),'#ff995755');
   star(b,24,'#c1957a',.34);c.fillStyle='#02050c';c.beginPath();c.arc(...b.slice(0,2),7,0,tau);c.fill();
 }else if(b&&!(s.noCoordinates&&s.eye!==2)){
   star(b,r*.36,gold,.76);
 }
 if(a&&s.flat)for(let k=0;k<7;k++)ring(a,r*(.04+.019*k),'#eeb26c8a',.22,-.46);
 if(a&&!s.flat&&!(s.noCoordinates&&s.eye===2))star(a,r*.32,ice);
}
export function createSky(base,onTick,onWheel,onZoom){
 const canvas=$('model'),optic=$('optic');
 const telescope=optic.closest('.telescope');
 let renderer,state,level,marks=[],measure=false,length=0,lastScale=-1;
 let camera=0,from=0,target=0,flight=1,previousModel=null;
 try{renderer=cloudRenderer(canvas)}catch{canvas.hidden=true}
 if(!renderer)canvas.hidden=true;
 function paint(f){
   const {width:w,height:h,dpr,unit:r,project:P,star,ring,line,time:t,dt,yaw,pitch}=f;
   if(!state||!w||!h)return;
   onTick(dt);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
   flight=Math.min(1,flight+dt/1.35);
   camera=lerp(from,target,flight*flight*(3-2*flight));
   // 远近镜头穿过实际的相邻数量级，中途各站不再瞬移。
   if(measure||flight<1&&Math.abs(from-target)>.08){
     $('markers').style.opacity='0';$('markers').style.visibility='hidden';
     const log=measure&&flight>=1?length:camera;
     drawMetric(f,log,renderer,state);
     scope(log);
     previousModel=null;
     return;
   }
   $('markers').style.opacity='1';$('markers').style.visibility='visible';
   const id=cloudId(state,level);
   const widen=Math.min(1.33,Math.max(1,(w/h)*.74));
   const inner=['game','night','fable'].includes(id);
   const modelScale=[1.08*widen,state.late?1:widen,1,.94,1.02,.97][level];
   if(previousModel!==id){
     $('scale-note').textContent=inner?(id==='fable'?'童话中的意象 · 不对应现实中的坐标':'游戏演绎 · 不代表三体世界的实景'):state.blind?'此端没有更早的记录':id==='seed'?'局部特写 · 生命仍在继续 · 宇宙结局未知':id==='pocket'?'周期边界示意 · 647 号空间边长约一千米':id==='void'?'观测不足，位置尚未确认':level===0&&state.pairKnown?'以 1,000 像素横跨银河盘，4 光年仅占 0.04 像素':level===1&&state.noCoordinates?'已知方向 · 距离尚未确认':level===1&&state.until('cygnus','two-survivors')&&marks.some(m=>m.id==='nh')?'虚线为选定航向 · 未确认抵达':'';
     scope(length);
     previousModel=id;
   }
   renderer?.paint({id,scale:modelScale,yaw,pitch,time:t,opacity:level===1?.67:1,dpr});
   const origin=P([0,0]);
   if(level===0&&id!=='void'){
     star(origin,r*.52,gold,.58);
     for(let m=0;m<3;m++)ring(origin,r*(.52+.39*m),'#99cdf62a',.42,-.36);
   }
   if(level===4&&id!=='void'){
     ring(origin,r,'#81c9ff61');ring(origin,r*1.03,'#81c9ff1f');
     star(origin,r*.48,'#99ceff',.25);
   }
   if(level===2&&!state.flat&&id!=='void'){
     for(let k=1;k<9;k++){
       const path=[];
       for(let n=0;n<=80;n++){
         const u=tau*n/80;
         path.push(P([Math.cos(u)*k*.14,Math.sin(u)*k*.073,Math.sin(u)*k*.1]));
       }
       line(path,'#c1e6ff45');star(path[(k*29+Math.floor(t*.8))%80],k===5?16:7,k%2?ice:gold);
     }
     star(origin,r*.46,gold);
   }
   if(id==='game'){
     for(const [x,y,size]of [[.58,.51,.43],[-.55,.32,.28],[-.15,.78,.2]])star(P([x,y,-.48],.94),r*size,gold,.8);
   }
   if(id==='fable')star(P([-.7,.44,-.65],.94),r*.65,gold,.56);
   if(level===3&&!inner&&!state.flatEarth&&id!=='void'){ring(origin,r*.87,'#8bd9ff66');ring(origin,r*.91,'#8bd9ff24')}
   const {points,boxes}=projection(marks,v=>P(v,level<2&&!state.late?widen:1),w,h,r);
   if(level===1&&!state.late&&id!=='void')drawTraces(f,state,marks,points);
   // 先读完布局再移动所有标签，避免每颗星逐个触发布局计算。
   const showSuns=['adjacent','trisolaris','triple'].includes(id);
   marks.forEach((mark,k)=>{
     const {id,node,focus}=mark,point=points[k],{x,y}=boxes[k],hue=hueFor(id);
     if(!['three-ruins','flat','flat-earth'].includes(id))star(point,17,hue);
     ring(point,focus?15:8,hue+'bd');
     if(focus)ring(point,22,hue+'68');
     node.style.left=x+'px';node.style.top=y+'px';mark.point=point;
     if(id==='three'&&showSuns){
       mark.stars=threeSuns.map((sun,i)=>{
         const center=P(sun,modelScale);
         star(center,r*.085,i===1?ice:gold);
         return {center,radius:clamp(sun[3]*r*modelScale,22,46)};
       });
     }
     line([point,[x,y-2]],hue+'86');
   });
 }
 const lens=stage(optic,paint,onWheel);
 function scope(log){
   if(lastScale===log&&measure)return;
   const scale=nearestScale(log);
   const known=scaleAllowed(scale.id,state);
   const world=measure||flight<1?formatLength(log)+(known?' · '+scale.name:''):
    state.blind?'观测尚未开始':level===3&&insetFor(state)==='game'?'三体游戏 · 虚拟世界':level===3&&insetFor(state)==='fable'?'无故事王国 · 童话':level===1&&state.noCoordinates?'监听记录 · 距离未定':level===1&&(!state.earthKnown||!state.triKnown)?'恒星际 · 本端记录':
    ['银河盘 · 约 10 万光年','两星系间距 · 约 4 光年','行星轨道 · 非等距','地球 · 赤道直径 12,756 km','宇宙网 · 约 920 亿光年','质子 · 约 1.68 飞米'][level];
   $('scope').textContent=state.late&&level===1&&!measure&&flight>=1?(state.final?'647 号 · 最后的留存':'647 号 · 独立时空'):world;
   $('scale-lab').href=base+'voyage/scale/'+(known?'#'+scale.id:'');
   lastScale=log;
 }
 function update(next,k,physical,log,smooth=false){
   state=next;level=k;measure=physical;length=clamp(log,logMin,logMax);
   from=camera;target=length;
   flight=smooth&&!reduced.matches&&Math.abs(from-target)>.08?0:1;
   if(flight===1)camera=target;
   previousModel=null;lastScale=null;
   hover(null);
   $('markers').replaceChildren();
   marks=measure?[]:markersFor(state,level).map(m=>{
     const zoom=m.id.startsWith('zoom:');
     const node=document.createElement(zoom||state.eye?'button':'a');
     node.textContent=m.label;
     if(zoom){
       node.title='放大至恒星际';node.onclick=()=>onZoom(+m.id.slice(5));
     }else if(state.eye){
       node.title='在当前观察记录中定位';
       node.onclick=()=>{$('scale-note').textContent=m.label+' · '+state.record.via+' · 切回全知后可打开完整档案'};
     }else node.href=base+(m.id.startsWith('concept:')?'concepts/'+m.id.slice(8):'archives/'+m.id)+'/';
     $('markers').append(node);return {...m,node};
   });
   scope(length);
   lens.request();
 }
 // 选择离按下位置最近的可见标记。沿用文字按钮的行为，局部观察者仍只看当时的记录。
 function targetAt(e){
   if(measure||flight!==1||telescope.classList.contains('quiet'))return null;
   const box=optic.getBoundingClientRect();
   let nearest=Infinity,hit=null;
   function consider(node,[x,y],radius){
     const d=Math.hypot(e.clientX-box.left-x,e.clientY-box.top-y);
     if(d<=radius&&d<nearest){nearest=d;hit=node}
   }
   for(const {node,point,focus,stars} of marks){
     if(point)consider(node,point,focus?26:22);
     if(stars)for(const {center,radius} of stars)consider(node,center,radius);
   }
   return hit;
 }
 let hovered=null;
 function hover(node){
   if(node===hovered)return;
   hovered?.classList.remove('pointed');
   hovered=node;
   hovered?.classList.add('pointed');
   optic.classList.toggle('pointed',!!node);
 }
 optic.addEventListener('pointermove',e=>{
   if(e.pointerType==='mouse')hover(e.buttons?null:targetAt(e));
 });
 optic.addEventListener('pointerleave',()=>hover(null));
 optic.addEventListener('click',e=>{
   if(!lens.moved())targetAt(e)?.click();
 });
 return {...lens,update};
}
