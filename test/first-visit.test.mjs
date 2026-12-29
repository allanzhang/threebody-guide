import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {chapters,eventById} from '../src/lib/data.mjs';
import {story,volumesFor} from '../src/lib/story.mjs';
import {storyTerms} from '../src/lib/story-terms.mjs';
import {tokenize} from '../src/lib/terms.mjs';
import {throughlines} from '../src/lib/throughlines.mjs';
import {scenes} from '../src/lib/reader-scenes.mjs';
import {guides,readerTokens,fullReaderTokens} from '../src/lib/reader-glossary.mjs';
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
test('读者在时间线、主线或两种按卷模式下查问智子，指向同一个对象',()=>{
  for(const [n,name] of [[34,'智子'],[73,'人形智子'],[75,'人形智子'],[80,'人形智子'],[95,'人形智子']]){
    const text=chapters[n-1].text;
    const word=readerTokens(text,n).find(t=>Array.isArray(t)&&t[0]==='智子');
    assert.equal(guides[word[1]].name,name);
    assert.equal(fullReaderTokens(text,n).find(t=>t.word==='智子').name,name);
  }
  for(const key of ['lost-world','australia','blindness','tea','mini-universe','pocket-farm','two-clocks']){
    const matches=tokenize(eventById.get(key).summary).filter(t=>t.word?.includes('智子'));
    assert.deepEqual(matches.map(t=>t.href),['/characters/zhi-zi/'],key);
  }
  assert.equal(tokenize(eventById.get('chase').summary).find(t=>t.word==='智子').href,'/concepts/sophon/');
  for(const [id,name] of [['blockade','智子'],['broadcast','人形智子']]){
    const s=story.find(row=>row.id===id);
    assert.ok(storyTerms(s,s.text.join('')).some(t=>t.name===name));
  }
});
test('十问人物解说承接当前情节，同一个人每问仅首次出现时标出，卷名可追溯到事件',()=>{
  for(const step of story){
    const seen=new Set(), names=new Set();
    for(const text of [...step.text,step.result]){
      const tokens=storyTerms(step,text,seen);
      assert.equal(tokens.map(t=>t.word||t).join(''),text);
      for(const t of tokens.filter(t=>t.person)){
        assert.equal(t.info,step.name+' · 人物',t.name);
        assert.ok(!names.has(t.name)&&t.note&&existsSync('public'+t.image),t.name);
        names.add(t.name);
      }
    }
    assert.ok(names.size,step.id);
    assert.deepEqual(volumesFor(step).map(b=>b.order),({contact:[1],blockade:[1],wall:[2,3],split:[2],deterrence:[2]})[step.id]||[3]);
    for(const [prompt,answer,path,link] of [step.more,...step.further||[]]){
      assert.ok(prompt&&answer&&path&&link);
      const key=new URL(path,'https://example.com').searchParams.get('line');
      if(key)assert.ok(throughlines.some(t=>t.key===key),path);
    }
  }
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
