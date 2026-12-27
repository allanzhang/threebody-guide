import test from 'node:test';
import assert from 'node:assert/strict';
import { atOneCentimeter, formatLength, logAt, logPercent, nearestIndex, scales, scientific, ratio } from '../src/lib/scale.mjs';
import { makeModel, isLand } from '../src/lib/space/models.mjs';
import { conceptById } from '../src/lib/data.mjs';
import { destinations } from '../src/lib/voyage.mjs';

test('二十个参照按米数递增，每个标记都能从标尺反查，资料与关联词条完整',()=>{
  assert.equal(scales.length,20);
  assert.equal(new Set(scales.map(s=>s.id)).size,scales.length);
  for(const [i,s] of scales.entries()) {
    assert(s.metres>0 && (!i||s.metres>scales[i-1].metres),s.id);
    assert.equal(nearestIndex(logAt(i)),i);
    assert(logPercent(logAt(i))>0&&logPercent(logAt(i))<100);
    assert(conceptById.has(s.link),s.id);
    if(s.voyage) assert(destinations.some(d=>d.id===s.voyage));
    assert(/^https:\/\/|^\/books\//.test(s.source[1])&&s.source[0]);
    const {significand,exponent}=scientific(s.metres);
    assert(Math.abs(Number(significand)*10**exponent/s.metres-1)<.005);
  }
  assert.equal(nearestIndex(-20),0);
  assert.equal(nearestIndex(99),scales.length-1);
});

test('所有尺度两两对调后等比还原，微小数、超大数及日常单位可读',()=>{
  for(const a of scales) for(const b of scales) {
    const n=atOneCentimeter(a.metres,b.metres);
    assert(n>0 && Number.isFinite(n));
    assert(Math.abs(n*atOneCentimeter(b.metres,a.metres)-.0001)<1e-18);
    assert(Number(formatLength(n).significand)>0);
    assert.equal(formatLength(atOneCentimeter(a.metres,a.metres)).unit,'厘米');
  }
  const length=id=>scales.find(s=>s.id===id).metres;
  assert.equal(ratio(length('galaxy'),length('trisolaris')),'2.5万倍');
  assert.deepEqual(formatLength(atOneCentimeter(length('trisolaris'),length('galaxy'))),{significand:'250',exponent:0,unit:'米'});
  assert.equal(formatLength(atOneCentimeter(length('earth'),length('galaxy'))).significand,'4.96');
  assert.throws(()=>atOneCentimeter(0,1),RangeError);
});

test('全部三维模型可重复生成，坐标、点径、颜色和透明度有限',()=>{
  for(const {id} of scales) {
    const points=makeModel(id,1024);
    assert.equal(points.length,1024*8);
    assert.deepEqual(makeModel(id,1024),points);
    assert(points.every(Number.isFinite),id);
    for(let i=0;i<points.length;i+=8) {
      assert(points[i+3]>0 && points[i+7]>=0,id);
    }
  }
});

test('地球模型能够正确区分亚欧大陆、太平洋和跨日期变更线的坐标',()=>{
  assert(isLand(116.37,39.94));
  assert(!isLand(175,0));
  assert.equal(isLand(116.37,39.94),isLand(-243.63,39.94));
  assert.equal(isLand(-179.8,0),isLand(180.2,0));
});
