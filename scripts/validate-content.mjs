#!/usr/bin/env node
// 三体图鉴内容校验器：引用完整性 + 必填/唯一性 + 双向链接对称 + self-test
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {loadArticles,conceptById} from '../src/lib/data.mjs';

const ROOT = process.cwd();
const load = (name) => JSON.parse(readFileSync(join(ROOT, 'content', `${name}.json`), 'utf8'));

function validate(data) {
  const { books, eras, events, concepts, characters } = data;
  const errors = [];

  const checkUnique = (list, label) => {
    const seen = new Set();
    for (const x of list) {
      if (seen.has(x.id)) errors.push(`${label} id 重复: ${x.id}`);
      seen.add(x.id);
    }
  };
  checkUnique(books, 'books'); checkUnique(eras, 'eras');
  checkUnique(events, 'events'); checkUnique(concepts, 'concepts'); checkUnique(characters, 'characters');

  const required = (obj, fields, label) => {
    for (const f of fields) {
      if (obj[f] === undefined || obj[f] === '') errors.push(`${label} ${obj.id} 缺少必填字段 ${f}`);
    }
  };

  const bookIds = new Set(books.map((b) => b.id));
  const eraIds = new Set(eras.map((e) => e.id));
  const eventIds = new Set(events.map((e) => e.id));
  const conceptIds = new Set(concepts.map((c) => c.id));
  const charIds = new Set(characters.map((c) => c.id));

  for (const b of books) required(b, ['id', 'title', 'order'], 'book');
  for (const e of eras) required(e, ['id', 'name', 'years', 'startYear', 'order', 'heroTitle', 'color', 'colorSoft', 'intro'], 'era');

  for (const ev of events) {
    required(ev, ['id', 'title', 'bookId', 'eraId', 'yearLabel', 'order', 'summary', 'characters', 'concepts'], 'event');
    if (!bookIds.has(ev.bookId)) errors.push(`event ${ev.id} 引用了不存在的 book ${ev.bookId}`);
    if (!eraIds.has(ev.eraId)) errors.push(`event ${ev.id} 引用了不存在的 era ${ev.eraId}`);
    for (const cid of ev.characters) if (!charIds.has(cid)) errors.push(`event ${ev.id} 引用了不存在的人物 ${cid}`);
    for (const cid of ev.concepts) if (!conceptIds.has(cid)) errors.push(`event ${ev.id} 引用了不存在的概念 ${cid}`);
    if (ev.image && !existsSync(join(ROOT, 'public', ev.image))) errors.push(`event ${ev.id} 图片文件不存在: ${ev.image}`);
  }

  for (const c of concepts) {
    required(c, ['id', 'name', 'tagline', 'group', 'inBook', 'science', 'events', 'characters', 'related'], 'concept');
    if (!['law', 'tech', 'org', 'astro', 'physics'].includes(c.group)) errors.push(`concept ${c.id} 分组非法: ${c.group}`);
    for (const eid of c.events) if (!eventIds.has(eid)) errors.push(`concept ${c.id} 引用了不存在的事件 ${eid}`);
    for (const cid of c.characters) if (!charIds.has(cid)) errors.push(`concept ${c.id} 引用了不存在的人物 ${cid}`);
    for (const rid of c.related) if (!conceptIds.has(rid)) errors.push(`concept ${c.id} 的 related 引用了不存在的概念 ${rid}`);
  }

  for (const ch of characters) {
    required(ch, ['id', 'name', 'tagline', 'group', 'who', 'role', 'storyline', 'events', 'concepts'], 'character');
    if (!['origin', 'face', 'eto', 'support', 'story', 'game'].includes(ch.group)) errors.push(`character ${ch.id} 分组非法: ${ch.group}`);
    for (const eid of ch.events) if (!eventIds.has(eid)) errors.push(`character ${ch.id} 引用了不存在的事件 ${eid}`);
    for (const cid of ch.concepts) if (!conceptIds.has(cid)) errors.push(`character ${ch.id} 引用了不存在的概念 ${cid}`);
    if (ch.portrait && !ch.portrait.startsWith('/')) errors.push(`character ${ch.id} portrait 必须以 / 开头`);
    if (ch.portrait && !existsSync(join(ROOT, 'public', ch.portrait))) errors.push(`character ${ch.id} 肖像文件不存在: ${ch.portrait}`);
  }

  // 双向链接对称检查（双向各扫一遍）
  const checkSym = (listA, fieldA, listB, fieldB, idSetB, idSetA, label) => {
    const oneWay = (from, fA, to, fB, ids) => {
      for (const a of from) {
        for (const id of a[fA] || []) {
          if (!ids.has(id)) continue; // 存在性已查
          const b = to.find((x) => x.id === id);
          if (b && fB && !(b[fB] || []).includes(a.id)) {
            errors.push(`双向链接不对称(${label}): ${a.id} 引用了 ${id}，但 ${b.id} 反向缺失`);
          }
        }
      }
    };
    oneWay(listA, fieldA, listB, fieldB, idSetB);
    if (fieldB) oneWay(listB, fieldB, listA, fieldA, idSetA);
  };
  checkSym(events, 'characters', characters, 'events', charIds, eventIds, '事件↔人物');
  checkSym(events, 'concepts', concepts, 'events', conceptIds, eventIds, '事件↔概念');
  checkSym(characters, 'concepts', concepts, 'characters', conceptIds, charIds, '人物↔概念');
  checkSym(concepts, 'related', concepts, 'related', conceptIds, conceptIds, '概念↔概念');

  // 孤立/悬空检测：实体进册必须至少有一条链接（事件/人物/概念互相勾稽）
  const evCharRef = new Map(characters.map((c) => [c.id, []]));
  const evConRef = new Map(concepts.map((c) => [c.id, []]));
  for (const ev of events) {
    if ((ev.characters || []).length === 0 && (ev.concepts || []).length === 0)
      errors.push(`event ${ev.id} 孤立：未关联任何人物与概念`);
    for (const cid of ev.characters || []) if (evCharRef.has(cid)) evCharRef.get(cid).push(ev.id);
    for (const cid of ev.concepts || []) if (evConRef.has(cid)) evConRef.get(cid).push(ev.id);
  }
  for (const c of characters) {
    if ((c.events || []).length === 0 && (evCharRef.get(c.id) || []).length === 0)
      errors.push(`character ${c.id} 孤立：未关联任何事件（${c.name}）`);
  }
  for (const c of concepts) {
    if ((c.events || []).length === 0 && (c.related || []).length === 0 && (evConRef.get(c.id) || []).length === 0)
      errors.push(`concept ${c.id} 孤立：未关联任何事件或相关概念（${c.name}）`);
  }

  // 解读块字段：存在即须为非空字符串
  for (const ev of events) if (ev.turning !== undefined && (typeof ev.turning !== 'string' || ev.turning === '')) errors.push(`event ${ev.id} turning 必须为非空字符串`);
  for (const c of concepts) if (c.chilling !== undefined && (typeof c.chilling !== 'string' || c.chilling === '')) errors.push(`concept ${c.id} chilling 必须为非空字符串`);
  for (const ch of characters) if (ch.legacy !== undefined && (typeof ch.legacy !== 'string' || ch.legacy === '')) errors.push(`character ${ch.id} legacy 必须为非空字符串`);

  // ---- 概念别名：不得与其他概念名/别名冲突 ----
  const aliasSeen = new Map(concepts.map((c) => [c.name, `concept ${c.id}`]));
  for (const c of concepts) {
    for (const a of c.alias || []) {
      if (!a || typeof a !== 'string') errors.push(`concept ${c.id} alias 非法: ${a}`);
      else if (aliasSeen.has(a)) errors.push(`concept ${c.id} alias「${a}」与 ${aliasSeen.get(a)} 冲突`);
      else aliasSeen.set(a, `concept ${c.id}`);
    }
  }

  return errors;
}

