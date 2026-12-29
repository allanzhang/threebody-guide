import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { scenes } from '../src/lib/chronology.mjs';
import { cinemaPicture } from '../src/lib/editorial.mjs';
import { resolution,handheld } from '../src/lib/cinema/quality.mjs';
import { stills } from '../src/lib/cinema/stills.mjs';

test('每幕都有独立的宽幅剧照和选幕缩略图', () => {
  const hashes = new Set();
  assert.deepEqual(Object.keys(stills).sort(),scenes.map(([id])=>id).sort());
  for (const [id] of scenes) {
    const [focus,description]=stills[id];
    assert.ok(focus>=0&&focus<=100&&description.length>10,id);
    for (const small of [false,true]) {
      const file = 'public'+cinemaPicture(id,small);
      const data = readFileSync(file);
      assert.equal(data.toString('ascii',8,12),'WEBP',file);
      assert.ok(data.length > 5000,file);
      const hash = createHash('sha256').update(data).digest('hex');
      assert.ok(!hashes.has(hash),file);
      hashes.add(hash);
    }
  }
});

const frame={width:1280,height:720,pixelRatio:2,running:true,dt:.058};
test('持续慢帧只降两档，恢复流畅、暂停和切幕都会还原清晰度',()=>{
  const measure=resolution();
  const width=(overrides={},id='suns')=>measure(id,{...frame,...overrides},8192)[0];
  const original=width();
  const slow=Array.from({length:180},()=>width());
  assert.equal(new Set(slow).size,3);
  assert.ok(slow.at(-1)<original && slow.at(-1)>=frame.width);
  for(let i=0;i<250;i++)width({dt:.016});
  assert.equal(width(),original);
  for(let i=0;i<40;i++)width();
  assert.ok(width({running:false})>=original);
  assert.equal(width(),original);
  for(let i=0;i<40;i++)width();
  assert.equal(width({},'echo'),original);
});

test('超清播放保持像素密度，并遵守设备纹理大小和 4K 像素预算',()=>{
  const measure=resolution();
  const ultra={...frame,ultra:true};
  for(let i=0;i<90;i++)assert.deepEqual(measure('fleet',ultra,8192),[2560,1440]);
  const large={...ultra,width:3840,height:2160};
  assert.deepEqual(measure('fleet',large,8192),[3840,2160]);
  assert.deepEqual(measure('fleet',large,2048),[2048,1152]);
});
const phone={width:390,height:844,pixelRatio:3,running:true,dt:.016,touch:true};
test('手机自动画质分档，暂停看细节，恢复播放沿用上次流畅档位',()=>{
  const measure=resolution();
  const width=(extra={},id='echo')=>measure(id,{...phone,...extra},8192)[0];
  const first=width();
  assert.equal(first,702);
  assert.equal(width({dt:.075}),first);
  for(let i=0;i<20;i++)assert.equal(width(),first);
  const slow=Array.from({length:64},(_,i)=>width({dt:i%2?.025:.06}));
  assert.equal(new Set(slow).size,3);
  assert.ok(slow.at(-1)<first);
  assert.ok(width({running:false})>first);
  assert.equal(width(),slow.at(-1));
  for(let i=0;i<240;i++)width();
  assert.equal(width(),first);
  for(let i=0;i<36;i++)width({dt:.057});
  assert.equal(width({},'forest'),first);
});

test('触屏横屏和高密度设备受同一像素预算和纹理上限约束',()=>{
  const landscape={...phone,width:915,height:674};
  assert.ok(handheld(landscape));
  assert.ok(!handheld({...landscape,touch:false}));
  const measure=resolution();
  const [w,h]=measure('city',landscape,8192);
  const [W,H]=measure('city',{...landscape,ultra:true},8192);
  assert.ok(w*h<=1122000&&W*H<=3103000&&W>w);
  assert.ok(Math.abs(w/h-landscape.width/landscape.height)<.002);
  assert.equal(measure('city',{...landscape,ultra:true},1024)[0],1024);
});
