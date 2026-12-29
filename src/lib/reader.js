import {replaceAddress} from './address.js';
import {remember} from './journal.js';
const $=id=>document.getElementById(id), rows=JSON.parse($('parts').textContent),base=document.querySelector('.reader').dataset.base;
const cards=JSON.parse($('reader-cards').textContent);
const books=[...document.querySelectorAll('[data-novel]')], params=new URLSearchParams(location.search), dialog=$('permit'),select=$('part');
let state={};
try{state=JSON.parse(localStorage.getItem('bookmarks-v2'))||{}}catch{}
let safe=state.safe!==false,at=rows[state.at]?state.at:0,limit=rows[state.limit]?state.limit:0;
const visited=new Set(Array.isArray(state.visited)?state.visited.filter(i=>Number.isInteger(i)&&rows[i]):[]);
let pending;
function ask(text,callback){
 $('question').textContent=text;pending=callback;
 if(!dialog.open)dialog.showModal();
}
$('cancel').onclick=()=>dialog.close();
$('ok').onclick=()=>{dialog.close();pending?.()};
function lookup(word,card){
 const tip=document.createElement('button');
 tip.type='button';tip.className='inline-link';tip.textContent=word;
 tip.setAttribute('aria-haspopup','dialog');
 tip.setAttribute('aria-label',word+'，看本段图解');
 Object.assign(tip.dataset,{zoom:card.image,heading:card.name,info:'第 '+(at+1)+' 段 · 读到这里',note:card.note});
 if(card.portrait)tip.dataset.portrait='true';
 return tip;
}
function prose(paragraph,parts){
 paragraph.replaceChildren(...parts.map(t=>{
   if(typeof t==='string')return t;
   if(Array.isArray(t))return lookup(t[0],cards[t[1]]);
   const a=document.createElement('a');a.href=t.href;a.className='inline-link';a.textContent=t.word;
   Object.assign(a.dataset,{zoom:t.image,heading:t.name,info:t.info,note:t.note});
   a.setAttribute('aria-haspopup','dialog');
   if(t.person)a.dataset.portrait='true';
   return a;
 }));
}
function go(n,scroll=true){
 if(!rows[n])return;
 if(safe&&n>limit){
   select.value=at;
   ask('即将解锁至第 '+(n+1)+' 段。之前的段落标题也会显示。',()=>{limit=n;go(n,scroll)});return;
 }
 at=n;
 if(safe)limit=Math.max(limit,at);
 const row=rows[at],book=books.find(b=>b.dataset.novel===row.bookId);
 books.forEach(b=>b.toggleAttribute('aria-current',b===book));
 const indices=rows.map((_,i)=>i).filter(i=>rows[i].bookId===row.bookId);
 const position=indices.indexOf(n)+1;
 const title=i=>safe&&i>limit?'第 '+(i+1)+' 段 · 尚未解锁':rows[i].section+'　'+rows[i].title;
 $('place').textContent=book.textContent+'　'+row.section+'　'+position+' / '+indices.length;
 $('part-title').textContent=row.title;
 ['text','detail','reading'].forEach((key,i)=>prose($('part-'+key),safe?row.local[i]:row.tokens[i]));
 $('ponder').textContent=row.question;
 $('clue').textContent=row.clue;
 $('where-now').textContent=row.where;
 const previous=row.previous?rows[row.previous-1]:null,recall=$('recall');
 recall.hidden=!previous;
 if(previous){
   recall.textContent='↶ 回看第 '+row.previous+' 段';
   Object.assign(recall.dataset,{zoom:previous.picture.src,heading:previous.title,info:'第 '+row.previous+' 段 · '+previous.where,note:previous.text});
 }else{
   recall.textContent='';
   for(const key of ['zoom','heading','info','note'])delete recall.dataset[key];
 }
 const photo=new Image();
 photo.src=row.picture.src;photo.alt=row.clue+' · 本段想象图';
 $('see-part').replaceChildren(photo);
 Object.assign($('see-part').dataset,{zoom:row.picture.src,heading:row.title,info:row.clue,note:row.picture.note});
 $('part-note').textContent=row.picture.note;
 visited.add(n);remember("part:"+n);
 $('read-bar').value=visited.size;
 $('read-count').textContent='读过 '+visited.size+' / '+rows.length+' 段';
 $('guard').textContent=safe?'防剧透已开启':'防剧透已关闭';
 $('guard').setAttribute('aria-pressed',String(safe));
 $('protection').textContent=safe?'本页已解锁 '+(limit+1)+' / '+rows.length+' 段。前往含剧透的站内页面时会提醒你。':'所有段落可见。重新开启时，后续内容将从当前位置起隐藏。';
 $('contents').replaceChildren();select.replaceChildren();
 for(const i of indices){
  const b=document.createElement('button');b.type='button';b.textContent=title(i);b.onclick=()=>go(i);
  if(visited.has(i)&&(!safe||i<=limit))b.textContent='✓  '+b.textContent;
  if(i===at)b.setAttribute('aria-current','step');
  $('contents').append(b);select.add(new Option(b.textContent,i));
 }
 select.value=n;$('back').disabled=n===0;
 const last=n===rows.length-1;
 $('forward').textContent=last?'重读第一卷':rows[n+1].bookId!==row.bookId?'进入下一卷 →':safe&&n===limit?'解锁下一段 →':'下一段 →';
 $('finished').hidden=!last;
 $('revisit').replaceChildren();
 if(last)for(const [index,label]of [[23,'第一卷 · 回信'],[59,'第二卷 · 开关'],[94,'第三卷 · 归还']]){
   const item=rows[index];
   const b=lookup(label,{image:item.picture.src,name:item.title,note:item.text});
   b.dataset.info='第 '+(index+1)+' 段 · '+item.where;
   const thumb=new Image();thumb.src=item.picture.thumb;thumb.alt='';
   b.prepend(thumb);$('revisit').append(b);
 }
 const anchor=(text,href)=>{const a=document.createElement('a');a.textContent=text;a.href=base+href;return a};
 const jump=anchor('本卷导读 ↗','books/'+row.bookId+'/');
 $('part-story').replaceChildren(...(safe?row.steps.slice(0,1):row.steps).map(([id,name])=>
   anchor(safe?'对照故事主线（含剧透） ↗':'故事主线 · '+name+' ↗','story/#'+id)
 ));
 const links=row.events.map(([id,name,scene],i)=>{
   const item=document.createElement('div');item.className='source';
   const label=document.createElement('strong');label.textContent=safe?'本段线索 '+(i+1):name;
   const map=anchor('星图 ↗','cosmos/?event='+id),entry=anchor('事件 ↗','timeline/#'+id);
   map.setAttribute('aria-label','星图 · '+label.textContent);entry.setAttribute('aria-label','事件 · '+label.textContent);
   item.append(label,map,entry);
   if(scene){
     const film=anchor('场景 ↗',scene);
     film.setAttribute('aria-label','场景 · '+label.textContent);item.classList.add('with-scene');item.append(film);
   }
   return item;
 });
 $('part-threads').replaceChildren(...row.threads.filter(([,name])=>!safe||[row.title,row.text,row.detail,row.reading,row.clue].some(s=>s.includes(name))).map(([kind,name,href,thumb])=>{
   const node=anchor(name+' ↗',href),category=document.createElement('small');
   const img=new Image();img.src=thumb;img.alt='';img.loading='lazy';
   category.textContent=kind;node.prepend(img,category);return node;
 }));
 const graph=anchor('本段关系图 ↗','graph/#part:'+at);
 const topics=row.notes.map(([id,name],i)=>anchor((safe?'关联专题 '+(i+1):name)+' ↗','readings/'+id+'/'));
 if(safe){
   const more=document.createElement('details'),title=document.createElement('summary');
   title.textContent='星图、场景与延伸阅读（含剧透）';
   more.append(title,...links,graph,...topics);
   $('part-links').replaceChildren(jump,more);
   $('part-notes').replaceChildren();
 }else{
   $('part-links').replaceChildren(jump,...links);
   $('part-notes').replaceChildren(graph,...topics);
 }
 try{localStorage.setItem('bookmarks-v2',JSON.stringify({at,safe,limit,visited:[...visited]}))}catch{}
 replaceAddress('?part='+(n+1));
 if(scroll){
   $('place').focus({preventScroll:true});
   $('place').scrollIntoView({block:'start',behavior:'instant'});
 }
}
$('back').onclick=()=>go(at-1);
$('forward').onclick=()=>{if(safe&&at===limit&&at<rows.length-1)limit++;go((at+1)%rows.length)};
select.onchange=()=>go(+select.value);
$('guard').onclick=()=>{
 if(safe)ask('关闭后将显示所有段落的标题，站内跳转也将不再提醒。',()=>{safe=false;go(at,false)});
 else{safe=true;limit=at;go(at,false)}
};
books.forEach(b=>b.onclick=()=>go(rows.findIndex(r=>r.bookId===b.dataset.novel),false));
document.addEventListener('click',e=>{
 if(!safe)return;
 const a=e.target.closest('a[href]'),search=e.target.closest('[data-search]');
 if(search){e.preventDefault();e.stopImmediatePropagation();ask('全站搜索会展示尚未读到的故事。关闭防剧透后打开搜索？',()=>{safe=false;go(at,false);search.click()});return}
 if(a&&a.origin===location.origin&&a.pathname!==location.pathname){
  e.preventDefault();ask('即将离开防剧透阅读页。其他页面可能包含后续情节。',()=>location.assign(a.href));
 }
},true);
document.addEventListener('keydown',e=>{
 if(safe&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!dialog.open){
  e.preventDefault();e.stopImmediatePropagation();document.querySelector('[data-search]').click();
 }
},true);
const first=params.has('book')?rows.findIndex(r=>r.bookId===params.get('book')):Number(params.get('part'))-1;
if(rows[first]&&(!safe||first<=limit))go(first,false);
else { go(at,false); if(rows[first]&&at!==first)go(first,false) }
