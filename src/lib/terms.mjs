import {archives, categories, concepts, characters, events, pageUrl} from './data.mjs';
import {archivePlate, eventPlate, plate, thumbFor} from './plates.mjs';

// 同一词可以指人、物或事件。只收录在正文中确有同一含义的别名，搜索仍使用全部别名。
const aliases = {
  '小纸片':'two-dimensional-foil','小纸条':'two-dimensional-foil','恒纪元':'chaotic-era','乱纪元':'chaotic-era',
  '纳米丝':'nanofiber','纳米飞刃':'nanofiber','ETO':'eto','PDC':'pdc','PIA':'pia','倒计时':'ghost-countdown',
  '强互作用力':'strong-force','水滴探测器':'droplet','猜疑链':'suspect-chain','黑暗森林理论':'dark-forest',
  '科学的边界':'scientific-boundary','冬眠舱':'hibernation','宇宙微波背景辐射':'cmb','CMB':'cmb',
  '半人马座':'alpha-centauri','引力波发射器':'gravity-broadcast','黑暗森林广播':'gravity-broadcast',
  '空间维度':'dimensions','四维空间':'dimensions','降维':'dimensional-reduction','质子':'proton-nucleus',
  '反物质':'antimatter-annihilation','黑暗森林':'dark-forest','钢印族':'defeatism','时间延缓':'time-dilation',
  '脱水仓':'dehydration','人列计算机阵列':'human-column-computer','第二红岸基地':'judgment-day',
  '三体第一舰队':'trisolaran-fleet','三颗太阳':'three-body-problem','拉格朗日点':'lagrange-point',
  '泡泡树':'magic-bubbles','雪浪纸':'snow-paper','肥皂船':'soap-boat','旋转的伞':'spinning-umbrella',
  '针眼画师':'snow-paper','慢雾':'slow-mist','光墓':'light-tomb','漂流瓶':'memory-bottle','二维化':'dimensional-reduction',
  '光速航行':'lightspeed-ship','曲率飞船':'lightspeed-ship','口袋宇宙':'mini-universe'
};
const locations={'DX3906':'dx','187J3X1':'curse','NH558J2':'nh','奥尔特云':'cloud','无故事王国':'fable','饕餮海':'fable','墓地里的魔戒':'ring-grave','光速一号':'light-one','光速二号':'light-two','澳大利亚':'australia','冥王星':'pluto','木星背后':'jupiter','银河系':'milky','灰星':'gray','三号世界':'third','1379号监听站':'post','雷达峰':'coast','647号小宇宙':'pocket','密云':'station'};
const entries=new Map();
for(const e of events){
 const image=eventPlate(e.id);
 entries.set(e.title,{name:e.title,href:pageUrl('/timeline/#'+e.id),image:image.src,info:e.yearLabel+' · '+image.where,note:image.caption,event:true});
}
for(const a of archives){
 const image=archivePlate(a.id);
 const entry={name:a.name,href:pageUrl('/archives/'+a.id+'/'),image:image.src,info:categories[a.type]+' · '+image.where,note:image.caption};
 entries.set(a.name,entry);
 for(const [name,id] of Object.entries(locations))if(id===a.id)entries.set(name,entry);
}
for(const c of concepts){
 const image=plate(c.id);
 const entry={name:c.name,href:pageUrl('/concepts/'+c.id+'/'),image:image.src,info:c.tagline,note:image.caption};
 entries.set(c.name,entry);
 for(const [name,id] of Object.entries(aliases))if(id===c.id)entries.set(name,entry);
}
const personNames = new Set(['大史','瓦季姆','斯科特','史耐德','亨特','高 Way','白艾思','阿历克赛·瓦西里','莫沃维奇','安东诺夫','洛文斯基','霍普金斯','四名女红卫兵','齐猎头儿','迈克·伊文斯','卫队长','乔纳森','周文王的追随者','天文大臣','达芬奇','冯·诺依曼','莱布尼兹','海人','拉斐尔','乔伊娜','罗辑的女儿']);
for(const c of characters){
 const entry={name:c.name,href:pageUrl('/characters/'+c.id+'/'),image:thumbFor('character',c.id),info:'人物 · '+c.tagline,note:c.who.split('。')[0]+'。',person:true};
 entries.set(c.name,entry);
 if(personNames.has(c.alias))entries.set(c.alias,entry);
 if(c.id==='bai-ice')entries.set('白 Ice',entry);
 if(c.id==='wade')entries.set('维德',entry);
}
const terms = [...entries.keys()].filter(Boolean).sort((a,b)=>b.length-a.length);
const pattern=new RegExp(terms.map(name=>name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
// 只高亮每段的首次出现，保持原文可读，复合词优先。
export function tokenize(text='',exclude=[],figuresOnly=false){
 const used=new Set(exclude),parts=[];
 let index=0;
 for(const hit of text.matchAll(pattern)){
   const word=hit[0],item=entries.get(word);
   if(used.has(item.name)||used.has(word)||(figuresOnly&&(item.event||item.person)))continue;
   if(word==='智子'&&text.startsWith('智子小姐',hit.index))continue;
   if(/^[A-Za-z0-9]+$/.test(word)&&/[a-zA-Z0-9]/.test((text[hit.index-1]||'')+(text[hit.index+word.length]||'')))continue;
   if(hit.index>index)parts.push(text.slice(index,hit.index));
   parts.push({...item,word});
   index=hit.index+word.length;
   used.add(item.name);
 }
 if(index<text.length)parts.push(text.slice(index));
 return parts;
}
