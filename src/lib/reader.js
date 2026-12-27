const $=id=>document.getElementById(id), rows=JSON.parse($('parts').textContent),base=document.querySelector('.reader').dataset.base;
const books=[...document.querySelectorAll('[data-novel]')], params=new URLSearchParams(location.search), dialog=$('permit'),select=$('part');
let state={};
try{state=JSON.parse(localStorage.getItem('bookmarks-v2'))||{}}catch{}
let safe=state.safe!==false,at=rows[state.at]?state.at:0,limit=rows[state.limit]?state.limit:0;
let pending;
function ask(text,callback){
 $('question').textContent=text;pending=callback;
 if(!dialog.open)dialog.showModal();
}
$('cancel').onclick=()=>dialog.close();
$('ok').onclick=()=>{dialog.close();pending?.()};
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
 $('part-title').textContent=row.title;$('part-text').textContent=row.text;
 $('guard').textContent=safe?'防剧透已开启':'防剧透已关闭';
 $('guard').setAttribute('aria-pressed',String(safe));
 $('protection').textContent=safe?'本页已解锁 '+(limit+1)+' / '+rows.length+' 段。前往含剧透的站内页面时会提醒你。':'所有段落可见。重新开启时，后续内容将从当前位置起隐藏。';
 $('contents').replaceChildren();select.replaceChildren();
 for(const i of indices){
  const b=document.createElement('button');b.type='button';b.textContent=title(i);b.onclick=()=>go(i);
  if(i===at)b.setAttribute('aria-current','step');
  $('contents').append(b);select.add(new Option(b.textContent,i));
 }
 select.value=n;$('back').disabled=n===0;
 $('forward').textContent=n===rows.length-1?'回到卷首':safe&&n===limit?'解锁下一段 →':'下一段 →';
 const anchor=(text,href)=>{const a=document.createElement('a');a.textContent=text;a.href=base+href;return a};
 $('part-links').replaceChildren(anchor('星图定位 ↗','cosmos/?event='+row.events[0]),anchor('展开事件 ↗','timeline/#'+row.events[0]),anchor('全卷解读 ↗','books/'+row.bookId+'/'));
 try{localStorage.setItem('bookmarks-v2',JSON.stringify({at,safe,limit}))}catch{}
 history.replaceState(null,'','?part='+(n+1));
 if(scroll)$('place').scrollIntoView({block:'center'});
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
  e.preventDefault();ask('即将离开防剧透阅读页。星图、时间线和档案可能包含后续情节。',()=>location.assign(a.href));
 }
},true);
document.addEventListener('keydown',e=>{
 if(safe&&(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!dialog.open){
  e.preventDefault();e.stopImmediatePropagation();document.querySelector('[data-search]').click();
 }
},true);
const first=params.has('book')?rows.findIndex(r=>r.bookId===params.get('book')):Number(params.get('part'))-1;
go(at,false);if(rows[first]&&at!==first)go(first,false);
