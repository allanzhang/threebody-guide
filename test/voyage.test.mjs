import test from 'node:test';
import assert from 'node:assert/strict';
import { YEAR,destinations,speeds,clocks,elapsed,percentage } from '../src/lib/voyage.mjs';
import { conceptById } from '../src/lib/data.mjs';
const at=id=>destinations.find(d=>d.id===id);

test('三体小说中的四光年按百分之一光速计需四百年，电波往返八年',()=>{
  const trip=clocks(at('trisolaris').distance,.01);
  assert.equal(trip.earth/YEAR,400);
  assert.equal(trip.answer/YEAR,8);
  assert.deepEqual(elapsed(trip.ship),['399.98','年']);
  assert.deepEqual(elapsed(trip.earth-trip.ship),['7.305','天']);
  assert.notEqual(at('trisolaris').distance,at('proxima').distance);
});
test('七条航线的往返时间不受船速影响，速度越高两只钟的差距占比越大',()=>{
  assert.equal(new Set(destinations.map(d=>d.id)).size,destinations.length);
  for(const target of destinations) {
    assert.ok(conceptById.has(target.concept));
    let before=1;
    for(const beta of speeds) {
      const {earth,ship,answer}=clocks(target.distance,beta);
      assert.equal(answer,target.distance*2);
      assert.ok(0<ship && ship/earth<before);
      before=ship/earth;
    }
  }
});
test('光速极限与非法输入受限，单位及极端速度正确显示',()=>{
  for(const v of [-1,0,1,2,NaN]) assert.throws(()=>clocks(YEAR,v),RangeError);
  assert.throws(()=>clocks(-50,.1),RangeError);
  assert.deepEqual(elapsed(0),['0','秒']);
  assert.deepEqual(elapsed(.034),['34','毫秒']);
  assert.equal(percentage(.999999),'99.9999%');
  assert.deepEqual(elapsed(clocks(at('andromeda').distance,.999999).ship),['3535.5','年']);
});
