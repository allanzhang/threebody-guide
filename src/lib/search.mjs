// 模糊空格、大小写及全半角。标题完全一致优先，其次是前缀、包含和正文。
export function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s·「」《》：:,，。-]/g, '');
}

// Search now includes the full articles. Normalize each static record once,
// and release its index along with the catalog when it leaves the page.
const index = new WeakMap();
function searchable(item) {
  let record = index.get(item);
  if (!record || record.title !== item.name || record.summary !== item.detail || record.keys !== item.keys || record.sections !== item.sections) {
    record = {
      title: item.name, summary: item.detail, keys: item.keys, sections: item.sections,
      name: normalize(item.name),
      content: normalize(item.detail + ' ' + (item.keys || '')),
      bodies: item.sections?.map(([,body])=>normalize(body))
    };
    index.set(item, record);
  }
  return record;
}

export function searchEntries(entries, query) {
  const q = normalize(query);
  if (!q) return entries;
  const matches = [];
  for (const item of entries) {
    const {name, content, bodies} = searchable(item);
    const score = name === q ? 0 : name.startsWith(q) ? 1 : name.includes(q) ? 2
      : content.includes(q) ? 3 : bodies?.some(body=>body.includes(q)) ? 4 : -1;
    if (score !== -1) matches.push({ item, score });
  }
  return matches.sort((a,b) => a.score - b.score).map(m => m.item);
}

// A normalized match may span spaces, full-width characters or Chinese
// punctuation. Convert its offset back to the original string for the snippet.
function sourceRange(source, query, normalizedOffset, length) {
  const direct = source.toLowerCase().indexOf(query.toLowerCase());
  if (direct >= 0) return [direct,direct+query.length];
  let units=0, offset=0, start;
  for(const char of source){
    units+=normalize(char).length;
    if(units>normalizedOffset)start??=offset;
    offset+=char.length;
    if(units>=normalizedOffset+length)break;
  }
  return [start??0,offset];
}

// If a search hits prose outside the blurb, show the surrounding words and
// link to that section. Names and aliases always open the whole entry.
export function searchPreview(item,query) {
  const normal = {url:item.url, detail:item.detail};
  if (!query || !item.sections) return normal;
  const q=normalize(query);
  const {name,content,bodies}=searchable(item);
  if (!q || name.includes(q) || content.includes(q)) return normal;
  const match=bodies.findIndex(body=>body.includes(q));
  if (match<0) return normal;
  const [anchor,source]=item.sections[match];
  const body=source.replaceAll('\n','　');
  const [pos,last]=sourceRange(body,query,bodies[match].indexOf(q),q.length);
  const boundary=1+Math.max(...['　','。','？','！'].map(c=>body.slice(0,pos).lastIndexOf(c)));
  const start=Math.max(boundary,pos-6);
  const end=Math.max(start+64,last+6);
  const prefix=start===boundary?'':'…';
  const detail=prefix+body.slice(start,end)+(end<body.length?'…':'');
  const hit=[pos-start+prefix.length,last-start+prefix.length];
  return {url:item.url+(anchor?'#'+anchor:''),detail,hit};
}
