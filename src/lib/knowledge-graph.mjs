// 知识图谱数据派生：从内容数据 建节点/边 + 骨架分层（纯函数，服务端与测试共用）
import { scenes, sceneEvents } from './chronology.mjs';
import { archives, chapters, readings, links, books as dbBooks, eras as dbEras, events as dbEvents, concepts as dbConcepts, characters as dbCharacters, pageUrl } from './data.mjs';

const CONCEPT_COLOR = { law: '#d8c48a', tech: '#5b8db8', org: '#3fa39c', astro: '#9a7ab8', physics: '#b8836a' };
const CHAR_COLOR = { origin: '#d8c48a', face: '#5b8db8', eto: '#8a6a92', support: '#56616e', story: '#a781ce', game: '#6cbbae' };
const BOOK_COLOR = '#b8a877';

/** 内部节点 id：`${type}:${rawId}`——内容跨类型存在同名 id（dark-forest 兼书与概念等 6 组），必须命名空间隔离 */
export const nodeKey = (type, rawId) => `${type}:${rawId}`;

export function buildGraph(data = null) {
  const books = data ? data.books : dbBooks;
  const eras = data ? data.eras : dbEras;
  const events = data ? data.events : dbEvents;
  const concepts = data ? data.concepts : dbConcepts;
  const characters = data ? data.characters : dbCharacters;

  const eraColor = new Map(eras.map((e) => [e.id, e.color]));
  const bookOrder = new Map(books.map((b) => [b.id, b.order]));

  // 概念 → 卷归属：内容里 inBook 是散文描述而非书 id，改为用它引用事件的 bookId 众数推导（并列取 order 更早的卷；无引用 → null）
  const list = (x) => x || [];
  const eventBook = new Map(events.map((e) => [e.id, e.bookId]));
  const bookRefFor = (c) => {
    const counts = new Map();
    for (const eid of list(c.events)) {
      const bk = eventBook.get(eid);
      if (bk) counts.set(bk, (counts.get(bk) || 0) + 1);
    }
    if (counts.size === 0) return null;
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || (bookOrder.get(a[0]) ?? 9) - (bookOrder.get(b[0]) ?? 9))[0][0];
  };
  const conceptBook = new Map(concepts.map((c) => [c.id, bookRefFor(c)]));

  const nodes = [];
  const nodeById = new Map();
  const add = (n) => { nodes.push(n); nodeById.set(n.id, n); return n; };

  for (const b of books) add({ id: nodeKey('book', b.id), type: 'book', label: b.title, color: BOOK_COLOR, ref: b.id, bookId: b.id });
  for (const e of eras) add({ id: nodeKey('era', e.id), type: 'era', label: e.name, color: e.color, ref: e.id, eraId: e.id });
  for (const ev of events) add({ id: nodeKey('event', ev.id), type: 'event', label: ev.title, color: eraColor.get(ev.eraId), ref: ev.id, eraId: ev.eraId, bookId: ev.bookId, isMajorEvent: Boolean(ev.isMajorEvent) });
  for (const c of concepts) add({ id: nodeKey('concept', c.id), type: 'concept', label: c.name, color: CONCEPT_COLOR[c.group] || '#9aa0a8', ref: c.id, group: c.group, bookRef: conceptBook.get(c.id) });
  for (const ch of characters) add({ id: nodeKey('character', ch.id), type: 'character', label: ch.name, color: CHAR_COLOR[ch.group] || '#9aa0a8', ref: ch.id, group: ch.group, isCore: Boolean(ch.isCore) });

  const edges = [];
  const seen = new Set();
  const push = (a, b, kind) => {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (seen.has(key)) return;
    seen.add(key);
    edges.push({ source: a, target: b, kind });
  };
  // pushDir 用有向 key 去重（related 由 validate 保证对称：声明方直推两个方向，反向重复自动去重 → 每对恰好两条有向边）
  const dirSeen = new Set();
  const pushDir = (a, b, kind) => {
    if (a === b) return;
    const key = `${a}|${b}|${kind}`;
    if (dirSeen.has(key)) return;
    dirSeen.add(key);
    edges.push({ source: a, target: b, kind });
  };
  for (const ev of events) {
    push(nodeKey('event', ev.id), nodeKey('book', ev.bookId), 'event-book');
    push(nodeKey('event', ev.id), nodeKey('era', ev.eraId), 'event-era');
    for (const cid of list(ev.characters)) push(nodeKey('event', ev.id), nodeKey('character', cid), 'event-char');
    for (const cid of list(ev.concepts)) push(nodeKey('event', ev.id), nodeKey('concept', cid), 'event-concept');
  }
  for (const c of concepts) {
    const bk = conceptBook.get(c.id);
    if (bk) push(nodeKey('concept', c.id), nodeKey('book', bk), 'concept-book');
    for (const cid of list(c.characters)) push(nodeKey('concept', c.id), nodeKey('character', cid), 'concept-char');
    for (const rid of list(c.related)) { pushDir(nodeKey('concept', c.id), nodeKey('concept', rid), 'concept-related'); pushDir(nodeKey('concept', rid), nodeKey('concept', c.id), 'concept-related'); }
  }

  const records=data ? (data.archives||[]) : archives;
  for (const item of records) {
    const id=nodeKey(item.type,item.id);
    add({id,type:item.type,ref:item.id,label:item.name});
    for(const event of item.events) push(id,nodeKey('event',event),'archive-event');
  }
  const extras = data ? [] : [
    ...chapters.map((p,i)=>({type:'part', id:String(i), title:p.title, intro:p.text, threads:p.threads, tagline:p.section, events:p.events, bookId:p.bookId})),
    ...readings.map(r=>({...r, type:'reading', intro:r.lead, tagline:r.theme})),
    ...scenes.map(shot=>({type:'scene',id:shot[0],title:shot[1],intro:shot[4],events:sceneEvents(shot)})),
  ];
  for(const item of extras){
    const id=nodeKey(item.type,item.id);
    add({id,type:item.type,ref:item.id,label:item.title});
    for(const kind of ['event','character','concept']){
      for(const target of item[kind+'s']||[])push(id,nodeKey(kind,target),item.type+'-'+kind);
    }
    for(const target of item.threads||[])push(id,target,'part-subject');
    if(item.bookId)push(id,nodeKey('book',item.bookId),item.type+'-book');
  }
  if(!data) for(const [from,to,kind] of links) push('event:'+from,'event:'+to,kind);
  const degree = new Map();
  for (const e of edges) {
    degree.set(e.source, (degree.get(e.source) || 0) + 1);
    degree.set(e.target, (degree.get(e.target) || 0) + 1);
  }
  for (const n of nodes) n.degree = degree.get(n.id) || 0;

  return { nodes, edges, nodeById, books, eras, events, concepts, characters, records, extras };
}

