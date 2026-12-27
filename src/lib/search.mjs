// 模糊空格、大小写及全半角。标题完全一致优先，其次是前缀、包含和正文。
export function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s·「」《》：:，。-]/g, '');
}

export function searchEntries(entries, query) {
  const q = normalize(query);
  if (!q) return entries;
  const matches = [];
  for (const item of entries) {
    const name = normalize(item.name);
    const score = name === q ? 0 : name.startsWith(q) ? 1 : name.includes(q) ? 2
      : normalize(item.detail + ' ' + (item.keys || '')).includes(q) ? 3 : -1;
    if (score !== -1) matches.push({ item, score });
  }
  return matches.sort((a,b) => a.score - b.score).map(m => m.item);
}
