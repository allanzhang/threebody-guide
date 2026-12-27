import test from 'node:test';
import assert from 'node:assert/strict';
import { graphPayload } from '../src/lib/knowledge-graph.mjs';
import { connections, orbit, storyline, shortLabel } from '../src/lib/constellation.mjs';
import { normalize, searchEntries } from '../src/lib/search.mjs';
import { relatedReadings } from '../src/lib/editorial.mjs';
import { readings, books, events } from '../src/lib/data.mjs';

const {nodes,edges} = graphPayload();
const lookup = new Map(nodes.map(n=>[n.id,n]));
const near = connections(nodes,edges);

test('每条无向关系仅显示一次，所有节点都有摘要、邻居及可用的详情入口',()=>{
  assert.equal(new Set(edges.map(e=>[...e].sort().join('|'))).size,edges.length);
  for(const n of nodes){
    assert.ok(n.detail && n.name && n.url.startsWith('/'),n.id);
    assert.ok(near.get(n.id).length>0,n.id);
    assert.ok(!near.get(n.id).includes(n.id));
    if(n.type==='event') assert.equal(n.url,'/timeline/#'+n.id.slice(6));
  }
  for(const [a,b] of edges) assert.ok(near.get(b).includes(a) && near.get(a).includes(b));
});

test('逐条切换聚焦分页，在移动端与大屏都能完整访问每位邻居',()=>{
  for(const [width,height] of [[288,343],[585,390],[860,505]]) {
    for(const n of nodes) {
      const group=near.get(n.id).map(id=>lookup.get(id));
      const first=orbit(group,n,width,height),record=[];
      for(let i=0;i<first.pages;i++) {
        const {points}=orbit(group,n,width,height,i);
        assert.equal(points[0].id,n.id);
        record.push(...points.slice(1).map(p=>p.id));
        for(const p of points) {
          assert.ok(p.x>=46 && p.y>=24 && p.x<=width-46 && p.y<=height-45,n.id);
        }
      }
      assert.deepEqual(record,near.get(n.id));
      assert.equal(orbit(group,n,width,height,-1).index,first.pages-1);
    }
  }
});
test('主线筛选可单独保留一类，包含零关联的视图也能稳定布局',()=>{
  for(const type of ['book','character','event','era','concept',null]) {
    const list=nodes.filter(n=>n.type===type&&n.main);
    const {points,width,height}=storyline(list);
    assert.equal(list.length,points.length);
    assert.ok(points.every(p=>p.x>0&&p.x<width&&p.y>0&&p.y<height));
  }
  assert.equal(orbit([],nodes[0],300,380).points.length,1);
  assert.equal(shortLabel('两艘星舰的表决').join(''),'两艘星舰的表决');
  assert.ok(shortLabel('这是一个特别长的图谱节点标题示例')[1].endsWith('…'));
});
test('专题的卷次、事件反查与下钻链接一致',()=>{
  for (const r of readings) {
    assert.ok(relatedReadings('bookId',r.bookId).includes(r));
    for(const key of ['characters','events','concepts']) for(const id of r[key]) assert.ok(relatedReadings(key,id).includes(r));
  }
  for(const b of books) {
    assert.ok(relatedReadings('bookId',b.id).length);
    for(const [,,id] of b.guide) assert.equal(events.find(e=>e.id===id)?.bookId,b.id);
  }
});
test('全半角、空白、书名号标准化，精确名称排在前缀和正文匹配之前',()=>{
  const list=[{name:'云天明',detail:'程心'},{name:'程心苏醒',detail:''},{name:'程心',detail:''},{name:'艾AA',detail:''}];
  assert.equal(normalize(' 艾Ａａ '),'艾aa');
  assert.equal(searchEntries(list,'艾 aa')[0],list[3]);
  assert.deepEqual(searchEntries(list,'《程 心》'),[list[2],list[1],list[0]]);
  assert.deepEqual(searchEntries(list,'完全无关'),[]);
});