export function topConceptIds(graph, k = 10) {
  const cons = graph.nodes.filter((n) => n.type === 'concept').sort((a, b) => b.degree - a.degree || a.id.localeCompare(b.id));
  if (cons.length === 0) return new Set();
  const threshold = cons[Math.min(k, cons.length) - 1].degree;
  return new Set(cons.filter((n) => n.degree >= threshold).map((n) => n.id));
}

export function skeletonIds(graph) {
  const top = topConceptIds(graph);
  const ids = new Set();
  for (const n of graph.nodes) {
    if (n.type === 'book' || n.type === 'era' || n.type === 'civilization') ids.add(n.id);
    else if (n.type === 'character' && n.isCore) ids.add(n.id);
    else if (n.type === 'event' && n.isMajorEvent) ids.add(n.id);
    else if (n.type === 'concept' && top.has(n.id)) ids.add(n.id);
  }
  return ids;
}

export const LAYOUT = { PAD: 65, COL_W: 550, ROW_H: 67, COL_OFF: 136, MAX_ROWS: 11, ROW_H_CON: 63, COL_OFF_CON: 132, MAX_ROWS_CON: 11, BOOK_Y: 48, ERA_Y: 140, EVENT_Y: 217, BAND_GAP: 42, LABEL_H: 70 };

