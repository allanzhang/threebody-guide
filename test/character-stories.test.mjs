import test from 'node:test';
import assert from 'node:assert/strict';
import { books, characters, characterById, pageUrl } from '../src/lib/data.mjs';
import { characterStories, characterAliases, characterKeywords } from '../src/lib/character-stories.mjs';
import { entries, articleFor, compose } from '../src/lib/encyclopedia.mjs';
import { normalize, searchEntries, searchPreview } from '../src/lib/search.mjs';
import { tokenize } from '../src/lib/terms.mjs';
import { GET } from '../src/pages/search.json.js';

test('三卷人物沿故事线逐一收录，组名、网址与目录可相互定位',()=>{
  const slugs = new Set(books.map(book=>book.id).concat('all'));
  const ids = [];
  for(const group of characterStories) {
    assert.ok(books.includes(group.book) && group.items.length && group.title && group.intro);
    assert.ok(!slugs.has(group.key) && /^[a-z][a-z-]*$/.test(group.key),group.key);
    slugs.add(group.key);
    for(const person of group.items){
      ids.push(person.id);
      assert.equal(characterById.get(person.id),person);
      assert.ok(characterKeywords(person).includes(person.who));
      const article = articleFor('characters',person);
      assert.ok(article.parts.some(n=>n>0) && person.concepts.length && person.events.length,person.name);
      if(person.isCore){
        assert.ok(article.sections.some(s=>s.picture?.concept && s.picture?.caption),person.name);
      }
    }
  }
  assert.deepEqual(ids.sort(),characters.map(c=>c.id).sort());
  assert.deepEqual([...new Set(characterStories.map(s=>s.book.id))],books.map(b=>b.id));
  assert.ok(characterKeywords(characterById.get('carl-joyner')).includes('量子号'));
});

test('从主要人物出发，沿正文内链能够抵达每一篇传记',()=>{
  const href = (family,item)=>pageUrl('/'+family+'/'+item.id+'/');
  const routes = new Map();
  for(const [family,items] of Object.entries(entries)){
    for(const item of items) {
      const entry=compose(family,item);
      const prose=[entry.lead,...entry.sections.flatMap(s=>s.paragraphs)];
      routes.set(href(family,item),prose.flat().filter(t=>t.href).map(t=>t.href));
    }
  }
  const seen=new Set(characters.filter(p=>p.isCore).map(p=>href('characters',p)));
  for(const current of seen) for(const link of routes.get(current))seen.add(link);
  assert.deepEqual(characters.filter(p=>!seen.has(href('characters',p))).map(p=>p.name),[]);
});

test('同名、简称、译名与游戏角色在目录和站内检索中都可分辨',async()=>{
  const catalog=(await (await GET()).json()).filter(r=>r.id.startsWith('character:'));
  for(const [q,ids] of [
    ['乔伊娜',['joanna','carl-joyner']],['乔依娜',['joanna','carl-joyner']],
    ['斯科特',['enterprise-scott','scott']],['墨子',['mozi','wallbreaker-two']],
    ['冯·诺依曼',['neumann','wallbreaker-one']],['山杉惠子',['yamamoto-keiko']],
    ['楠楠',['neighbour-children']],['白 Ice',['bai-ice']],['智子',['zhi-zi']],
    ['史强的孙女',['shi-family']],['维德',['wade']],
  ]){
    const direct=characters.filter(p=>[p.name,...characterAliases(p)].map(normalize).includes(normalize(q)));
    assert.deepEqual(new Set(direct.map(p=>p.id)),new Set(ids),q);
    const found=searchEntries(catalog,q);
    for(const id of ids){
      const row=found.find(t=>t.id==='character:'+id);
      assert.ok(row,q+' '+id);
      assert.equal(searchPreview(row,q).url,pageUrl('/characters/'+id+'/'));
    }
  }
  const parts=tokenize('尼尔·斯科特和斯科特上校，乔依娜与卡尔·乔伊娜，实验室的麦克和迈克·伊文斯。');
  assert.deepEqual(parts.filter(t=>t.href).map(t=>t.href),['scott','enterprise-scott','joanna','carl-joyner','lab-mike','evans'].map(id=>pageUrl('/characters/'+id+'/')));
});
