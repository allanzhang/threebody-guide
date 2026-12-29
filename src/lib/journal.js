// 仅保存在读者所用的浏览器。只记已访问条目的主键，不存网页内容或外部链接。
const name='threebody:history:v1';
export function readLog(){
 try{
   const raw=JSON.parse(localStorage.getItem(name)||'[]');
   if(!Array.isArray(raw))return [];
   return [...new Set(raw.filter(v=>typeof v==='string'&&/^[a-z]+:[a-z0-9-]+$/.test(v)))].slice(0,1200);
 }catch{return []}
}
export function remember(id){
 if(!/^[a-z]+:[a-z0-9-]+$/.test(id))return;
 const before=readLog();
 if(before[0]===id)return;
 try{localStorage.setItem(name,JSON.stringify([id,...before.filter(k=>k!==id)].slice(0,1200)))}catch{}
}
export function clearLog(){
 try{localStorage.removeItem(name);return true}catch{return false}
}
export function resume(reader,space,cinema){
 try{
   const at=JSON.parse(localStorage.getItem('bookmarks-v2')||'{}')?.at;
   const event=JSON.parse(localStorage.getItem('cosmic-state')||'{}')?.event;
   const reel=localStorage.getItem('threebody:reel');
   if(reader&&Number.isInteger(at)&&at>=0&&at<Number(reader.dataset.total)){
     reader.querySelector('[data-text]').textContent=(reader.id==='home-reader'?'按卷 · 第 ':'续读第 ')+(at+1)+' 段';
   }
   if(space&&event)space.querySelector('[data-text]').textContent='回到星图';
   if(cinema&&/^\?scene=[a-z]+(?:&t=\d{1,4})?(?:&angle=2)?(?:&quiet=1)?(?:&poster=1)?$/.test(reel)){
     cinema.search=reel;cinema.querySelector('[data-text]').textContent='继续上次观影';
   }
 }catch{}
}
