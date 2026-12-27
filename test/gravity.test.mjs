import { nextSample, lessonMeasurements } from '../src/lib/gravity.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, initialState, copyState, distance, energy, separation, perturb, SAMPLE } from '../src/lib/gravity.mjs';

test('八字解经过一个周期回到原有位置，速度与能量保持在积分误差内',()=>{
  const a=initialState(), b=copyState(a);
  assert.equal(advance(b,6.32591398),true);
  assert.ok(separation(a,b)<.00001);
  for(let i=0;i<a.length;i++) assert.ok(distance(a[i].slice(2),b[i].slice(2))<.00001);
  assert.ok(Math.abs(energy(a)-energy(b))<1e-9);
});

test('等边三角的周期与圆周运动推导一致',()=>{
  const a=initialState('triangle'), b=copyState(a);
  const side=distance(a[0],a[1]);
  const period=2*Math.PI/Math.sqrt(3/side**3);
  assert.ok(advance(b,period));
  assert.ok(separation(a,b)<.00001);
});

test('初值扰动不污染原始轨道，三角轨道上的位置差按页面示例放大',()=>{
  const a=initialState('triangle'), b=perturb(a,.01);
  assert.ok(Math.abs(separation(a,b)-.01)<1e-12);
  assert.ok(advance(a,5) && advance(b,5));
  const afterFive=separation(a,b);
  assert.ok(afterFive>.05 && afterFive<.1);
  assert.ok(advance(a,5) && advance(b,5));
  assert.ok(separation(a,b)>10*afterFive);
});

test('星体重合或将要碰撞时停止，避免发散',()=>{
  const overlap=initialState();
  overlap[1]=overlap[0].slice();
  assert.equal(advance(overlap),false);
  const near=[[0,0,0,0],[.05,0,-2,0],[10,0,0,0]];
  assert.equal(advance(near),false);
  assert.ok(near.flat().every(Number.isFinite));
});

test('按实际采样节奏运行三组预设时，质心、总动量和总能量稳定',()=>{
  for(const mode of ['eight','triangle','binary']) {
    const b=initialState(mode);
    const E=energy(b);
    for(let i=0;i<2700;i++){
      assert.equal(advance(b,SAMPLE),true,mode);
      assert.ok(Math.abs(energy(b)-E)<3e-5,mode);
    }
    for(let i=0;i<4;i++) assert.ok(Math.abs(b.reduce((sum,v)=>sum+v[i],0))<1e-8,mode);
  }
});

test('实验读数与模拟帧一致，任何一组碰撞都不会改变上一对完整状态',()=>{
  assert.deepEqual(lessonMeasurements().map(v=>[v.time,v.distance.toFixed(3)]),[[0,'0.010'],[5,'0.064'],[10,'1.867']]);
  const a=initialState('triangle'), b=[[0,0,0,0],[.05,0,-2,0],[10,0,0,0]];
  const before=JSON.stringify([a,b]);
  assert.equal(nextSample(a,b),null);
  assert.equal(JSON.stringify([a,b]),before);
  assert.equal(nextSample(b,a),null);
  assert.equal(JSON.stringify([a,b]),before);
});
