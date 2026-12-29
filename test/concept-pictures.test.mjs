import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { concepts, conceptById, eventById, pictureCaptions, pictureUrl } from '../src/lib/data.mjs';
import { story } from '../src/lib/story.mjs';

test('每个概念都有独立插图与图注，另有两个考察现场', () => {
  const encounters = ['capture','outer-paper'];
  assert.ok(encounters.every(id=>eventById.has(id)));
  const ids = [...concepts.map(c=>c.id), ...encounters];
  assert.deepEqual(Object.keys(pictureCaptions).sort(), ids.sort());
  for (const id of ids) assert.ok(pictureCaptions[id]?.trim(), id);
  for (const {picture} of story) assert.ok(conceptById.has(picture), picture);
});

test('详情图和目录小图均为独立 WebP，检查同一尺寸内是否有重复文件', () => {
  for (const thumb of [false,true]) {
    const images = new Set();
    for (const id of Object.keys(pictureCaptions)) {
      const path = 'public'+pictureUrl(id,thumb);
      const data = readFileSync(path);
      assert.equal(data.toString('ascii',8,12),'WEBP',path);
      assert.ok(data.length > 1000, path);
      const digest = createHash('sha256').update(data).digest('hex');
      assert.ok(!images.has(digest), path);
      images.add(digest);
    }
  }
});