// 概念/人物分区顺序与标题（与 buildGraph 的 group 颜色表一致）
const CONCEPT_ORDER = ['law', 'tech', 'org', 'astro', 'physics'];
const CONCEPT_GROUP_TITLE = { law: '法则与理论', tech: '科技与器物', org: '组织与文明', astro: '天文与宇宙', physics: '物理与时空' };
const CHAR_ORDER = ['origin', 'face', 'eto', 'support', 'story', 'game'];
const CHAR_GROUP_TITLE = { origin: '红岸与地球往事', face: '面壁与执剑', eto: '地球三体组织与异星文明', support: '星舰与远航', story: '云天明童话', game: '三体游戏' };

/**
 * 分区化布局（方案 A）：
 * 顶部 = 书锚点；中部 = 时间线（纪元分区 + 各纪元事件网格）；
 * 下部 = 概念体系（5 group 分区）+ 人物（6 group 分区）。
 * 每个实体「位置维度 = 颜色维度 = 自身分类」：事件按纪元、概念按 group、人物按 group，
 * 组内多列网格 + 垂直居中，消除单列撑高与大片空白。
 * 返回 { pos, r, W, H, zones }，zones 供前端绘制分区背景与分组标题。
 */
export function layout(graph) {
  const { PAD, COL_W, ROW_H, COL_OFF, MAX_ROWS, ROW_H_CON, COL_OFF_CON, MAX_ROWS_CON, BOOK_Y, ERA_Y, EVENT_Y, BAND_GAP, LABEL_H } = LAYOUT;
  const pos = new Map();
  const zones = [];
  const xi = (i) => PAD + COL_W / 2 + i * COL_W;
  const node = (type, id) => nodeKey(type, id);

  /** 网格放置：bandRows 为带内统一行数（跨列），列内垂直居中避免「上满下空」 */
  const placeGrid = (ids, cx, bandTop, bandRows, opt = {}) => {
    const { rowH = ROW_H, colOff = COL_OFF, maxRows = MAX_ROWS } = opt;
    const n = ids.length;
    if (n === 0) return;
    const rows = Math.max(1, Math.min(maxRows, n));
    const cols = Math.ceil(n / rows);
    const top = bandTop + ((bandRows - rows) / 2) * rowH;
    ids.forEach((id, idx) => {
      const col = Math.floor(idx / rows);
      const row = idx % rows;
      pos.set(id, { x: cx + (col - (cols - 1) / 2) * colOff, y: top + row * rowH });
    });
  };
  const bandRowsOf = (counts, maxRows = MAX_ROWS) => Math.max(1, ...[...counts].map((n) => Math.min(maxRows, Math.max(1, n))));

  // ---- 时间线 band：纪元分区 + 事件网格 ----
  const erasSorted = [...graph.eras].sort((a, b) => a.order - b.order);
  const eraIdx = new Map(erasSorted.map((e, i) => [e.id, i]));
  const eventsByEra = new Map();
  for (const ev of [...graph.events].sort((a, b) => a.order - b.order)) {
    if (!eventsByEra.has(ev.eraId)) eventsByEra.set(ev.eraId, []);
    eventsByEra.get(ev.eraId).push(ev);
  }
  // 每个分区最多容纳四列，扩充行数以避免大纪元挤占相邻分区。
  const gridRows = (counts, cap, gap) => Math.max(bandRowsOf(counts,cap),
    ...counts.map(n=>Math.ceil(n / Math.max(1,Math.floor(COL_W/gap)))));
  const eraRows = gridRows(erasSorted.map((e) => (eventsByEra.get(e.id) || []).length), MAX_ROWS, COL_OFF);
  for (const e of erasSorted) {
    const list = eventsByEra.get(e.id) || [];
    placeGrid(list.map((ev) => node('event', ev.id)), xi(eraIdx.get(e.id)), EVENT_Y, eraRows, {maxRows:eraRows});
    pos.set(node('era', e.id), { x: xi(eraIdx.get(e.id)), y: ERA_Y });
  }
  const eventBottom = EVENT_Y + eraRows * ROW_H;
  zones.push({ kind: 'band', x: xi(0) - COL_W / 2, y: EVENT_Y - 12, w: erasSorted.length * COL_W, label: '时间线' });

  // ---- 概念体系 band：5 group 分区 ----
  const conByGroup = new Map(CONCEPT_ORDER.map((g) => [g, []]));
  for (const c of graph.concepts) if (conByGroup.has(c.group)) conByGroup.get(c.group).push(c);
  const conTop = eventBottom + BAND_GAP;
  const conCounts = CONCEPT_ORDER.map((g) => conByGroup.get(g).length);
  const conRows = gridRows([...conCounts,...['civilization','place','ship'].map(t=>graph.records.filter(a=>a.type===t).length)], MAX_ROWS_CON, COL_OFF_CON);
  for (let i = 0; i < CONCEPT_ORDER.length; i++) {
    const g = CONCEPT_ORDER[i];
    placeGrid(conByGroup.get(g).sort((a, b) => a.id.localeCompare(b.id)).map((c) => node('concept', c.id)), xi(i), conTop + LABEL_H, conRows, { rowH: ROW_H_CON, colOff: COL_OFF_CON, maxRows: conRows });
    zones.push({ kind: 'group', x: xi(i), y: conTop, label: CONCEPT_GROUP_TITLE[g], color: CONCEPT_COLOR[g] });
  }
  const conBottom = conTop + LABEL_H + conRows * ROW_H_CON;
  zones.push({ kind: 'band', x: xi(0) - COL_W / 2, y: conTop - 10, w: 5 * COL_W, label: '概念体系' });

  // ---- 人物 band：按人物分组依次排开，右侧为组织、导读、专题与剧场----
  const chByGroup = new Map(CHAR_ORDER.map((g) => [g, []]));
  for (const c of graph.characters) if (chByGroup.has(c.group)) chByGroup.get(c.group).push(c);
  const charTop = conBottom + BAND_GAP;
  const charCounts = CHAR_ORDER.map((g) => chByGroup.get(g).length);
  const charRows = gridRows([...charCounts, ...['part','scene','reading'].map(t=>graph.extras.filter(a=>a.type===t).length)],MAX_ROWS,COL_OFF);
  for (let i = 0; i < CHAR_ORDER.length; i++) {
    const g = CHAR_ORDER[i];
    placeGrid(chByGroup.get(g).sort((a, b) => a.id.localeCompare(b.id)).map((c) => node('character', c.id)), xi(i), charTop + LABEL_H, charRows, { maxRows: charRows });
    zones.push({ kind: 'group', x: xi(i), y: charTop, label: CHAR_GROUP_TITLE[g], color: CHAR_COLOR[g] });
  }
  const charBottom = charTop + LABEL_H + charRows * ROW_H;
  zones.push({ kind: 'band', x: xi(0) - COL_W / 2, y: charTop - 10, w: CHAR_ORDER.length * COL_W, label: '人物' });

  // ---- 顶部：书锚点（横向贯穿，作为作品维度背景）----
  const W = PAD * 2 + Math.max(CHAR_ORDER.length + (graph.extras.length ? 4 : graph.records.length ? 1 : 0), graph.records.length ? 8 : 5, erasSorted.length) * COL_W;
  const H = charBottom + PAD;
  if (graph.records?.length) {
    for (const [i,type] of ['civilization','place','ship'].entries()){
      const list=graph.records.filter(a=>a.type===type).map(a=>node(type,a.id));
      const x=xi(5+i);
      placeGrid(list,x,conTop+LABEL_H,conRows,{rowH:ROW_H_CON,maxRows:conRows,colOff:COL_OFF_CON});
      zones.push({kind:'group',x,y:conTop,label:['文明与群体','地点','舰船'][i],color:'#99bbcc'});
    }
  }
  const groups=[['organization','组织'],['part','按卷导读'],['reading','专题解读'],['scene','星际剧场']];
  groups.forEach(([type,label],i)=>{
    const list=(i===0?graph.records:graph.extras).filter(row=>row.type===type).map(row=>node(type,row.id));
    if(!list.length)return;
    const x=xi(CHAR_ORDER.length+i);
    placeGrid(list,x,charTop+LABEL_H,charRows,{maxRows:charRows});
    zones.push({kind:'group',x,y:charTop,label,color:'#adc6da'});
  });
  const nBooks = Math.max(1, graph.books.length);
  const xFirst = xi(0), xLast = xi(Math.max(5,erasSorted.length) - 1);
  for (const b of [...graph.books].sort((a, b) => a.order - b.order)) {
    const bx = xFirst + ((b.order - 0.5) / nBooks) * (xLast - xFirst);
    pos.set(node('book', b.id), { x: bx, y: BOOK_Y });
  }
  return { pos, W, H, zones };
}

