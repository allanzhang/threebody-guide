// 文明网络是规则透明的思想实验。星点、性格和代价由本站设定，不还原小说的真实坐标。
export const duration=120;
export const policies=['全体静默','定向问候','公开广播'];
export const defaults={count:9,distance:12,growth:4,doubt:2,policy:2};
export const names=['澄海','暮光','北冕','长昼','玄冰','千帆','远山','暗潮','孤岛','霜林','余烬','流沙'];
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
export function settings(params={}){
 const get=(key,lo,hi)=>clamp(Math.round(Number.isFinite(+params[key])?Number(params[key]):defaults[key]),lo,hi);
 return {count:get('count',3,12),distance:get('distance',2,32),growth:get('growth',0,12),doubt:get('doubt',0,5),policy:get('policy',0,2)};
}
export function network(options={}){
 const {count,distance,growth,doubt,policy}=settings(options);
 const nodes=Array.from({length:count},(_,i)=>{
   const r=Math.sqrt((i+.19)/count),theta=i*2.39996-.46;
   return {id:i,name:names[i],x:r*Math.cos(theta),y:r*Math.sin(theta),caution:(i*7+2)%11/10,
    rate:.6+.23*(i%5),jump:9+(i*11)%33,offline:Infinity};
 });
 let total=0;
 const metric=nodes.map(a=>nodes.map(b=>{const d=Math.hypot(a.x-b.x,a.y-b.y);total+=d;return d}));
 const ratio=distance*(count-1)*count/total;
 const delay=(a,b)=>Math.ceil(metric[a][b]*ratio);
 const tech=(i,t)=>1+growth*.01*(nodes[i].rate*t+(t>=nodes[i].jump?26:0));
 const friends=[],heard=[],news=[],flights=[],links=new Set(),accepted=new Set(),announced=new Set(),warned=new Set();
 const queue=Array.from({length:duration+1},()=>[]);
 const brief=(at,who,text,kind='listen')=>news.push({at,who,text,kind});
 const send=(from,to,kind,t,about=from)=>{
   const packet={from,to,kind,about,start:t,end:t+delay(from,to),old:tech(from,t)};
   if(from===to||nodes[from].offline<=t)return;
   flights.push(packet);queue[packet.end]?.push(packet);
 };
 const expose=(from,t,about)=>{
   const key=from+'/'+about;
   if(announced.has(key))return;
   announced.add(key);
   brief(t,from,about===from?'向附近所有方向广播问候。':'转播了'+names[about]+'的坐标，旁听者也会收到。','public');
   for(const target of nodes)if(target.id!==from&&target.id!==about&&delay(from,target.id)<=Math.ceil(distance*1.04))send(from,target.id,'public',t,about);
 };
 const join=(a,b,t)=>{
   const id=Math.min(a,b)+'/'+Math.max(a,b);
   if(links.has(id)||nodes[a].offline<=t||nodes[b].offline<=t)return;
   links.add(id);friends.push({a,b,at:t});
   brief(t,a,'收到'+names[b]+'的回信，往返结束，建立联系。','reply');
 };
 if(policy===0)brief(0,0,'静默约定生效。模型没有被动发现通道。');
 if(policy===1){
    const target=nodes.slice(1).sort((a,b)=>metric[0][a.id]-metric[0][b.id])[0];
    brief(0,0,'只向最近的'+target.name+'发送定向问候。','hello');
    send(0,target.id,'hello',0);
 }
 if(policy===2)expose(0,0,0);
 for(let t=1;t<=duration;t++){
   // 已经出发的消息和打击不会因发送者离线消失。同年先结算到达的打击。
   const inbox=queue[t];
   for(const {from,to,kind,old} of inbox){
     if(kind!=='strike'||nodes[to].offline<=t)continue;
     const resisted=tech(to,t)>old*1.55;
     if(!resisted)nodes[to].offline=t;
     brief(t,to,'来自'+names[from]+'的打击抵达。'+(resisted?'这段时间的技术增长让它幸存。':'信号源熄灭。'),resisted?'shield':'lost');
   }
   for(const {from,to,about,kind,old,start} of inbox){
     if(kind==='strike'||nodes[to].offline<=t)continue;
     const pair=to+'/'+about;
     if(kind==='reply'){
       join(to,from,t);continue;
     }
     if(accepted.has(pair))continue;
     accepted.add(pair);
     const leaked=about!==from;
     const perceived=leaked?1:old;
     // 接收方只有旧读数。推演一次对方如何看待自己，每层保留上一层的 65%。
     let fear=0;
     for(let d=0;d<doubt;d++)fear=.65*fear+.087+.056*nodes[to].caution;
     const score=nodes[to].caution*.32+fear+.22*perceived/tech(to,t)+(leaked?.19:0);
     heard.push({from,to,about,at:t,start,leaked,perceived,score});
     const origin=leaked?'收到'+names[from]+'转发的'+names[about]+'坐标':'收到'+names[from]+'在第 '+start+' 年发出的问候';
     if(score>=.64){
       brief(t,to,origin+'。疑虑值 '+score.toFixed(2)+'，向'+names[about]+'发出打击。','strike');
       send(to,about,'strike',t);
       if(!leaked&&!warned.has(about)){warned.add(about);expose(to,t,about)}
     }else{
       brief(t,to,origin+'。疑虑值 '+score.toFixed(2)+'，选择定向回应。','hello');
       send(to,about,leaked?'hello':'reply',t);
       if(policy===2&&!announced.has(to+'/'+to)&&!leaked&&score<.48)expose(to,t,to);
     }
   }
 }
 function at(time){
   const t=clamp(time,0,duration);
   const alive=nodes.filter(n=>n.offline>t);
   const connected=friends.filter(({a,b,at})=>at<=t&&nodes[a].offline>t&&nodes[b].offline>t);
   const reached=new Set(connected.flatMap(({a,b})=>[a,b]));
   const flying=flights.filter(f=>f.start<=t&&f.end>t);
   const intercepted=heard.filter(r=>r.at<=t&&r.leaked).length;
   return {t,alive:alive.length,lost:nodes.length-alive.length,links:connected,isolated:alive.length-reached.size,flying,intercepted};
 }
 return {nodes,delay,tech,at,friends,news,heard,flights,ratio};
}
