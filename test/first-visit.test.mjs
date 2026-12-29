import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapters} from '../src/lib/data.mjs';
import {story} from '../src/lib/story.mjs';
import {scenes} from '../src/lib/reader-scenes.mjs';
import {guides,readerTokens} from '../src/lib/reader-glossary.mjs';
import {pairs} from '../src/lib/story-pairs.mjs';
import {partPlate,plate} from '../src/lib/plates.mjs';

test('防剧透正文逐字还原，全三卷均能原地查图，弹出的解释不超过当段范围',()=>{
  const all=new Set();
  for(const [i,part] of chapters.entries()){
    const seen=new Set();
    for(const field of ['text','detail','reading']){
      const tokens=readerTokens(part[field],i+1,seen);
      assert.equal(tokens.map(t=>typeof t==='string'?t:t[0]).join(''),part[field]);
      for(const [word,id] of tokens.filter(Array.isArray)){
        const guide=guides[id];
        assert.ok(guide.from<=i+1&&i+1<=guide.until);
        assert.ok(guide.words.includes(word)&&guide.note&&guide.name);
        assert.ok(existsSync('public'+guide.image),guide.image);
        all.add(id);
      }
    }
    assert.ok(seen.size,part.title);
  }
  assert.equal(all.size,guides.length);
});
test('同一个名字按情节阶段解释，游戏指代和大史别名保留',()=>{
 const resolve=(word,n)=>guides[readerTokens(word,n)[0][1]];
 assert.equal(resolve('大史',1),resolve('史强',1));
 assert.match(resolve('《三体》',4).note,/虚拟/);
 assert.ok(!resolve('叶文洁',5).note.includes('统帅'));
 assert.match(resolve('叶文洁',22).note,/统帅/);
 assert.match(resolve('智子',34).note,/质子/);
 assert.match(resolve('智子',73).note,/机器人/);
 assert.match(resolve('智子',95).note,/小宇宙/);
 assert.deepEqual(readerTokens('二向箔',1),['二向箔']);
});
test('回看只引用早先段落，跨卷插叙、双线交锋和纪年倒序有明确对照',()=>{
 assert.equal(scenes.length,chapters.length);
 for(const [i,{where,previous}] of scenes.entries()){
   assert.ok(where.length>0);
   if(previous!==null)assert.ok(previous>0&&previous<=i);
 }
 for(const [i,back] of [[10,6],[33,24],[58,46],[76,72],[78,62],[90,88],[94,93]])assert.equal(scenes[i-1].previous,back);
});
test('每问时间图都有两个可识别对象、独立缩略图和讲解',()=>{
 for(const s of story){
   assert.equal(pairs[s.id].length,s.lanes.length);
   const used=new Set([plate(s.picture).src]);
   for(const [key,name,note] of pairs[s.id]){
     const image=plate(key);
     assert.ok(name&&note&&existsSync('public'+image.src)&&existsSync('public'+image.thumb),s.id);
     assert.ok(!used.has(image.src),s.id);
     used.add(image.src);
   }
 }
});
test('导读插图与调查、天文观测、广播及地球展开的主体匹配',()=>{
 for(const [part,file] of [[1,'briefing'],[6,'miyun'],[24,'reply-switch'],[25,'assembly'],[46,'coordinates'],[56,'council'],[61,'after-peace'],[77,'cheers'],[92,'earth-rings']]){
   assert.ok(partPlate(part-1).src.endsWith('/'+file+'.webp'),file);
 }
});