// 新版导读、专题、场景与肖像的完整性校验独立于基础数据，便于用小型样本自检。
function validateEditorial({ books, readings, eras, events, concepts, characters, archives=[] }) {
  const errors = [];
  const known = Object.fromEntries(Object.entries({ books, events, concepts, characters, archives, seeAlso:readings })
    .map(([key,list])=>[key,new Set(list.map(x=>x.id))]));
  const fields = (row, keys) => {
    for (const field of keys) {
      if (typeof row[field] !== 'string' || !row[field].trim()) errors.push(row.id+' 缺少正文 '+field);
    }
  };
  const refs = (row, names) => {
    for (const name of names) {
      const ids = row[name];
      if (!Array.isArray(ids) || !ids.length) { errors.push(row.id+' 缺少关联 '+name); continue; }
      for (const id of ids) if (!known[name].has(id)) errors.push(row.id+' 引用了不存在的 '+name+' '+id);
      if (new Set(ids).size !== ids.length) errors.push(row.id+' 重复关联 '+name);
    }
  };
  for (const row of [...books,...eras,...readings]) {
    if (!row.art || !existsSync(join(ROOT,'public/universe',row.art+'.webp'))) errors.push(row.id+' 场景图缺失');
  }
  for (const b of books) {
    fields(b,['opener','intro']);
    refs(b,['characters','concepts']);
    if (!b.guide?.length) errors.push(b.id+' 缺少导读');
    for (const [title,body,id] of b.guide||[]) {
      if (!title || !body || !events.some(event=>event.id===id && event.bookId===b.id)) errors.push(b.id+' 导读引用与卷次不符 '+id);
    }
  }
  const seen = new Set();
  for (const r of readings) {
    fields(r,['id','title','lead','theme']);
    if (seen.has(r.id)) errors.push('重复专题 '+r.id);
    seen.add(r.id);
    if (!known.books.has(r.bookId)) errors.push(r.id+' 卷次不存在');
    refs(r,['characters','concepts','events','archives','seeAlso']);
    if (r.seeAlso?.includes(r.id)) errors.push(r.id+' 延伸阅读指向自己');
    if (!r.sections?.length) errors.push(r.id+' 缺少正文');
    for (const part of r.sections||[]) {
      if (!part.heading || !part.paragraphs?.length || part.paragraphs.some(p=>typeof p!=='string'||!p.trim())) errors.push(r.id+' 正文段落为空');
    }
  }
  const portraits = new Set();
  for (const c of characters) {
    fields(c,['choices','legacy']);
    if (c.portrait) {
      if (c.portraitIndex != null || c.emblem || portraits.has(c.portrait)) errors.push(c.id+' 独立肖像重复或存在多个来源');
      portraits.add(c.portrait);
      continue;
    }
    if (c.emblem && existsSync(join(ROOT,'public/universe',c.emblem+'.webp'))) continue;
    if (!Number.isInteger(c.portraitIndex) || c.portraitIndex<0 || c.portraitIndex>=63 || portraits.has(c.portraitIndex)) errors.push(c.id+' 肖像格重复或越界');
    const sheet = 'cast-' + String.fromCharCode(97 + Math.floor(c.portraitIndex/9)) + '.webp';
    if (!existsSync(join(ROOT,'public/universe',sheet))) errors.push(c.id+' 肖像图集缺失 '+sheet);
    portraits.add(c.portraitIndex);
  }
  for (const c of concepts) {
    fields(c,['details','chilling']);
    for(const link of [c.source,...(c.furtherSources||[])].filter(Boolean)) {
      if (!link[0] || !URL.canParse(link[1]) || !link[1].startsWith('https://')) errors.push(c.id+' 资料地址无效');
    }
  }
  for (const e of events) fields(e,['details','turning','yearLabel']);
  return errors;
}

