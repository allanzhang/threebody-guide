export const graphKinds = {

  character:['人物','#ffce8e','人物档案'],
  concept:['概念','#91d4ff','百科词条'],
  event:['事件','#f7a08f','时间线'],
  book:['分卷','#dac1ff','分卷导读'],
  era:['纪元','#79dec4','时间线'],
  part:['导读','#aabdef','按卷阅读'], reading:['专题','#bcdb94','深度解读'], scene:['影像','#ef92bc','星际剧场'],
  organization:['组织','#c7aee7','组织档案'],
  civilization:['文明','#f6dc98','文明档案'], place:['地点','#62e0f6','地点档案'], ship:['舰船','#b9abf6','舰船档案'],
};

export function connections(nodes, edges) {
  const near = new Map(nodes.map(n=>[n.id,[]]));
  for (const [a,b] of edges) {
    near.get(a).push(b);
    near.get(b).push(a);
  }
  return near;
}

// 分段展示稠密节点的邻居，档案栏始终保留完整关联列表。
export function orbit(nodes, center, width, height, page = 0) {
  const compact = width < 500;
  const limit = compact ? 6 : width < 720 || height < 405 ? 8 : 12;
  const pages = Math.max(1,Math.ceil(nodes.length/limit));
  const index = (page % pages + pages) % pages;
  const group = nodes.slice(index*limit,(index+1)*limit);
  const rx = Math.max(80,(width - (compact ? 105 : 152))*.47);
  const ry = Math.max(100,(height - 114)*.465);
  const x = width/2, y = height/2-12;
  const points = [{...center,x,y,r:compact?10:14,center:true}];
  group.forEach((node,i) => {
    const angle = (i / group.length - .25) * Math.PI * 2;
    points.push({...node, x:x + rx*Math.cos(angle),y:y + ry*Math.sin(angle),r:node.main?7:5.6});
  });
  return {points,rx,ry,x,y,pages,index};
}

// 只排当前可见的主线节点，缩短筛选后相邻各行的距离。
export function storyline(nodes) {
  const rows = [];
  for (const type of ['book','era','event','character','concept','civilization','organization','place','ship','part','reading','scene']) {
    const list = nodes.filter(n=>n.type===type);
    const size = Math.ceil(list.length / Math.max(1,Math.ceil(list.length/10)));
    for (let i=0;i<list.length;i+=size) rows.push(list.slice(i,i+size));
  }
  const width = Math.max(840,...rows.map(group=>group.length*131));
  const height = Math.max(360,rows.length*99);
  const points = rows.flatMap((row,j)=>row.map((n,i)=>({
    ...n,
    x:width*(i+.5)/row.length,
    y:(j+.46)*height/rows.length-9 + Math.sin(i*2+j)*6,
    r:n.type==='book'?13:n.type==='character'?10:8,
  })));
  return {points,width,height};
}

export function shortLabel(text, width=7) {
  if (text.length<=width) return [text];
  if (text.length>2*width) text = text.slice(0,2*width-1)+'…';
  const split = Math.ceil(text.length/2);
  return [text.slice(0,split),text.slice(split)];
}
