import {replaceAddress} from './address.js';
import {intervals,compareDurations} from './eons.mjs';
import {stage} from './space/stage.js';
import {stillDiagram} from './space/diagrams.js';
const $=id=>document.getElementById(id);
const base=document.querySelector('.aeon').dataset.base;
const film=$('eon-film'),cover=$('eon-cover'),frame=$('eon-art');
const buttons=[...document.querySelectorAll('[data-interval]')];
const slider=$('passage'),flow=$('flow'),scale=$('eon-unit');
let current=intervals[4],studio,failed=false,percent=.628,playing=false,seen=true,log=true;
const choose=(s,v)=>$(s).textContent=v;
function updateBars(){
 const metrics=compareDurations(current.pair,log);
 scale.hidden=!metrics;
 scale.setAttribute('aria-pressed',String(log));
 scale.textContent=log?'对数刻度 ⇄':'等比刻度 ⇄';
 document.querySelectorAll('.duration').forEach((line,i)=>{
   line.style.visibility=metrics?'visible':'hidden';
   line.firstChild.style.width=(i?100:(metrics?.fraction||0)*100)+'%';
 });
 choose('period-scale',!metrics?'没有可比的精确历时，不绘制倍速。':
  (log?'线长按秒数加一后取对数，便于同时看到两只钟。':'线长与历时成正比。'+(metrics.fraction<.001?'短时段不足一个像素。':''))+
  ' 两段历时之比约为 1 ∶ '+metrics.ratio.toLocaleString('zh-CN',{maximumSignificantDigits:4})+'。镜头进度不代表均匀计时。');
}
function range(p,save=false){
 const {cuts,id}=current;
 const lo=cuts[0][0],hi=cuts.at(-1)[0];
 percent=Math.max(lo,Math.min(hi,p));
 const t=Math.round(1000*(percent-lo)/(hi-lo));
 slider.value=t;slider.style.setProperty('--eon',t*.1+'%');
 const active=cuts.findLastIndex(([start])=>percent>=start-.0001);
 for(const [i,btn] of [...$('eon-cuts').children].entries())btn.setAttribute('aria-current',String(i===active));
 slider.setAttribute('aria-valuetext',cuts[active][1]+' · '+Math.round(t/10)+'%');
 if(save)replaceAddress('?clock='+id+'&t='+t+(location.hash==='#histories'?'#histories':''));
}
function toggle(want){
 playing=want;
 flow.setAttribute('aria-pressed',String(playing));flow.textContent=playing?'Ⅱ':'▶';
 flow.setAttribute('aria-label',playing?'暂停片段':'播放时间片段');
 sky.run(playing&&seen&&!$('history-window').open);
}
function degrade(){
 failed=true;film.hidden=true;
 try{studio?.release()}catch{}
 studio=null;
}
const sky=stage(frame,f=>{
 if(!seen)return;
 if(playing&&seen&&!$('history-window').open){
   range(percent+f.dt/18);
   if(+slider.value>=1000){toggle(false);range(percent,true)}
 }
 if(studio){
   try{studio.render(current.scene,percent,false,f);film.hidden=false;return}catch{degrade()}
 }
 if(failed)stillDiagram(current.scene,percent,f,false);
},null,true);
function pick(id,t,save){
 const item=intervals.find(a=>a.id===id)||intervals[4];current=item;
 toggle(false);
 const {scene,lead,title,note,pair,cuts,verdict,eye,event}=item;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.interval===item.id)));
 choose('period-title',title);choose('period-lead',lead);choose('period-note',note);
 choose('period-finding',verdict);
 for(let i=0;i<2;i++)for(const [k,index] of [['clock',0],['value',1],['unit',2]]){
   document.querySelector('[data-'+k+'="'+i+'"]').textContent=pair[i][index];
 }
 $('eon-cuts').replaceChildren(...cuts.map(([p,label])=>{
   const b=document.createElement('button');b.textContent=label;
   b.onclick=()=>{toggle(false);range(p,true);sky.request()};return b;
 }));
 $('eon-reel').href=base+'scenes/?scene='+scene;
 $('eon-observer').href=base+'cosmos/?event='+event+'&eye='+eye;
 $('eon-event').href=base+'timeline/#'+event;
 $('eon-lab').href=base+(id==='handover'?'lab/#minutes':id==='echo'?'lab/#signal':'voyage/');
 $('eon-lab').firstChild.textContent=id==='handover'?'两地十分钟对读 ':id==='echo'?'尝试星际通信 ':'比较飞船和地球的钟 ';
 cover.src=base+'universe/'+item.art+'.webp';
 updateBars();
 range(Number.isFinite(t)?cuts[0][0]+t*(cuts.at(-1)[0]-cuts[0][0]):cuts[Math.floor(cuts.length/2)][0],save);
 sky.orient();
}
const params=new URLSearchParams(location.search);
pick(params.get('clock')||'blue',params.has('t')?Number(params.get('t'))/1000:NaN,false);
buttons.forEach(b=>b.onclick=()=>pick(b.dataset.interval,NaN,true));
slider.oninput=()=>{toggle(false);range(current.cuts[0][0]+slider.value/1000*(current.cuts.at(-1)[0]-current.cuts[0][0]),true);sky.request()};
flow.onclick=()=>{
 if(!playing&&+slider.value>=999)range(current.cuts[0][0]);
 toggle(!playing);range(percent,true);
};
scale.onclick=()=>{log=!log;updateBars()};
const io=new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;toggle(playing)});
io.observe(frame);
const dialog=$('history-window'),histories=JSON.parse($('history-data').textContent);
const choices=document.querySelectorAll('[data-history]');
choices.forEach((b,i)=>b.onclick=()=>{
 const {name,eye,when,how,id,via,text,asset,task}=histories[i];
 choices.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
 choose('history-kind',name+'  /  '+when);choose('history-who',how);
 choose('history-text',text);choose('history-via',via+' · '+asset+' · '+task);
 $('history-go').href=base+'cosmos/?eye='+eye+'&event='+id;
 dialog.showModal();toggle(playing);
});
dialog.onclose=()=>toggle(playing);
film.addEventListener('webglcontextlost',e=>{e.preventDefault();degrade();sky.request()});
import('./cinema/studio.js').then(({director})=>{
 studio=director(film);sky.request();
}).catch(()=>{degrade();sky.request()});
