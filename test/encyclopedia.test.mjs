import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveById,chapters,companionEntries,conceptById,pageUrl,readings,readingById} from '../src/lib/data.mjs';
import {articles,entries,articleFor,articleText,compose,searchableSections} from '../src/lib/encyclopedia.mjs';
import {tokenize} from '../src/lib/terms.mjs';
import {searchEntries,searchPreview} from '../src/lib/search.mjs';
import {GET} from '../src/pages/search.json.js';

const all=Object.entries(entries).flatMap(([family,items])=>items.map(item=>({
  family,item,record:articleFor(family,item),entry:compose(family,item),url:pageUrl('/'+family+'/'+item.id+'/')
})));
const pages=new Map(all.map(r=>[r.url,r]));
const plain=t=>typeof t==='string'?t:t.word;

test('每条图鉴均有独立导语、完整叙事和顺序对读，缺稿不回退到摘要',()=>{
  const leads=new Set(), paragraphs=new Set();
  for(const [family,items] of Object.entries(entries)){
    assert.deepEqual(new Set(articles[family].keys()),new Set(items.map(x=>x.id)));
    assert.throws(()=>articleFor(family,{id:'missing'}),/缺少长文/);
  }
  for(const {record,entry,url,item} of all){
    const {lead,sections,parts}=record;
    assert.ok(!leads.has(lead),url);
    leads.add(lead);
    const prose=sections.flatMap(s=>s.paragraphs);
    assert.ok(sections.length>=3 && prose.length>=6,url);
    assert.ok(lead.length+prose.join('').length>=500,url);
    for(const p of prose){
      assert.ok(!paragraphs.has(p),'重复整段 '+url);
      paragraphs.add(p);
      assert.ok(!/\[\[|<a\b|https?:\/\/|TODO|待补/i.test(p),url);
    }
    assert.deepEqual(entry.citations.flatMap(b=>b.parts.map(p=>p.n)),parts,url);
    assert.ok(parts.length>=2&&parts.every((n,i)=>chapters[n-1]&&(!i||n>parts[i-1])),url);
    if(entry.background)assert.ok(entry.comparison&&item.source && !entry.direct.length,url);
    for(const [title,link] of [item.source,...(item.furtherSources||[])].filter(Boolean)) {
      assert.ok(title && new URL(link).protocol==='https:',url);
    }
  }
});

test('正文链接保持原句且只出现一次，文末标签只取自本篇直接提到的人物、概念或档案',()=>{
  for(const {record,entry,url,item} of all){
    const sources=[record.lead,...record.sections.flatMap(s=>s.paragraphs)];
    const paragraphs=[entry.lead,...entry.sections.flatMap(s=>s.paragraphs)];
    assert.deepEqual(paragraphs.map(p=>p.map(plain).join('')),sources,url);
    const named=new Set(sources.flatMap(s=>tokenize(s,[item.name])).map(t=>t.href).filter(Boolean));
    const linked=paragraphs.flat().filter(t=>t.href);
    const tags=entry.tags.flatMap(g=>g.links);
    assert.ok(linked.length>0 && linked.length<=36 && tags.length>0,url);
    if(articleText(record).length<=2210)assert.ok(linked.length<=13,url);
    assert.ok(paragraphs.every(p=>p.filter(t=>t.href).length<=2),url);
    assert.ok(entry.tags.every(g=>g.label&&g.links.length>0&&g.links.length<=5),url);
    assert.ok(entry.essays.length<=3 && new Set(entry.essays).size===entry.essays.length,url);
    for(const list of [linked,tags]){
      assert.equal(new Set(list.map(t=>t.href)).size,list.length,url);
      for(const {href,name} of list){
        assert.ok(pages.has(href)&&named.has(href),url+' → '+href);
        assert.equal(pages.get(href).item.name,name,url);
        assert.notEqual(name,item.name,url);
        assert.notEqual(href,entry.companion?.href,url);
      }
    }
  }
});

test('同一个对象的两篇文章有双向说明，专题延伸阅读指向实际选定的其他文章',()=>{
  for(const pair of companionEntries){
    const a=pages.get('/archives/'+pair.archive+'/');
    const c=pages.get('/concepts/'+pair.concept+'/');
    assert.equal(a.entry.companion.href,c.url);
    assert.equal(c.entry.companion.href,a.url);
    assert.equal(a.entry.companion.description,pair.aboutConcept);
    assert.equal(c.entry.companion.description,pair.aboutArchive);
    assert.ok(pair.aboutConcept && pair.aboutArchive && pair.aboutArchive!==pair.aboutConcept);
    assert.notEqual(articleText(a.record),articleText(c.record));
  }
  for(const r of readings){
    assert.ok(r.seeAlso.every(id=>id!==r.id&&readingById.has(id)),r.id);
    assert.ok(r.archives.every(id=>archiveById.has(id)),r.id);
  }
  assert.deepEqual(readingById.get('two-battles').seeAlso,['five-halls','expanding']);
});

test('搜索索引、页面标题与段落逐条对应，老档案链接仍然有效',async()=>{
  const rows=await GET().json();
  const indexed=rows.filter(r=>r.sections);
  assert.equal(indexed.length,all.length);
  for(const row of indexed){
    const {item,family,entry}=pages.get(row.url);
    assert.equal(row.name,item.name);
    assert.deepEqual(row.sections,searchableSections(family,item));
    assert.deepEqual(row.sections.map(([id])=>id),['',...entry.sections.map(s=>s.anchor)]);
    if(family==='archives')assert.deepEqual(row.sections.slice(1,3).map(x=>x[0]),['what','echo']);
  }
  for(const q of ['旗语需要时间才能传完','旗语 需要时间才能传完']){
    const row=searchEntries(rows,q).find(r=>r.id==='concept:human-column-computer');
    const result=searchPreview(row,q);
    assert.match(result.detail,/旗语需要时间才能传完/);
    assert.equal(result.url,row.url+'#part-2');
  }
  const foil=rows.find(x=>x.id==='concept:two-dimensional-foil');
  assert.equal(searchPreview(foil,'小纸片').url,foil.url);
  assert.equal(searchEntries(rows,'二向箔')[0],foil);
  const example={name:'测试',url:'/test/',detail:'简介',sections:[['here','前文'.repeat(70)+'十份岩样的平均值是18,903,729年。']]};
  for(const q of ['１８９０３７２９','１８,９０３, ７２９ 年']){
    const [row]=searchEntries([example],q);
    const {url,detail}=searchPreview(row,q);
    assert.equal(url,'/test/#here');
    assert.match(detail,/18,903,729年/);
    assert.ok(detail.slice(...searchPreview(row,q).hit).startsWith('18,903,729'));
  }
});

test('时间、地点和人物分开核对，保留缺乏证据的部分',()=>{
  const text=id=>articleText(articleFor('concepts',conceptById.get(id)));
  assert.match(text('droplet-massacre'),/危机纪元205年/);
  assert.match(articleText(articles.archives.get('earth')),/危机纪元205年.+危机纪元208年/);
  assert.match(articleText(articles.characters.get('luo-ji')),/五十四年/);
  assert.equal(pages.get('/concepts/two-dimensional-foil/').entry.essays[0].id,'time-of-paper');
  assert.match(text('two-dimensional-foil'),/67年.+66年.+无法/);
  assert.equal(pages.get('/concepts/cmb/').entry.event.id,'universe-flicker');
  assert.equal(pages.get('/concepts/three-body-problem/').entry.event.id,'three-body-game');
  const australia=pages.get('/archives/australia/').entry.tags.flatMap(g=>g.links.map(t=>t.href));
  assert.ok(australia.includes('/characters/zhi-zi/')&&!australia.includes('/concepts/sophon/'));
  assert.match(articleText(articles.archives.get('hunter')),/十六天.+一千八百九十万/);
});