// 独立文章和图鉴摘要共用 id。不能缺稿时回退成一行介绍和链接。
function validateArticles(family, items, articles, count) {
  const issues=[];
  const ids=new Set(items.map(x=>x.id));
  for(const id of articles.keys()) if(!ids.has(id)) issues.push(family+' 孤立长文 '+id);
  for(const id of ids) {
    const article=articles.get(id);
    const label=family+'/'+id;
    if(!article){issues.push(label+' 缺少长文');continue}
    const {lead,sections,parts}=article;
    const nonempty=value=>typeof value==='string' && value.trim().length>0;
    if(!nonempty(lead)) issues.push(label+' 缺少导语');
    if(!Array.isArray(sections)||sections.length<3||sections.some(s=>!nonempty(s?.title)||
       !Array.isArray(s.paragraphs)||!s.paragraphs.length||!s.paragraphs.every(nonempty))) {
      issues.push(label+' 正文分节缺失或为空');
    } else if(new Set(sections.map(s=>s.title)).size!==sections.length) issues.push(label+' 小标题重复');
    if(Array.isArray(sections)){
      const anchors=new Set();
      sections.forEach((s,i)=>{
        const anchor=s?.anchor??(family==='archives'?['what','echo'][i]:null)??'part-'+i;
        if(!/^(?:part-\d+|sec-[a-z0-9-]+|what|echo)$/.test(anchor)||anchors.has(anchor))issues.push(label+' 段落锚点无效或重复 '+anchor);
        anchors.add(anchor);
        if(s?.picture&&(!conceptById.has(s.picture.concept)||!nonempty(s.picture.caption)))issues.push(label+' 配图或图注缺失 '+anchor);
      });
    }
    if(!Array.isArray(parts)||!parts.length||parts.some((n,i)=>!Number.isInteger(n)||n<1||n>count||(i>0&&n<=parts[i-1]))) {
      issues.push(label+' 对读段号应存在并按书中顺序排列');
    }
  }
  return issues;
}

const data = {
  books: load('books'), eras: load('eras'), events: load('events'),
  concepts: load('concepts'), characters: load('characters'), readings:load('readings'), archives:load('archives'), chapters:load('chapters'),
};

