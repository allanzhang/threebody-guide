// 快速滑动时仍逐帧刷新内容。浏览器限制 History 写入频率，超出短时额度后只写最新位置。
let pending, timer, last=0, budget=10;
const refill=400;
function write(){
 clearTimeout(timer);
 if(!pending)return;
 const now=performance.now();
 budget=Math.min(10,budget+(now-last)/refill);
 last=now;
 if(budget<1){
   timer=setTimeout(write,Math.ceil((1-budget)*refill));
   return;
 }
 try{
   history.replaceState(history.state,'',pending);
   budget--;pending=null;
 }catch(error){
   if(error.name!=='SecurityError')throw error;
   // 其他脚本也可能占用同一页面的额度，退让后重试最后一次操作。
   budget=0;timer=setTimeout(write,1000);
 }
}
export function replaceAddress(target,{dropSearch=false}={}){
 if(!target.startsWith('?')&&!target.startsWith('#'))throw new TypeError('仅更新页内位置');
 const url=new URL(target,dropSearch ? location.origin+location.pathname : location.href).href;
 if(url===location.href){pending=null;clearTimeout(timer);return}
 pending=url;
 write();
}
window.addEventListener('popstate',()=>{pending=null;clearTimeout(timer)});
