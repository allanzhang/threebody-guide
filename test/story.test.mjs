import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, events, eventById } from '../src/lib/data.mjs';
import { story, storyFor } from '../src/lib/story.mjs';
import { intervals } from '../src/lib/eons.mjs';
import { journeys } from '../src/lib/chronology.mjs';

test('主线覆盖全部事件与导读，图中每个落点都能回到原问题', () => {
  assert.equal(story.length, 10);
  assert.equal(new Set(story.map(s => s.id)).size, story.length);
  assert.ok(events.every(event => story.includes(storyFor(event.id))));
  for (const part of chapters) assert.ok(part.events.length && part.events.every(storyFor), part.title);
  const assigned = new Set();
  for (const step of story) {
    for (const id of [step.from, ...step.also || []]) {
      assert.ok(eventById.has(id) && !assigned.has(id), id);
      assigned.add(id);
    }
    for (const [i, row] of step.rows.entries()) {
      assert.ok(row.left || row.right);
      assert.ok(row.note?.trim(), step.id+' 需要逐步解读');
      for (const [id, when, action] of [row.left, row.right].filter(Boolean)) {
        assert.ok(when && action && eventById.has(id));
        assert.equal(storyFor(id), step, id);
      }
      if (row.send) {
        assert.ok(row[row.send === 'left' ? 'right' : 'left']);
        assert.ok(step.rows[i+1]?.[row.send], '连线必须到达对侧节点');
      }
      if (row.sync) assert.ok(row.left && row.right && !row.send);
    }
    const url = new URL(step.more[2], 'https://example.com');
    if (url.searchParams.has('clock')) assert.ok(intervals.some(c => c.id === url.searchParams.get('clock')));
    if (url.searchParams.has('route')) assert.ok(journeys[url.searchParams.get('route')][1].split(' ').includes(url.searchParams.get('event')));
  }
});

test('首屏全貌图的十个转折与各问顺序一致，每问分四步，事件地址唯一', () => {
  assert.deepEqual(story.map(s=>s.id), ['contact','blockade','wall','split','deterrence','handover','broadcast','shelter','voyage','return']);
  const points = new Set();
  for (const step of story) {
    assert.equal(step.rows.length,4);
    for (const row of step.rows) for (const point of [row.left,row.right].filter(Boolean)) {
      assert.ok(!points.has(point[0]),point[0]);
      points.add(point[0]);
    }
  }
  assert.equal(points.size,49);
});

test('区分伏笔、两地同时行动、广播与收到消息，星环号和亨特号分别对时', () => {
  assert.equal(storyFor('magic-in-constantinople').id, 'handover');
  assert.equal(storyFor('solar-amplifier-launch').id, 'contact');
  assert.equal(storyFor('wang-miao-countdown').id, 'blockade');
  const pairs = story.flatMap(step => step.rows.filter(r => r.sync).map(r => [r.left[0],r.right[0]]));
  assert.deepEqual(pairs, [
    ['deterrence-failure','four-d-fragment'],
    ['star-voyage','galaxy-era-meeting'],
    ['sixteen-days','stone']
  ]);
  const news = storyFor('broadcast-of-coordinates').rows;
  assert.deepEqual(news.map(r => (r.left || r.right)[0]), [
    'broadcast-of-coordinates','message-arrives','light-hit','trisolaris-destroyed'
  ]);
});
