// 共享数据入口：全站唯一数据读取点 + 路径 helper（base 前缀集中处理）
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const load = (name) => JSON.parse(readFileSync(join(ROOT, 'content', `${name}.json`), 'utf8'));

export const books = load('books');
export const eras = load('eras');
export const events = load('events');
export const concepts = load('concepts');
export const pictureCaptions = load('concept-pictures');
export const characters = load('characters');
export const archives = load('archives');
export const chapters = load('chapters');
export const links = load('links');
export const categories={civilization:'文明',organization:'组织',place:'地点',ship:'舰船'};
export const readings = load('readings');
export const companionEntries = load('encyclopedia/companions');

// Long articles are kept outside the small records used by the atlas and reader.
export function loadArticles(family) {
  const directory = join(ROOT, 'content', 'encyclopedia', family);
  const records = new Map();
  for (const file of readdirSync(directory).filter(name => name.endsWith('.json'))) {
    const articles = load('encyclopedia/' + family + '/' + file.slice(0,-5));
    for (const [id, article] of Object.entries(articles)) {
      if (records.has(id)) throw new Error('重复长文 ' + family + '/' + id);
      records.set(id,article);
    }
  }
  return records;
}

const index = (list) => new Map(list.map((x) => [x.id, x]));
export const bookById = index(books);
export const eraById = index(eras);
export const eventById = index(events);
export const conceptById = index(concepts);
export const characterById = index(characters);
export const archiveById = index(archives);
export const readingById = index(readings);

const BASE = () => (import.meta.env?.BASE_URL || '/').replace(/\/+$/, '');

/** 站内页面路径加 base 前缀 */
export function pageUrl(path) {
  return `${BASE()}${path}`;
}

/** 静态资源路径加 base 前缀 */
export function imageUrl(path) {
  return `${BASE()}${path}`;
}

export function pictureUrl(id, thumb = false) {
  return imageUrl('/glossary/' + (thumb ? 'small/' : '') + id + '.webp');
}

/** 银河纪元与广播、掩体纪元并行。站内分组按叙事顺序进入各分支。 */
export function sortedEras() {
  return [...eras].sort((a, b) => a.order - b.order);
}

/** 某纪元内事件按 order 排序 */
export function eraEvents(eraId) {
  return events.filter((e) => e.eraId === eraId).sort((a, b) => a.order - b.order);
}

const CONCEPT_GROUPS = [
  { key: 'law', title: '法则与理论' },
  { key: 'tech', title: '科技与器物' },
  { key: 'org', title: '组织与文明' },
  { key: 'astro', title: '天文与宇宙' },
  { key: 'physics', title: '物理与时空' },
];
export function conceptGroups() {
  return CONCEPT_GROUPS.map((g) => ({
    ...g,
    items: concepts
      .filter((c) => c.group === g.key)
      .map((c, i) => [c, i])
      .sort(([a, i], [b, j]) => {
        const ka = storyOrderKey(a.events, i), kb = storyOrderKey(b.events, j);
        return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || ka[3] - kb[3];
      })
      .map(([c]) => c),
  }));
}

/** 事件在每个纪元内按故事时间统一编号。三卷叙事有交叉，卷序只作兜底。 */
const eraOrderOf = new Map(eras.map((e) => [e.id, e.order]));
const bookOrderOf = new Map(books.map((b) => [b.id, b.order]));
const eventTimeKey = new Map(events.map((e) => [e.id, [eraOrderOf.get(e.eraId) ?? 9, e.order, bookOrderOf.get(e.bookId) ?? 9]]));
const cmpKey = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** 实体「首次提及/最早出场」= 关联事件中全局时间键最小者；无事件引用 → null（排组尾保持原序） */
function firstTimeKey(ids) {
  let best = null;
  for (const id of ids || []) {
    const k = eventTimeKey.get(id);
    if (k && (!best || cmpKey(k, best) < 0)) best = k;
  }
  return best;
}

/** 概念/人物共用最早关联事件时间键，原 JSON 索引兜底。 */
export function storyOrderKey(ids, idx) {
  const k = firstTimeKey(ids);
  return k ? [...k, idx] : [9, 9, Infinity, idx];
}

const CHAR_GROUPS = [
  { key: 'origin', title: '红岸与地球往事' },
  { key: 'face', title: '面壁与执剑' },
  { key: 'eto', title: '地球三体组织与异星文明' },
  { key: 'support', title: '星舰与远航' },
  { key: 'story', title: '云天明童话中的人物' },
  { key: 'game', title: '《三体》游戏中的角色' },
];
export function characterGroups() {
  return CHAR_GROUPS.map((g) => ({
    ...g,
    items: characters
      .filter((c) => c.group === g.key)
      .map((c, i) => [c, i])
      .sort(([a, i], [b, j]) => {
        const ka = storyOrderKey(a.events, i), kb = storyOrderKey(b.events, j);
        return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || ka[3] - kb[3];
      })
      .map(([c]) => c),
  }));
}
