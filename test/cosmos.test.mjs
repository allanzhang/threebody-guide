import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {events,eventById,books,eras,chapters,archives,links} from '../src/lib/data.mjs';
import {observers,journeys,epochs,scenes,watch} from '../src/lib/chronology.mjs';
import {makeModel} from '../src/lib/space/models.mjs';
import {hypercube} from '../src/lib/space/tableaux.js';
import {domain,game,echo} from '../src/lib/lab.mjs';

test('按卷导读与事件双向覆盖，三卷按各自结构分段',()=>{
 assert.deepEqual(books.map(b=>chapters.filter(p=>p.bookId===b.id).length),[36,25,34]);
 for(const part of chapters){
   assert.ok(part.title&&part.text&&part.section&&!part.section.includes('undefined'));
   for(const id of part.events)assert.equal(eventById.get(id)?.bookId,part.bookId,id);
 }
 for(const ev of events)assert.ok(chapters.some(p=>p.events.includes(ev.id)),ev.title);
});
test('档案与场景的素材、引用和唯一性',()=>{
 assert.equal(new Set(archives.map(a=>a.id)).size,archives.length);
 for(const item of archives){
  assert.ok(item.intro&&item.detail&&item.echo&&item.events.length);
  assert.ok(existsSync('public/universe/'+item.art+'.webp'));
  item.events.forEach(id=>assert.ok(eventById.has(id)));
 }
 for(const [,,id,art] of scenes){
  assert.ok(eventById.has(id));assert.ok(existsSync('public/universe/'+art+'.webp'));
 }
});
test('路线、观察者、前情和后续均有可用的事件节点',()=>{
 for(const [,keys] of journeys.slice(1))for(const id of keys.split(' '))assert.ok(eventById.has(id),id);
 for(const [id,...rows] of epochs){assert.ok(eventById.has(id));assert.equal(rows.length,observers.length-1)}
 for(const [i,e] of events.entries()){
  assert.ok(links.some(l=>l.includes(e.id)),e.id);
  for(const [j] of observers.entries())assert.ok(watch(events,i,j));
 }
 for(const [a,b] of links)assert.ok(eventById.get(a).order<eventById.get(b).order);
 for(const era of eras)assert.ok(events.some(ev=>ev.eraId===era.id&&ev.isMajorEvent));
 for(const id of ['curse-broadcast','dark-forest-confirmed','snow-engineering','luo-ji-deterrence'])assert.ok(eventById.get(id).isMajorEvent);
});
test('四维旋转投影与实验室的边界条件',()=>{
 for(const key of ['remnants','relics','game','night','fable'])assert.ok(makeModel(key,500).every(Number.isFinite));
 for(const angle of [0,Math.PI*.5,Math.PI]){
   const p=hypercube(angle);assert.equal(p.length,16);assert.ok(p.flat().every(Number.isFinite));
 }
 assert.deepEqual(echo(4,0),[1971,1975,1975,1979]);assert.equal(echo(4,3)[3],1982);
 assert.ok(domain(42,42).trapped);assert.ok(!domain(43,42).trapped);
 assert.deepEqual(game(40,20,30),[16,70,38]);
});