/** 节点大小（按关联度分级，供前端渲染）：锚点 > 核心事件/人物/高关联概念 > 普通 */
export function nodeSize(graph) {
  const top = topConceptIds(graph);
  const r = new Map();
  for (const n of graph.nodes) {
    let v;
    if (n.type === 'book') v = 22;
    else if (n.type === 'era') v = 15;
    else if (n.type === 'event') v = n.isMajorEvent ? 11 : 7.5;
    else if (n.type === 'concept') v = top.has(n.id) ? 12 : n.degree >= 6 ? 10 : n.degree >= 3 ? 8.5 : 7;
    else if (n.type === 'character') v = n.isCore ? 11 : 8.5;
    else v = 8;
    r.set(n.id, v);
  }
  return r;
}

// 浏览器只接收节点摘要和无向关系。正文、肖像及长文链接在各条目的详情页。
export function graphPayload(graph = buildGraph()) {
  const { pos, W, H, zones } = layout(graph);
  const size = nodeSize(graph);
  const main = skeletonIds(graph);
  const refs = {
    ...Object.fromEntries(['civilization','organization','place','ship'].map(t=>[t,[graph.records.filter(a=>a.type===t), id=>'/archives/'+id+'/']])),
    part: [graph.extras.filter(a=>a.type==='part'),id=>'/reader/?part='+(Number(id)+1)],
    reading: [graph.extras.filter(a=>a.type==='reading'),id=>'/readings/'+id+'/'],
    scene: [graph.extras.filter(a=>a.type==='scene'),id=>'/scenes/?scene='+id],
    book: [graph.books, id => '/books/' + id + '/'],
    era: [graph.eras, id => '/timeline/#era-' + id],
    event: [graph.events, id => '/timeline/#' + id],
    character: [graph.characters, id => '/characters/' + id + '/'],
    concept: [graph.concepts, id => '/concepts/' + id + '/'],
  };
  const nodes = graph.nodes.map(({id,type,label,ref}) => {
    const [collection, route] = refs[type];
    const item = collection.find(d=>d.id===ref);
    const detail = type === 'event' ? item.summary : item.who || item.intro || item.inBook;
    return {id, type, name:label, main:main.has(id), detail, note:item.yearLabel || item.tagline || item.years || '',
      url:pageUrl(route(ref)), r:size.get(id), ...pos.get(id)};
  });
  const edges = graph.edges
    .filter(e => e.kind !== 'concept-related' || e.source < e.target)
    .map(e => [e.source,e.target]);
  return {nodes, edges, W, H, zones:zones.filter(z=>z.kind==='group')};
}