if (process.argv.includes('--self-test')) {
  // 用内置合成数据自检，不依赖 content 是否有内容
  const makeData = () => ({
    books: [{ id: 'b1', title: 'B', subtitle: '', order: 1, intro: '', cover: '' }],
    eras: [{ id: 'e1', name: 'E', years: '1–2', startYear: 1, order: 1, heroTitle: 'H', color: '#fff', colorSoft: '#000', intro: '', hero: '' }],
    events: [{ id: 'ev1', title: 'T', subtitle: '', bookId: 'b1', eraId: 'e1', yearLabel: '1', order: 1, isMajorEvent: false, summary: 'S', characters: ['c1'], concepts: [], image: '', note: '' }],
    concepts: [],
    characters: [{ id: 'c1', name: 'N', alias: '', tagline: 'T', group: 'origin', isCore: false, who: 'W', role: 'R', storyline: 'S', choices: '', events: ['ev1'], concepts: [], portrait: '' }],
  });
  // 用例1：非法引用必须被捕获
  const broken1 = makeData();
  broken1.events[0].bookId = 'none';
  if (validate(broken1).length === 0) { console.error('✗ self-test 失败：非法引用未被捕获'); process.exit(1); }
  // 用例2：双向不对称必须被捕获（事件删掉人物引用，人物仍引用事件）
  const broken2 = makeData();
  broken2.events[0].characters = [];
  if (validate(broken2).length === 0) { console.error('✗ self-test 失败：双向不对称未被捕获'); process.exit(1); }
  // 用例3：图片覆写文件不存在必须被捕获（portrait / event.image 同名替换机制的门禁）
  const broken3 = makeData();
  broken3.characters[0].portrait = '/images/does-not-exist.svg';
  broken3.events[0].image = '/images/does-not-exist.svg';
  if (validate(broken3).length < 2) { console.error('✗ self-test 失败：图片文件缺失未被捕获'); process.exit(1); }
  // 用例4：解读字段存在但为空必须被捕获
  const broken6 = makeData();
  broken6.events[0].turning = '';
  if (validate(broken6).length === 0) { console.error('✗ self-test 失败：空 turning 未被捕获'); process.exit(1); }
  // 用例6：孤立人物（未关联任何事件）必须被捕获
  const broken9 = makeData();
  broken9.characters[0].events = [];
  broken9.events[0].characters = [];
  const errs9 = validate(broken9);
  if (!errs9.some((e) => e.includes('孤立'))) { console.error('✗ self-test 失败：孤立人物未被捕获'); process.exit(1); }
  // 用例5：概念分组非法 / alias 冲突必须被捕获
  const broken7 = makeData();
  broken7.concepts = [{ id: 'cp1', name: 'N', tagline: 'T', group: 'bogus', inBook: 'B', science: 'S', events: [], characters: [], related: [] }];
  if (validate(broken7).length === 0) { console.error('✗ self-test 失败：非法分组未被捕获'); process.exit(1); }
  const broken8 = makeData();
  broken8.concepts = [
    { id: 'cp1', name: 'N1', tagline: 'T', group: 'law', inBook: 'B', science: 'S', events: [], characters: [], related: [] },
    { id: 'cp2', name: 'N2', tagline: 'T', group: 'law', inBook: 'B', science: 'S', events: [], characters: [], related: [], alias: ['N1'] },
  ];
  if (validate(broken8).length === 0) { console.error('✗ self-test 失败：alias 冲突未被捕获'); process.exit(1); }
  const sample = {books:[],eras:[],characters:[],concepts:[],events:[],readings:[{id:'orphan',art:'not-a-picture',characters:['ghost']}]};
  const issues = validateEditorial(sample);
  if (!issues.some(e=>e.includes('场景图缺失')) || !issues.some(e=>e.includes('ghost')) || !issues.some(e=>e.includes('卷次不存在'))) {
    console.error('✗ self-test 失败：专题资料缺失未被捕获'); process.exit(1);
  }
  const empty=new Map([['empty',{lead:' ',sections:[],parts:[2,1]}]]);
  const badArticles=validateArticles('concepts',[{id:'empty'},{id:'missing'}],empty,2);
  if(badArticles.length!==4) throw Error('长文缺稿、空段或段号错误未检出');
  console.log('✓ self-test 通过，已覆盖引用、双向关联、图像、专题与百科正文');
  process.exit(0);
}

const families=['concepts','characters','archives'];
const errors = [...validate(data),...validateEditorial(data),
  ...families.flatMap(key=>validateArticles(key,data[key],loadArticles(key),data.chapters.length))];
if (errors.length > 0) {
  console.error('✗ 校验失败:');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(`✓ 校验通过，${data.books.length} 卷 / ${data.eras.length} 段纪元 / ${data.events.length} 事件 / ${data.concepts.length} 概念 / ${data.characters.length} 人物 / ${data.readings.length} 专题 / ${families.reduce((n,k)=>n+data[k].length,0)} 篇长文`);
