import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {archives,books,chapters,characters,concepts,events,readings} from '../src/lib/data.mjs';
import {eventFocus,eventPlate,archivePlate,partPlate,thumbFor} from '../src/lib/plates.mjs';
import {throughlines,threadFor} from '../src/lib/throughlines.mjs';
import {connections,readingPath} from '../src/lib/reading-path.mjs';
import {readerNotes} from '../src/lib/reader-notes.mjs';
import {regions,bearings} from '../src/lib/locations.mjs';
import {tokenize} from '../src/lib/terms.mjs';

function image(path){
  assert.ok(path && existsSync('public'+path),'缺少图 '+path);
}
test('每份宇宙档案有自己的主体图、位置和图注',()=>{
  const photos=archives.map(a=>archivePlate(a.id));
  assert.equal(new Set(photos.map(i=>i.src)).size,archives.length);
  for(const a of archives){
    const item=archivePlate(a.id);
    assert.ok(item.caption && item.where,a.id);
    image(item.src);
    image(thumbFor(a.type,a.id));
  }
  assert.match(archivePlate('tang').where,/造船厂/);
  for(const id of ['blue','gray'])assert.match(archivePlate(id).where,/DX3906/);
});
test('每个地点只在一个空间分区内，同时提供两个有说明的对照入口',()=>{
  const places=archives.filter(a=>a.type==='place').map(a=>a.id).sort();
  assert.deepEqual(regions.flatMap(r=>r.ids).sort(),places);
  assert.deepEqual(Object.keys(bearings).sort(),places);
  for(const [id,[a,b,c,d]] of Object.entries(bearings)){
    assert.equal(new Set([id,a,c]).size,3);
    assert.ok(b && d);
    for(const other of [a,c]) image(archivePlate(other).thumb);
  }
});
test('每个事件有画面、缩略图、地点和解说',()=>{
  assert.deepEqual(new Set(eventFocus.keys()),new Set(events.map(e=>e.id)));
  for(const e of events){
    const photo=eventPlate(e.id);
    assert.ok(photo.caption && photo.where,e.id);
    image(photo.src);
    image(photo.thumb);
  }
  for(const c of characters)image(thumbFor('character',c.id));
});
test('三卷每一段都有插图和单独的观察提示',()=>{
  assert.equal(readerNotes.length,chapters.length);
  assert.equal(new Set(readerNotes).size,chapters.length);
  chapters.forEach((part,i)=>{
    assert.ok(readerNotes[i].trim().length,part.title);
    image(partPlate(i).src);
    image(thumbFor('part',i));
  });
});
test('讲解顺序可跨时间和地点，39 个问题完整覆盖时间线',()=>{
  assert.equal(throughlines.length,39);
  assert.equal(new Set(throughlines.map(l=>l.key)).size,throughlines.length);
  assert.deepEqual(new Set(throughlines.flatMap(l=>l.ids)),new Set(events.map(e=>e.id)));
  for(const line of throughlines){
    assert.ok(line.question && line.explain && line.ids.length>1,line.key);
    assert.equal(new Set(line.ids).size,line.ids.length);
    image(thumbFor('question',line.key));
  }
  const singer=threadFor('cleaner');
  assert.ok(singer.ids.includes('outer-paper'));
  assert.match(singer.explain,/66 年.+67 年/);
  assert.ok(threadFor('deterrence-failure').ids.includes('four-d-fragment'));
  assert.match(threadFor('tang-yard').question,/海军/);
});
test('从人物、概念、档案、专题和分卷都能进入问题与主线，科学背景另行标注',()=>{
  const volumes=books.map(b=>({events:b.guide.map(g=>g[2])}));
  for(const item of [...archives,...concepts,...readings,...characters,...volumes]){
    const path=readingPath(item);
    assert.ok(path.index>=0 && path.step && threadFor(path.event.id),item.id);
    assert.equal(!!path.background,!item.events.length);
    if(!path.background)assert.ok(item.events.includes(path.event.id));
  }
  assert.ok(connections('deterrence-failure').some(c=>c.label==='两地对读'));
  assert.equal(readingPath(concepts.find(c=>c.id==='two-dimensional-foil')).event.id,'outer-paper');
});
test('行内配图优先识别复合词和别名，保持原句并避免重复标注',()=>{
  const raw='“小纸片”是二向箔。DX3906 星系内有蓝星，智子工程和智子。';
  const chunks=tokenize(raw);
  assert.equal(chunks.map(p=>p.word||p).join(''),raw);
  assert.deepEqual(chunks.filter(p=>p.name).map(p=>p.name),['二向箔','DX3906 星系','蓝星','智子工程','智子']);
  for(const p of chunks)if(p.name) image(p.image);
  assert.deepEqual(tokenize('小纸片。',['二向箔']),['小纸片。']);
  assert.deepEqual(tokenize('智子小姐。'),['智子小姐。']);
});
