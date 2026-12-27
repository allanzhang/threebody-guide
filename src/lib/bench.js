import {echo,game,domain} from './lab.mjs';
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
 const inputs=[...el.querySelectorAll('input')],chart=el.querySelector('.chart');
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
 el.querySelector('.reset').onclick=()=>{inputs.forEach(x=>x.value=x.defaultValue);update()};
 el.oninput=update;update();
}
