import test from 'node:test';
import assert from 'node:assert/strict';
import {network,settings,duration,defaults} from '../src/lib/network.mjs';
import {clockText,windowSeconds,members,quorum,fronts,simulate,rounds,riddles,sunAt,demoMonths} from '../src/lib/lab.mjs';
import {eventById,conceptById} from '../src/lib/data.mjs';

test('通信有往返延迟，重新计算不依赖上一局，清理在结果到达后停局',()=>{
  const first=[1,0,0];const atThree=simulate(first);
  assert.equal(atThree.time,6);assert.equal(atThree.balance,72);
  assert.deepEqual(atThree.pending,[{turn:4,kind:1}]);
  const back=simulate([...first,0]);
  assert.equal(back.time,8);assert.equal(back.balance,102);
  assert.equal(back.pending.length,0);
  assert.equal(simulate([...first,0],{response:1}).balance,72);
  assert.ok(simulate([...first,0],{response:2}).balance<72);
  const end=simulate([3,0,0,0,0,0]);
  assert.equal(end.turn,4);assert.ok(end.cleared&&end.finished);
  assert.deepEqual(simulate(first),atThree);
  assert.equal(simulate(Array(rounds+1).fill(0)).turn,rounds);
  assert.throws(()=>simulate([0,-1]),RangeError);
});
test('两地窗口和表决人数用整数计算，七条线索都可回到百科',()=>{
  assert.equal(clockText(0),'16:17:34');assert.equal(clockText(windowSeconds),'16:27:58');
  assert.equal(windowSeconds,624);assert.equal(members,1415);assert.equal(quorum,944);
  assert.ok((quorum-1)*3<2*members&&quorum*3>=2*members);
  for(const phase of fronts)for(const id of phase.links)assert.ok(eventById.has(id));
  assert.equal(new Set(riddles.map(q=>q.key)).size,7);
  for(const q of riddles)assert.ok(conceptById.has(q.key)&&q.choices[q.answer]&&q.first&&q.later);
});
test('维持原著选择时没有遮光，假设中断后先等光程再接收',()=>{
  for(const distance of [4,20,50]){
    const t=distance*12;
    assert.equal(sunAt(distance,t+demoMonths,false).state,'held');
    assert.equal(sunAt(distance,t+demoMonths,false).received,0);
    assert.equal(sunAt(distance,t-1,true).state,'flight');
    assert.equal(sunAt(distance,t,true).received,0);
    assert.equal(sunAt(distance,t+1,true).state,'recording');
    assert.equal(sunAt(distance,t+demoMonths,true).state,'complete');
    assert.equal(sunAt(distance,t+demoMonths,true).received,1);
  }
});
test('文明网络各策略共享初态，静默不造消息，旧读数和转发可追溯',()=>{
  assert.deepEqual(settings({}),defaults);
  assert.deepEqual(settings({count:-3,distance:610,growth:80,doubt:6,policy:'?' }),{count:3,distance:32,growth:12,doubt:5,policy:2});
  const quiet=network({policy:0}),single=network({policy:1}),open=network();
  assert.equal(quiet.flights.length,0);assert.equal(quiet.at(duration).lost,0);
  assert.equal(quiet.at(duration).isolated,defaults.count);
  assert.equal(single.at(0).flying.length,1);
  assert.ok(open.at(0).flying.length>1);
  assert.deepEqual(open.nodes.map(n=>[n.x,n.y]),single.nodes.map(n=>[n.x,n.y]));
  assert.ok(open.at(duration).intercepted>0);
  assert.ok(open.heard.some(r=>!r.leaked&&r.perceived<open.tech(r.from,r.at)));
  assert.ok(open.heard.some(r=>r.leaked&&r.perceived===1));
  assert.deepEqual(open.news,network().news);
  assert.ok(network({policy:2,growth:0}).at(duration).lost>open.at(duration).lost);
});
test('极端参数也满足飞行时间、停发时间和节点总数约束',()=>{
  for(const count of [3,9,12])for(const distance of [2,12,32])for(const growth of [0,4,12])
  for(const doubt of [0,2,5])for(const policy of [0,1,2]){
    const sim=network({count,distance,growth,doubt,policy});
    assert.equal(sim.nodes.length,count);
    for(const f of sim.flights){
      assert.notEqual(f.from,f.to);
      assert.ok(f.start>=0&&f.start<f.end);
      assert.equal(f.end-f.start,sim.delay(f.from,f.to));
      assert.equal(f.old,sim.tech(f.from,f.start));
      assert.ok(f.start<sim.nodes[f.from].offline);
    }
    for(let i=1;i<sim.news.length;i++)assert.ok(sim.news[i].at>=sim.news[i-1].at);
    for(const t of [0,1,12,60,120]){
      const s=sim.at(t);
      assert.equal(s.alive+s.lost,count);
      assert.ok(s.isolated>=0&&s.isolated<=s.alive);
      for(const packet of s.flying)assert.ok(packet.start<=t&&t<packet.end);
      for(const {a,b,at} of s.links)assert.ok(at<=t&&sim.nodes[a].offline>t&&sim.nodes[b].offline>t);
    }
  }
});
