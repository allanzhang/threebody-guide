// 复用原时间线中的详情、锚点和防剧透入口。问题中的图按讲解顺序排，正文仍按纪年排。
export function questionIndex(rows,epochs,onExit){
 const select=document.querySelector('#line-pick');
 const panel=document.querySelector('#route-note');
 const list=panel.querySelector('ol');
 const lines=JSON.parse(document.querySelector('#path-data').textContent);
 const index=new Map(lines.map(l=>[l.key,l]));
 const picker=document.querySelector('#questions');
 const eventsById=new Map(rows.map(el=>[el.id,el]));
 const link=(hash,label)=>{
   const a=document.createElement('a');
   a.href='#'+hash;a.textContent=label;
   return a;
 };
 const tools=document.querySelector('.timeline-tools');
 let active;
 const anchors=[...document.querySelectorAll('.epoch-index nav a')];
 const address=(key,replace=false,hash='')=>{
   const url=new URL(location.href);
   url.hash=hash;
   if(key)url.searchParams.set('line',key);else url.searchParams.delete('line');
   history[replace?'replaceState':'pushState'](history.state,'',url);
 };
 function render(line,scroll){
   for(const id of active?.ids||[])eventsById.get(id).querySelector('.line-turn')?.remove();
   active=line;
   select.value=line?.key||'';
   panel.hidden=!line;
   picker.classList.toggle('reading-line',!!line);
   tools.hidden=!!line;
   for(const el of rows){
     el.hidden=!!line&&!line.ids.includes(el.id);
     if(el.hidden)el.open=false;
   }
   for(const [i,el] of epochs.entries()){
     el.hidden=!!line&&!el.querySelector('.event:not([hidden])');
     anchors[i].hidden=el.hidden;
   }
   if(!line)onExit();
   else{
     panel.querySelector('h2').textContent=line.question;
     panel.querySelector('p').textContent=line.explain;
     list.replaceChildren(...line.points.map(([name,date,src],i)=>{
       const id=line.ids[i],next=line.ids[i+1],previous=line.ids[i-1];
       const nav=document.createElement('nav');
       nav.className='line-turn';nav.setAttribute('aria-label',line.question);
       nav.append(link('questions','回到问题 · '+(i+1)+' / '+line.ids.length));
       if(previous)nav.append(link(previous,'← 上一条'));
       if(next)nav.append(link(next,'下一条 · '+line.points[i+1][0]+' →'));
       eventsById.get(id).querySelector('.event-content').append(nav);
       const li=document.createElement('li'),a=document.createElement('a');
       const img=new Image();img.alt='';img.src=src;
       const meta=document.createElement('small');meta.textContent=(i+1)+' / '+line.points.length+'　'+date;
       a.href='#'+line.ids[i];a.append(img,meta,name);li.append(a);
       return li;
     }));
   }
   if(scroll){
     const destination=location.href;
     requestAnimationFrame(()=>{
       if(location.href===destination)picker.scrollIntoView({block:'start',behavior:'instant'});
     });
   }
 }
 function change(key){address(key);render(index.get(key),true)}
 select.addEventListener('change',()=>change(select.value));
 document.querySelector('#leave-line').addEventListener('click',()=>{change('');select.focus({preventScroll:true})});
 function sync(){
   const line=index.get(new URLSearchParams(location.search).get('line'));
   const target=document.getElementById(location.hash.slice(1));
   if(line&&target?.classList.contains('event')&&!line.ids.includes(target.id)){
     address('',true,location.hash);
     render(null,false);
   }else if(line!==active)render(line,!target);
   for(const a of list.querySelectorAll('a')){
     if(a.hash===location.hash)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
   }
 }
 sync();
 return sync;
}
